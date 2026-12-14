import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { GROUP_ICON_IDS, HOST_EXTRA_ICON_IDS, HOST_ICON_IDS, LINE_ICON_IDS } from '../src/workspace/groups/types.ts'
import { GROUP_EMOJI_ICONS, GROUP_ICON_LABELS } from '../src/workspace/icons/group-icon-labels.ts'
import { SCIENCE_ICON_ART, SCIENCE_ICON_IDS, SCIENCE_ICON_SECTIONS } from '../src/workspace/icons/group-icons-science.tsx'
import { LINE_ICON_ART } from '../src/workspace/icons/group-icons-line.tsx'
import { parseManualGroups } from '../src/workspace/groups/host-manual.ts'

const legacy = ['folder', 'workspace', 'code', 'plugin', 'skill', 'data', 'database', 'api', 'plan', 'goal', 'light', 'globe', 'archive', 'branch', 'users', 'clock', 'shield', 'checklist', 'sparkle', 'tree']

const scienceIds: readonly string[] = SCIENCE_ICON_IDS
const hostExtraIds: readonly string[] = HOST_EXTRA_ICON_IDS
const lineIds: readonly string[] = LINE_ICON_IDS

describe('group icon catalog', () => {
  it('preserves every legacy id and keeps the registry ordered by family', () => {
    expect(GROUP_ICON_IDS.slice(0, legacy.length)).toEqual(legacy)
    expect(GROUP_ICON_IDS.slice(0, 50)).toEqual([...HOST_ICON_IDS])
    expect(GROUP_ICON_IDS.slice(0, 50)).not.toContain('test-tube')
    expect(GROUP_ICON_IDS.slice(50, 50 + scienceIds.length)).toEqual([...scienceIds])
    expect(GROUP_ICON_IDS.slice(50 + scienceIds.length)).toEqual([...hostExtraIds, ...lineIds])
    expect(GROUP_ICON_IDS).toHaveLength(50 + scienceIds.length + hostExtraIds.length + lineIds.length)
    expect(new Set(GROUP_ICON_IDS).size).toBe(GROUP_ICON_IDS.length)
    expect(Object.keys(GROUP_ICON_LABELS).sort()).toEqual([...GROUP_ICON_IDS].sort())
    for (const label of Object.values(GROUP_ICON_LABELS)) {
      expect(label).toMatch(/[\u4e00-\u9fff]+.*\/.*[A-Za-z]+/u)
    }
  })

  it('gives every research id a unique, fully-allocated, in-bounds artwork', () => {
    expect(new Set(scienceIds).size).toBe(scienceIds.length)
    const sectioned = SCIENCE_ICON_SECTIONS.flatMap(section => [...section.ids])
    expect([...sectioned].sort()).toEqual([...scienceIds].sort())
    expect(Object.keys(SCIENCE_ICON_ART).sort()).toEqual([...scienceIds].sort())
    for (const id of scienceIds) {
      const artwork = SCIENCE_ICON_ART[id as keyof typeof SCIENCE_ICON_ART]
      expect(artwork.length, id).toBeGreaterThan(0)
      for (const primitive of artwork) {
        for (const [key, value] of Object.entries(primitive)) {
          /* `rotate` is an angle, not a coordinate: skip it. */
          if (key === 'rotate' || typeof value !== 'number') continue
          /* Every primitive is authored in the 16x16 box the host icons use. */
          expect(Math.abs(value), `${id}: ${key}`).toBeLessThanOrEqual(16)
        }
      }
    }
  })

  it('gives every self-drawn linear id a unique, fully-allocated, in-bounds artwork', () => {
    expect(new Set(lineIds).size).toBe(lineIds.length)
    expect(Object.keys(LINE_ICON_ART).sort()).toEqual([...lineIds].sort())
    for (const id of lineIds) {
      const artwork = LINE_ICON_ART[id as keyof typeof LINE_ICON_ART]
      expect(artwork.length, id).toBeGreaterThan(0)
      for (const primitive of artwork) {
        for (const [key, value] of Object.entries(primitive)) {
          /* `rotate` is an angle, not a coordinate: skip it. */
          if (key === 'rotate' || typeof value !== 'number') continue
          /* Every primitive is authored in the 16x16 box the host icons use. */
          expect(Math.abs(value), `${id}: ${key}`).toBeLessThanOrEqual(16)
        }
      }
    }
  })

  it('maps every native preset to artwork actually exported by the installed host primitives', () => {
    const rows = readFileSync(new URL('../src/workspace/sidebar/rows.tsx', import.meta.url), 'utf8')
    const declarations = readFileSync(new URL('../node_modules/@deepseek-ai/dsh-client-ui-primitives/lib/types/client/icons/index.d.ts', import.meta.url), 'utf8')
    for (const id of [...HOST_ICON_IDS, ...HOST_EXTRA_ICON_IDS]) {
      /* Anchored at the line start so `check` cannot be satisfied by `archive-check`;
         hyphenated ids are quoted object keys, so the quotes are optional here. */
      const match = rows.match(new RegExp(`^\\s*['"]?${id}['"]?: <(Icon\\w+) />`, 'm'))
      expect(match, id).not.toBeNull()
      expect(declarations).toContain(`export declare const ${match![1]}:`)
    }
  })

  it('merges the self-drawn research and linear artwork into the same preset map', () => {
    const rows = readFileSync(new URL('../src/workspace/sidebar/rows.tsx', import.meta.url), 'utf8')
    expect(rows).toContain('scienceIconNodes()')
    expect(rows).toContain('lineIconNodes()')
    /* The self-drawn ids must not be claimed by the host-artwork table: the host
       primitives export no lab/science/everyday glyph, so they are drawn here. */
    for (const id of [...scienceIds, ...lineIds]) {
      expect(rows).not.toMatch(new RegExp(`^\\s*['"]?${id}['"]?: <Icon\\w+`, 'm'))
    }
  })

  it.each([...GROUP_ICON_IDS, ...GROUP_EMOJI_ICONS.map(entry => entry.icon), '研', 'AB', '🧑‍💻', 'future-icon'])('round-trips %s through unchanged host validation', (icon) => {
    const parsed = parseManualGroups({ categories: ['Icons'], assignments: {}, appearance: { Icons: { icon, color: 'blue', pinned: true } } })
    expect(parsed.appearance?.Icons).toEqual({ icon, color: 'blue', pinned: true })
  })

  it('gives each emoji a unique value and bilingual name', () => {
    expect(new Set(GROUP_EMOJI_ICONS.map(entry => entry.icon)).size).toBe(GROUP_EMOJI_ICONS.length)
    for (const { icon, label } of GROUP_EMOJI_ICONS) {
      expect(Array.from(icon).length).toBeLessThanOrEqual(4)
      expect(label).toMatch(/[\u4e00-\u9fff]+.*\/.*[A-Za-z]+/u)
    }
  })
})
