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
import { Button, IconFolderCloseMedium, IconFolderOpenOutlineMedium, IconSlidersTwoOutlineMedium, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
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
import { folderPlan, GROUP_LIMIT, provisioned, registeredId, sameTarget, type FolderPlan, type GroupRequest, type ParentChoice } from './folder-group.ts'
import { samePath } from '../folders/folders.ts'
import type { WorkspaceGroupsKey } from '../ui/locales.ts'
import { CategoryGlyph } from '../sidebar/rows.tsx'
import { readSettingsSection } from '../../ssh/adapter/settings-bridge.ts'

type Translate = GroupsBrowserProps['t']

/** The views, in tab order. */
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
  workspaceIds: readonly string[]
  /** An overlay write is in flight. */
  busy: boolean
  /** Create a category with its first appearance; rejects with a readable reason. */
  onCreateCategory: (input: { name: string; color?: GroupColorValue | undefined; icon?: string | undefined }) => Promise<void>
  onCreateWorkspace: (input: GroupRequest) => Promise<void>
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
  const [plans, setPlans] = useState<FolderPlan[]>([])
  const [rootPlan, setRootPlan] = useState<FolderPlan>()
  const [adding, setAdding] = useState(false)
  const [source, setSource] = useState('')
  const [parent, setParent] = useState<ParentChoice>({ path: '' })
  const [wsCategory, setWsCategory] = useState('')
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
  const locked = busy || wsBusy
  const duplicate = workspaceNames.some((name, i) => name === wsNameTrimmed && !plans.some(plan => registeredId(plan) === props.workspaceIds[i]))
  const categoryName = wsCategory.trim()
  const category = categories.find(item => item.label === categoryName || item.key === categoryName)
  const invalidCategory = categoryName === UNCATEGORIZED_LABEL || categoryName === '__proto__'
  const wsBlocked = invalidCategory || locked || adding || !wsNameTrimmed || duplicate || !plans.length
  let draft: FolderPlan | undefined
  let issue = ''
  if (source.trim()) {
    try {
      draft = folderPlan(source, parent)
      if (parent.path && plans.some(item => sameTarget(item, draft!))) issue = t('folder.duplicate')
      if (parent.path && !parent.profileId && props.workspacePaths.some(path => samePath(path, draft!.target))) issue = t('config.ws.pathDuplicate')
    } catch (reason) {
      issue = t(errorText(reason) === 'git' ? 'config.ws.gitInvalid' : 'config.ws.bad')
    }
  }
  const resetSource = () => {
    setSource('')
    setParent({ path: '' })
    setAdding(false)
  }
  const enqueue = () => {
    if (!draft || !parent.path || issue || locked || plans.length >= GROUP_LIMIT) return
    if (!wsNameTrimmed) setWsName(draft.name)
    if (!plans.length) setRootPlan(draft)
    setPlans([...plans, draft])
    resetSource()
  }
  const removePlan = (item: FolderPlan) => {
    const next = plans.filter(plan => plan !== item)
    setPlans(next)
    if (rootPlan === item) setRootPlan(next[0])
  }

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
        plans,
        root: rootPlan ? plans.indexOf(rootPlan) : 0,
        categoryKey: category?.key ?? (categoryName || undefined),
        createCategory: !!categoryName && !category && !takenNames.has(categoryName),
      })
      setWsName('')
      setPlans([])
      setRootPlan(undefined)
      setWsCategory('')
      // The new session starts behind this dialog: get out of its way.
      props.onClose()
    } catch (reason) {
      setWsError([errorText(reason), plans.some(provisioned) ? t('config.ws.partial') : ''].join(' ').trim())
    } finally {
      setWsBusy(false)
    }
  }

  const settings = readSettingsSection()
  const SettingsSection = settings?.component

  return (
    <Modal
      open={open}
      onClose={() => { if (!wsBusy) onClose() }}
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
              disabled={wsBusy} onClick={() => { onViewChange(entry) }}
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
          <div className="wgIdentityRow">
            <label className="wgConfigField">
              <span className="wgConfigLabel">{t('config.ws.groupName')}</span>
              <span className="wgConfigInput">
                <span className="wgConfigInputIcon"><CategoryGlyph icon="tag" /></span>
                <input
                  className="wgRenameInput"
                  disabled={wsBusy} value={wsName}
                  aria-label={t('config.ws.groupName')}
                  placeholder={t('config.ws.namePlaceholder')}
                  onChange={(e) => { setWsName(e.target.value); setWsError(null) }}
                  onKeyDown={(e) => { if (e.key === 'Enter') void submitWorkspace() }}
                />
              </span>
            </label>
            <label className="wgConfigField">
              <span className="wgConfigLabel">{t('config.ws.category')}</span>
              <input className="wgRenameInput" list="wgCategoryChoices" autoComplete="off"
                aria-label={t('config.ws.category')} placeholder={t('config.ws.categoryHint')}
                disabled={wsBusy} value={wsCategory}
                onChange={e => { setWsCategory(e.target.value); setWsError(null) }} />
              <datalist id="wgCategoryChoices">
                {categories.map(item => <option key={item.key} value={item.label} />)}
              </datalist>
            </label>
          </div>
          {duplicate && <div className="wgAddError" role="alert">{t('config.ws.nameDuplicate')}</div>}
          {invalidCategory && <div className="wgAddError" role="alert">{t('group.nameReserved')}</div>}
          <div className="wgConfigField">
            <div className="wgConfigLabel">{t('config.ws.sources')}</div>
            <div className="wgSourceList">
              {plans.map(item => (
                <div className="wgSourceRow" key={JSON.stringify([item.parent.profileId, item.target])}>
                  <IconFolderCloseMedium />
                  <div className="wgSourceName"><strong>{item.name}</strong>
                    <small title={item.target}>{t(provisioned(item) ? 'config.ws.done' : item.gitUrl ? 'config.ws.gitPlan' : 'config.ws.new')} · {item.parent.label || t('config.ws.folderLocal')} · {item.target}</small>
                  </div>
                  {plans.length > 1 && <button type="button" className="wgSmallAction" disabled={locked} aria-pressed={rootPlan === item} onClick={() => setRootPlan(item)}>
                    {t(rootPlan === item ? 'folder.rootBadge' : 'folder.setRoot')}
                  </button>}
                  <button type="button" className="wgSmallAction" aria-label={`${t('folder.remove')} ${item.target}`} disabled={locked} onClick={() => removePlan(item)}>×</button>
                </div>
              ))}
              <button type="button" className="wgSourceAdd" disabled={locked || plans.length >= GROUP_LIMIT} aria-expanded={adding}
                onClick={() => { setWsError(null); if (adding) resetSource(); else setAdding(true) }}>
                {plans.length >= GROUP_LIMIT ? t('config.ws.limit') : `＋ ${t('folder.add')}`}
              </button>
            </div>
          </div>
          {adding && <div className="wgConfigField wgSourceForm">
            <input id="wgNewSource" aria-label={t('config.ws.child')} placeholder={t('config.ws.child')} autoFocus className="wgRenameInput" value={source} onChange={e => setSource(e.target.value)} />
            <div className="wgConfigLabel">{t('config.ws.parent')}</div>
            <FolderPicker asParent value={parent.path} onChange={path => setParent({ path })}
              onParent={(path, profileId, label) => setParent({ path, profileId, label })}
              workspacePaths={props.workspacePaths} startPath={props.folderStartPath} disabled={locked} t={t} />
            {issue && <div className="wgAddError" role="alert">{issue}</div>}
            <div className="wgConfigFoot">
              <span className="wgConfigHint">{parent.path && !issue ? draft?.target ?? parent.path : ''}</span>
              <span className="wgConfigSpacer" />
              <Button variant="outline" onClick={resetSource}>{t('cancel')}</Button>
              <Button variant="primary" disabled={!parent.path || !draft || !!issue || locked} onClick={enqueue}>{t(draft?.gitUrl ? 'config.ws.queue' : 'config.ws.join')}</Button>
            </div>
          </div>}
          <div className="wgConfigFoot">
            <span className="wgConfigHint">{t('config.ws.help')}</span>
            <span className="wgConfigSpacer" />
            <Button variant="primary" disabled={wsBlocked} onClick={() => { void submitWorkspace() }}>
              {wsBusy ? t('config.ws.creating') : t('config.ws.make')}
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
