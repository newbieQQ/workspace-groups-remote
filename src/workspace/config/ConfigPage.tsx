/**
 * Workspace configuration page: ONE host Modal with three views the user
 * switches between — add category, add workspace, settings. The views stay
 * mounted (toggled with `hidden`) so a half-typed form survives a switch.
 *
 * The page owns no data: every write goes through the callbacks GroupsBrowser
 * hands in (overlay persistence, workspace creation, the existing group
 * dialogs), and the settings view renders the remote-ssh settings section the
 * merged client entry published through `settings-bridge`.
 */
import { useState, type CSSProperties } from 'react'
import { Button, IconFolderCloseMedium, IconFolderOpenOutlineMedium, IconLinkOutlineMedium, IconSlidersTwoOutlineMedium, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import {
  DEFAULT_CUSTOM_GROUP_COLOR,
  GROUP_COLORS,
  UNCATEGORIZED_LABEL,
  groupColorStyle,
  isCustomGroupColor,
  type CategoryAppearance,
  type GroupColor,
  type GroupColorValue,
} from '../groups/types.ts'
import type { GroupsBrowserProps } from '../ui/contract.ts'
import { IconPicker, iconLabel } from '../icons/IconPicker.tsx'
import { LineGlyph } from '../icons/group-icons-line.tsx'
import { FolderPicker } from '../directories/FolderPicker.tsx'
import type { WorkspaceGroupsKey } from '../ui/locales.ts'
import { CategoryGlyph } from '../sidebar/rows.tsx'
import { readSettingsSection } from '../../ssh/adapter/settings-bridge.ts'

type Translate = GroupsBrowserProps['t']

/** The three views, in tab order. */
export type ConfigView = 'category' | 'workspace' | 'settings'

const VIEWS: readonly ConfigView[] = ['category', 'workspace', 'settings']

const VIEW_LABEL_KEYS: Record<ConfigView, WorkspaceGroupsKey> = {
  category: 'config.tab.category',
  workspace: 'config.tab.workspace',
  settings: 'config.tab.settings',
}

const VIEW_ICONS = {
  category: <LineGlyph icon="tag" />,
  workspace: <IconFolderOpenOutlineMedium />,
  settings: <IconSlidersTwoOutlineMedium />,
}

/** Palette id → dictionary key (same labels as the appearance dialog). */
const COLOR_LABEL_KEYS: Record<GroupColor, WorkspaceGroupsKey> = {
  red: 'color.red',
  orange: 'color.orange',
  amber: 'color.amber',
  green: 'color.green',
  teal: 'color.teal',
  blue: 'color.blue',
  indigo: 'color.indigo',
  purple: 'color.purple',
  pink: 'color.pink',
  gray: 'color.gray',
}

/** https://, ssh:// or scp-style Git remote that carries an owner/repo path. */
const GIT_SHAPE = /^(?:https?:\/\/|ssh:\/\/|git@)[^\s]+\/[^\s]+$/i
/** A value that can only be a Git remote, never a workspace name. */
const looksLikeGit = (value: string): boolean => /^(?:https?:\/\/|ssh:\/\/|git@)/i.test(value) || /\.git\/?$/i.test(value)
/** Last path segment of a Git remote, without the `.git` suffix. */
const repoName = (value: string): string => (value.trim().split(/[?#]/)[0] ?? '').replace(/\.git\/?$/i, '').replace(/\/+$/, '').split(/[/:]/).pop() ?? ''

/** `<folder>/<name>` for display, with the separator the folder path already uses. */
const joinDisplay = (folder: string, name: string): string => {
  const base = folder.trim().replace(/[\\/]+$/, '')
  return `${base}${folder.includes('\\') && !folder.includes('/') ? '\\' : '/'}${name}`
}

const errorText = (reason: unknown): string => reason instanceof Error ? reason.message : String(reason)

/** One row of the "categories on this machine" list. */
export interface ConfigCategoryItem {
  /** Category key (display name) the callbacks address. */
  key: string
  /** Display label. */
  label: string
  /** Stored presentation (colour / icon / pin). */
  appearance?: CategoryAppearance | undefined
  /** Workspaces currently classified in the category. */
  workspaceCount: number
}

export interface ConfigPageProps {
  /** Whether the page is showing. */
  open: boolean
  /** Active view. */
  view: ConfigView
  /** Switch the active view (tab click). */
  onViewChange: (view: ConfigView) => void
  /** Close the page. */
  onClose: () => void
  /** Dictionary accessor (workspaceGroups namespace). */
  t: Translate
  /** Existing categories (the uncategorized bucket excluded). */
  categories: readonly ConfigCategoryItem[]
  /** Names a new category may not take. */
  takenNames: ReadonlySet<string>
  /** Titles of the registered workspaces (duplicate-name check). */
  workspaceNames: readonly string[]
  /** An overlay write is in flight. */
  busy: boolean
  /** Create a category with its first appearance; rejects with a readable reason. */
  onCreateCategory: (input: { name: string; color?: GroupColorValue | undefined; icon?: string | undefined }) => Promise<void>
  /**
   * Create a workspace with the given title in `path`; rejects with a readable reason.
   * With `gitUrl` set, `path` is the parent folder: the repository is cloned into
   * `<path>/<repo name>` first and the workspace gets the cloned directory.
   */
  onCreateWorkspace: (input: { name: string; path: string; categoryKey?: string | undefined; gitUrl?: string | undefined }) => Promise<void>
  /** Paths of the registered workspaces (the inline folder picker marks and refuses duplicates). */
  workspacePaths: readonly string[]
  /** Where the inline folder browser starts ('' = the home directory). */
  folderStartPath: string
  /** Open the existing appearance dialog for a category. */
  onEditAppearance: (key: string) => void
  /** Open the existing rename dialog for a category. */
  onRenameCategory: (key: string) => void
  /** Open the existing delete dialog for a category. */
  onDeleteCategory: (key: string) => void
  /** Pin / unpin a category. */
  onTogglePinned: (key: string) => void
}

export function ConfigPage(props: ConfigPageProps) {
  const { open, view, onViewChange, onClose, t, categories, takenNames, workspaceNames, busy } = props

  // ---- add category ---------------------------------------------------------
  const [name, setName] = useState('')
  const [color, setColor] = useState<GroupColorValue | undefined>(undefined)
  const [customColorPick, setCustomColorPick] = useState<string>(DEFAULT_CUSTOM_GROUP_COLOR)
  const [icon, setIcon] = useState('')
  const [catError, setCatError] = useState<string | null>(null)
  const [catBusy, setCatBusy] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  // ---- add workspace --------------------------------------------------------
  const [wsName, setWsName] = useState('')
  const [wsGit, setWsGit] = useState('')
  const [wsCategory, setWsCategory] = useState('')
  const [wsPath, setWsPath] = useState('')
  const [wsError, setWsError] = useState<string | null>(null)
  const [wsBusy, setWsBusy] = useState(false)

  const nameTrimmed = name.trim()
  const nameIssue = nameTrimmed === ''
    ? null
    : nameTrimmed === UNCATEGORIZED_LABEL
      ? t('group.nameReserved')
      : takenNames.has(nameTrimmed) ? t('group.nameDuplicate') : null
  const catBlocked = busy || catBusy || nameTrimmed === '' || nameIssue !== null
  const customColorActive = isCustomGroupColor(color)
  const customColorInput = customColorActive ? color : customColorPick

  const wsNameTrimmed = wsName.trim()
  const wsGitTrimmed = wsGit.trim()
  const wsNameIssue = wsNameTrimmed === ''
    ? null
    : workspaceNames.some(existing => existing === wsNameTrimmed) ? t('config.ws.nameDuplicate') : null
  const wsGitIssue = wsGitTrimmed !== '' && !GIT_SHAPE.test(wsGitTrimmed) ? t('config.ws.gitInvalid') : null
  const wsBlocked = busy || wsBusy || wsNameTrimmed === '' || wsNameIssue !== null || wsGitIssue !== null || wsPath === ''
  const wsCloneName = wsGitTrimmed === '' ? '' : repoName(wsGitTrimmed)

  const submitCategory = async (): Promise<void> => {
    if (catBlocked) return
    setCatBusy(true)
    setCatError(null)
    try {
      await props.onCreateCategory({ name: nameTrimmed, color, icon: icon === '' ? undefined : icon })
      setName('')
      setColor(undefined)
      setIcon('')
    } catch (reason) {
      setCatError(errorText(reason))
    } finally {
      setCatBusy(false)
    }
  }

  const submitWorkspace = async (): Promise<void> => {
    if (wsBlocked) return
    setWsBusy(true)
    setWsError(null)
    try {
      await props.onCreateWorkspace({
        name: wsNameTrimmed,
        path: wsPath,
        categoryKey: wsCategory === '' ? undefined : wsCategory,
        gitUrl: wsGitTrimmed === '' ? undefined : wsGitTrimmed,
      })
      setWsName('')
      setWsGit('')
      setWsCategory('')
      setWsPath('')
      // The new session starts behind this dialog: get out of its way.
      props.onClose()
    } catch (reason) {
      setWsError(errorText(reason))
    } finally {
      setWsBusy(false)
    }
  }

  /** A pasted Git remote is never a workspace name: it belongs to the Git field. */
  const onNameChange = (value: string): void => {
    if (looksLikeGit(value)) {
      setWsGit(value)
      setWsName(repoName(value))
      return
    }
    setWsName(value)
  }

  /** Filling the Git field names the workspace after the repository while the name is free. */
  const onGitChange = (value: string): void => {
    const previousAuto = repoName(wsGit)
    setWsGit(value)
    const next = repoName(value)
    if (next !== '' && (wsNameTrimmed === '' || wsName === previousAuto)) setWsName(next)
  }

  const settings = readSettingsSection()
  const SettingsSection = settings?.component

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeLabel={t('close')}
      title={t('config.title')}
      className="wgConfigDialog"
      contentClassName="wgConfigContent"
    >
      <div className="wgConfigBody">
        <div className="wgConfigTabs" role="tablist" aria-label={t('config.title')}>
          {VIEWS.map(entry => (
            <button
              key={entry}
              type="button"
              role="tab"
              aria-pressed={view === entry}
              className={`wgConfigTab${view === entry ? ' wgConfigTabActive' : ''}`}
              onClick={() => { onViewChange(entry) }}
            >
              <span className="wgConfigTabIcon" aria-hidden="true">{VIEW_ICONS[entry]}</span>
              {t(VIEW_LABEL_KEYS[entry])}
            </button>
          ))}
        </div>

        {/* ---------------- add category ---------------- */}
        <div className="wgConfigView" hidden={view !== 'category'}>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t('config.cat.name')}</span>
              <span className="wgConfigLabelHint">{t('config.cat.nameHint')}</span>
            </div>
            <div className="wgConfigInput">
              <span className="wgConfigInputIcon"><CategoryGlyph icon="tag" /></span>
              <input
                className="wgRenameInput"
                value={name}
                aria-label={t('config.cat.name')}
                placeholder={t('config.cat.namePlaceholder')}
                onChange={(e) => { setName(e.target.value); setCatError(null) }}
                onKeyDown={(e) => { if (e.key === 'Enter') void submitCategory() }}
              />
            </div>
            {nameIssue !== null && <div className="wgAddError" role="alert">{nameIssue}</div>}
          </div>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t('config.cat.icon')}</span>
              <span className="wgConfigLabelHint">{t('config.cat.iconHint')}</span>
            </div>
            <button type="button" className="wgConfigPick" onClick={() => { setPickerOpen(true) }}>
              <span className="wgCategoryIcon" data-wg-color={color} style={groupColorStyle(color) as CSSProperties | undefined}>
                <CategoryGlyph icon={icon === '' ? undefined : icon} fallback={<IconFolderCloseMedium />} />
              </span>
              <span className="wgConfigPickLabel">{iconLabel(icon, t)}</span>
              <span className="wgConfigPickAction">{t('config.cat.iconChoose')}<span className="wgConfigChevron" /></span>
            </button>
          </div>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t('config.cat.color')}</span>
              <span className="wgConfigLabelHint">{t('config.cat.colorHint')}</span>
            </div>
            <div className="wgSwatchRow" role="group" aria-label={t('config.cat.color')}>
              <button
                type="button"
                className={`wgSwatch wgSwatchDefault${color === undefined ? ' wgSwatchActive' : ''}`}
                aria-pressed={color === undefined}
                aria-label={t('group.colorDefault')}
                title={t('group.colorDefault')}
                onClick={() => { setColor(undefined) }}
              />
              {GROUP_COLORS.map(entry => (
                <button
                  key={entry}
                  type="button"
                  className={`wgSwatch${color === entry ? ' wgSwatchActive' : ''}`}
                  data-wg-color={entry}
                  aria-pressed={color === entry}
                  aria-label={t(COLOR_LABEL_KEYS[entry])}
                  title={t(COLOR_LABEL_KEYS[entry])}
                  onClick={() => { setColor(entry) }}
                />
              ))}
              <label
                className={`wgSwatch wgSwatchCustom${customColorActive ? ' wgSwatchActive' : ''}`}
                data-wg-color={customColorActive ? color : undefined}
                style={groupColorStyle(color) as CSSProperties | undefined}
                title={t('color.custom')}
              >
                <input
                  type="color"
                  className="wgSwatchCustomInput"
                  value={customColorInput}
                  aria-label={t('color.custom')}
                  onChange={(e) => {
                    const next = e.target.value.toLowerCase()
                    if (!isCustomGroupColor(next)) return
                    setCustomColorPick(next)
                    setColor(next)
                  }}
                />
              </label>
            </div>
          </div>
          <div className="wgConfigFoot">
            <span className="wgConfigPreview" data-wg-color={color} style={groupColorStyle(color) as CSSProperties | undefined} aria-label={t('config.cat.preview')}>
              <span className="wgCategoryIcon">
                <CategoryGlyph icon={icon === '' ? undefined : icon} fallback={<IconFolderCloseMedium />} />
              </span>
              <span className="wgCategoryLabel">{nameTrimmed === '' ? t('config.cat.previewEmpty') : nameTrimmed}</span>
            </span>
            <span className="wgConfigSpacer" />
            <Button variant="primary" disabled={catBlocked} onClick={() => { void submitCategory() }}>
              {catBusy ? t('config.cat.creating') : t('config.cat.create')}
            </Button>
          </div>
          {catError !== null && <div className="wgAddError" role="alert">{catError}</div>}

          <div className="wgConfigList">
            <div className="wgConfigLabel">{t('config.cat.existing')}</div>
            {categories.length === 0 && <div className="wgEmpty">{t('config.cat.empty')}</div>}
            {categories.map(item => (
              <div key={item.key} className="wgConfigRow" data-wg-color={item.appearance?.color} style={groupColorStyle(item.appearance?.color) as CSSProperties | undefined}>
                <span className="wgCategoryIcon">
                  <CategoryGlyph icon={item.appearance?.icon} fallback={<IconFolderCloseMedium />} />
                </span>
                <span className="wgCategoryLabel">{item.label}</span>
                <span className="wgConfigMeta">{t('config.cat.count').replace('{n}', String(item.workspaceCount))}</span>
                <span className="wgConfigActions">
                  <button type="button" className="wgSmallAction" disabled={busy} onClick={() => { props.onRenameCategory(item.key) }}>
                    {t('config.cat.rename')}
                  </button>
                  <button type="button" className="wgSmallAction" disabled={busy} onClick={() => { props.onEditAppearance(item.key) }}>
                    {t('config.cat.appearance')}
                  </button>
                  <button type="button" className="wgSmallAction" disabled={busy} onClick={() => { props.onTogglePinned(item.key) }}>
                    {item.appearance?.pinned === true ? t('config.cat.unpin') : t('config.cat.pin')}
                  </button>
                  <button type="button" className="wgSmallAction" disabled={busy} onClick={() => { props.onDeleteCategory(item.key) }}>
                    {t('config.cat.delete')}
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------- add workspace ---------------- */}
        <div className="wgConfigView" hidden={view !== 'workspace'}>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t('config.ws.name')}</span>
              <span className="wgConfigLabelHint">{t('config.ws.nameHint')}</span>
            </div>
            <div className="wgConfigInput">
              <span className="wgConfigInputIcon"><CategoryGlyph icon="tag" /></span>
              <input
                className="wgRenameInput"
                value={wsName}
                aria-label={t('config.ws.name')}
                placeholder={t('config.ws.namePlaceholder')}
                onChange={(e) => { onNameChange(e.target.value); setWsError(null) }}
                onKeyDown={(e) => { if (e.key === 'Enter') void submitWorkspace() }}
              />
            </div>
            {wsNameIssue !== null && <div className="wgAddError" role="alert">{wsNameIssue}</div>}
          </div>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t('config.ws.git')}</span>
              <span className="wgConfigLabelHint">{t('config.ws.gitLabelHint')}</span>
            </div>
            <div className="wgConfigInput">
              <span className="wgConfigInputIcon"><IconLinkOutlineMedium /></span>
              <input
                className="wgRenameInput wgConfigMono"
                value={wsGit}
                aria-label={t('config.ws.git')}
                placeholder={t('config.ws.gitPlaceholder')}
                onChange={(e) => { onGitChange(e.target.value) }}
                onKeyDown={(e) => { if (e.key === 'Enter') void submitWorkspace() }}
              />
            </div>
            {wsGitIssue !== null && <div className="wgAddError" role="alert">{wsGitIssue}</div>}
            <div className="wgConfigHint">{t('config.ws.gitHint')}</div>
          </div>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t('config.ws.category')}</span>
              <span className="wgConfigLabelHint">{t('config.ws.categoryHint')}</span>
            </div>
            <select
              className="wgRenameInput wgConfigSelect"
              value={wsCategory}
              aria-label={t('config.ws.category')}
              onChange={(e) => { setWsCategory(e.target.value) }}
            >
              <option value="">{t('config.ws.categoryNone')}</option>
              {categories.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>
          <div className="wgConfigField">
            <div className="wgConfigLabel">
              <span>{t(wsGitTrimmed === '' ? 'config.ws.folder' : 'config.ws.folderParent')}</span>
              <span className="wgConfigLabelHint">{t('config.ws.folderHint')}</span>
            </div>
            <FolderPicker
              value={wsPath}
              onChange={(path) => { setWsPath(path); setWsError(null) }}
              asParent={wsGitTrimmed !== ''}
              workspacePaths={props.workspacePaths}
              startPath={props.folderStartPath}
              disabled={busy || wsBusy}
              t={t}
            />
            {wsCloneName !== '' && wsPath !== '' && (
              <div className="wgConfigHint">{t('config.ws.cloneTarget').replace('{path}', joinDisplay(wsPath, wsCloneName))}</div>
            )}
          </div>
          <div className="wgConfigFoot">
            <span className="wgConfigHint">{t('config.ws.footHint')}</span>
            <span className="wgConfigSpacer" />
            <Button variant="primary" disabled={wsBlocked} onClick={() => { void submitWorkspace() }}>
              {wsBusy ? t(wsGitTrimmed === '' ? 'config.ws.creating' : 'config.ws.cloning') : t('config.ws.create')}
            </Button>
          </div>
          {wsError !== null && <div className="wgAddError" role="alert">{wsError}</div>}
        </div>

        {/* ---------------- settings ---------------- */}
        <div className="wgConfigView" hidden={view !== 'settings'}>
          {SettingsSection === undefined
            ? <div className="wgEmpty">{t('config.settings.unavailable')}</div>
            : <SettingsSection {...(settings?.t === undefined ? {} : { t: settings.t })} />}
        </div>
      </div>
      <IconPicker
        open={pickerOpen}
        value={icon}
        color={color}
        onClose={() => { setPickerOpen(false) }}
        onConfirm={(next) => { setIcon(next); setPickerOpen(false) }}
        t={t}
      />
    </Modal>
  )
}
