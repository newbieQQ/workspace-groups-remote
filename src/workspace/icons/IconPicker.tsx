/**
 * Icon picker popup used by the configuration page's "add category" view.
 *
 * One search box over every preset: the 50 installed Host presets, the extra
 * Host outline glyphs, the four research families, the self-drawn linear set
 * and the emoji row. The draft selection only leaves the popup through
 * "confirm"; Escape, the mask and "cancel" discard it.
 *
 * Rendered as a host Modal on top of the configuration dialog: the host's
 * modal layer stack gives the popup Escape ownership while it is open, so a
 * stray Escape never closes the page underneath.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Button, IconFolderCloseMedium, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import { HOST_EXTRA_ICON_IDS, HOST_ICON_IDS, LINE_ICON_IDS, groupColorStyle, type GroupColorValue, type GroupIconId } from '../groups/types.ts'
import type { GroupsBrowserProps } from '../ui/contract.ts'
import { GROUP_EMOJI_ICONS, GROUP_ICON_LABELS } from './group-icon-labels.ts'
import { SCIENCE_ICON_SECTIONS } from './group-icons-science.tsx'
import type { WorkspaceGroupsKey } from '../ui/locales.ts'
import { CategoryGlyph } from '../sidebar/rows.tsx'

type Translate = GroupsBrowserProps['t']

interface IconOption {
  readonly id: string
  readonly label: string
}

interface IconSection {
  readonly key: string
  readonly label: string
  readonly options: readonly IconOption[]
}

/** Research family key → dictionary key (same labels as the appearance dialog). */
const SCIENCE_SECTION_LABEL_KEYS: Record<'lab' | 'materials' | 'characterization' | 'devices', WorkspaceGroupsKey> = {
  lab: 'group.icon.section.lab',
  materials: 'group.icon.section.materials',
  characterization: 'group.icon.section.characterization',
  devices: 'group.icon.section.devices',
}

function presetOption(id: GroupIconId): IconOption {
  return { id, label: GROUP_ICON_LABELS[id] }
}

/** Every section in display order: installed presets first, expansions after. */
function buildSections(t: Translate): readonly IconSection[] {
  const sections: IconSection[] = [
    { key: 'host', label: t('iconPicker.section.host'), options: HOST_ICON_IDS.map(presetOption) },
    { key: 'hostExtra', label: t('iconPicker.section.hostExtra'), options: HOST_EXTRA_ICON_IDS.map(presetOption) },
  ]
  for (const section of SCIENCE_ICON_SECTIONS) {
    sections.push({
      key: `science-${section.key}`,
      label: t(SCIENCE_SECTION_LABEL_KEYS[section.key]),
      options: section.ids.map(presetOption),
    })
  }
  sections.push(
    { key: 'line', label: t('iconPicker.section.line'), options: LINE_ICON_IDS.map(presetOption) },
    {
      key: 'emoji',
      label: t('iconPicker.section.emoji'),
      options: GROUP_EMOJI_ICONS.map(entry => ({ id: entry.icon, label: entry.label })),
    },
  )
  return sections
}

/** Bilingual name of a stored icon value (preset id or emoji glyph). */
export function iconLabel(icon: string, t: Translate): string {
  if (icon === '') return t('config.cat.iconDefault')
  return GROUP_ICON_LABELS[icon as GroupIconId] ?? GROUP_EMOJI_ICONS.find(entry => entry.icon === icon)?.label ?? icon
}

export interface IconPickerProps {
  /** Whether the popup is showing. */
  open: boolean
  /** Stored icon value to start from ('' = default folder icon). */
  value: string
  /** Dismiss without applying (Escape, mask, cancel). */
  onClose: () => void
  /** Apply the draft ('' = default folder icon). */
  onConfirm: (icon: string) => void
  /** Colour of the category being edited; tints the footer preview tile. */
  color?: GroupColorValue | undefined
  /** Dictionary accessor (workspaceGroups namespace). */
  t: Translate
}

export function IconPicker({ open, value, onClose, onConfirm, color, t }: IconPickerProps) {
  const [draft, setDraft] = useState(value)
  const [query, setQuery] = useState('')

  /* Every open starts from the stored value with an empty search. */
  useEffect(() => {
    if (!open) return
    setDraft(value)
    setQuery('')
  }, [open, value])

  const sections = useMemo(() => buildSections(t), [t])
  const needle = query.trim().toLowerCase()
  const visible = useMemo(() => sections
    .map(section => ({
      ...section,
      options: needle === ''
        ? section.options
        : section.options.filter(option => option.id.toLowerCase().includes(needle) || option.label.toLowerCase().includes(needle)),
    }))
    .filter(section => section.options.length > 0), [sections, needle])

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeLabel={t('close')}
      title={t('iconPicker.title')}
      className="wgIconPickerDialog"
      contentClassName="wgIconPickerContent"
      footer={(
        <>
          <span className="wgIconPickerPreview" aria-label={t('iconPicker.preview')}>
            <span className="wgCategoryIcon" data-wg-color={color} style={groupColorStyle(color) as CSSProperties | undefined}>
              <CategoryGlyph icon={draft === '' ? undefined : draft} fallback={<IconFolderCloseMedium />} />
            </span>
            <span className="wgIconPickerPreviewLabel">{iconLabel(draft, t)}</span>
          </span>
          <span className="wgIconPickerSpacer" />
          <Button variant="outline" onClick={onClose}>{t('cancel')}</Button>
          <Button variant="primary" onClick={() => { onConfirm(draft) }}>{t('confirm')}</Button>
        </>
      )}
    >
      <div className="wgIconPickerBody">
        <input
          className="wgRenameInput"
          data-modal-autofocus
          value={query}
          aria-label={t('iconPicker.search')}
          placeholder={t('iconPicker.searchPlaceholder')}
          onChange={(e) => { setQuery(e.target.value) }}
        />
        <div className="wgIconSections wgIconPickerSections">
          {visible.map(section => (
            <div key={section.key} className="wgIconSection">
              <div className="wgIconSectionLabel">{section.label}</div>
              <div className="wgIconGrid" role="group" aria-label={section.label}>
                {section.options.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    className="wgIconCell"
                    aria-pressed={draft === option.id}
                    aria-label={option.label}
                    title={option.label}
                    onClick={() => { setDraft(option.id) }}
                  >
                    <CategoryGlyph icon={option.id} />
                  </button>
                ))}
              </div>
            </div>
          ))}
          {visible.length === 0 && <div className="wgEmpty">{t('iconPicker.noMatch')}</div>}
        </div>
      </div>
    </Modal>
  )
}
