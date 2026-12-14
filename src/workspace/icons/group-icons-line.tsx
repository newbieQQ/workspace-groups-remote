/**
 * Self-drawn monochrome linear artwork for everyday categories (study, life,
 * work, media …). The Host primitive package has no glyph for these, so they
 * are drawn here in the exact same visual language as the Host ones: a 16x16
 * viewBox, `currentColor` stroke, 1.3 stroke width, round caps/joins and no
 * fill. Like the research family the artwork is primitive data, so the icon
 * test can assert every coordinate stays inside the viewBox.
 */
import type { ReactElement } from 'react'
import { LINE_ICON_IDS, type LineIconId } from '../groups/types.ts'
import { Primitive as GlyphPrimitive, type SciencePrimitive } from './group-icons-science.tsx'

const line = (x1: number, y1: number, x2: number, y2: number): SciencePrimitive => ({ kind: 'line', x1, y1, x2, y2 })
const rect = (x: number, y: number, width: number, height: number, radius?: number): SciencePrimitive =>
  radius === undefined ? { kind: 'rect', x, y, width, height } : { kind: 'rect', x, y, width, height, radius }
const circle = (cx: number, cy: number, radius: number, filled = false): SciencePrimitive => ({ kind: 'circle', cx, cy, radius, filled })
const path = (d: string): SciencePrimitive => ({ kind: 'path', d })

/** Primitive artwork per linear icon. */
export const LINE_ICON_ART: Record<LineIconId, readonly SciencePrimitive[]> = {
  palette: [
    path('M8 2.4c-3.2 0-5.6 2.3-5.6 5.3 0 3.2 2.4 5.9 5.4 5.9 1 0 1.7-.7 1.7-1.6 0-.4-.2-.8-.4-1-.2-.3-.3-.5-.3-.8 0-.7.6-1.3 1.3-1.3h1.2c1.9 0 3.3-1.3 3.3-3.1C14.6 4.2 11.7 2.4 8 2.4z'),
    circle(5.4, 7.2, 0.8, true), circle(7.6, 5.2, 0.8, true), circle(10.4, 5.6, 0.8, true), circle(5.6, 10, 0.8, true),
  ],
  book: [
    path('M2.6 3.4h3.2A2.2 2.2 0 0 1 8 5.6v7.4a2 2 0 0 0-2-1.6H2.6z'),
    path('M13.4 3.4h-3.2A2.2 2.2 0 0 0 8 5.6v7.4a2 2 0 0 1 2-1.6h3.4z'),
  ],
  home: [
    path('M2.6 7.6L8 2.9l5.4 4.7'), path('M4.2 6.2v6.6h7.6V6.2'), path('M6.8 12.8V9.8h2.4v3'),
  ],
  heart: [
    path('M8 13.3S2.8 10.4 2.8 6.6A2.8 2.8 0 0 1 8 5.1a2.8 2.8 0 0 1 5.2 1.5c0 3.8-5.2 6.7-5.2 6.7z'),
  ],
  star: [
    path('M8 2.6l1.6 3.4 3.7.5-2.7 2.6.7 3.7L8 11l-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z'),
  ],
  camera: [
    rect(2.4, 4.8, 11.2, 7.8, 1.6), path('M5.6 4.8l1-1.8h2.8l1 1.8'), circle(8, 8.7, 2.2),
  ],
  chart: [
    path('M2.8 2.8v10.4h10.4'), line(5.6, 13.2, 5.6, 9.4), line(8.4, 13.2, 8.4, 5.8), line(11.2, 13.2, 11.2, 7.8),
  ],
  music: [
    path('M6.2 11.6V4.4l6-1.4v7.2'), circle(4.8, 11.6, 1.4), circle(10.8, 10.2, 1.4),
  ],
  gamepad: [
    rect(1.8, 4.8, 12.4, 6.8, 3.4), line(5.4, 7.4, 5.4, 9), line(4.6, 8.2, 6.2, 8.2),
    circle(10.2, 7.6, 0.65, true), circle(11.8, 9, 0.65, true),
  ],
  'map-pin': [
    path('M8 13.8s4.2-3.7 4.2-6.9a4.2 4.2 0 0 0-8.4 0c0 3.2 4.2 6.9 4.2 6.9z'), circle(8, 6.9, 1.5),
  ],
  calendar: [
    rect(2.6, 3.8, 10.8, 9.4, 1.4), line(2.6, 7, 13.4, 7), line(5.6, 2.4, 5.6, 5.2), line(10.4, 2.4, 10.4, 5.2),
  ],
  bell: [
    path('M4.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6l1.2 1.6H3.2z'), line(6.8, 13.8, 9.2, 13.8),
  ],
  rocket: [
    path('M8 2.2c2.2 1.7 3.2 4 3.2 6.6 0 .9-.2 1.8-.6 2.6H5.4c-.4-.8-.6-1.7-.6-2.6 0-2.6 1-4.9 3.2-6.6z'),
    circle(8, 6.6, 1.2), path('M4.9 9.6l-2 2.6M11.1 9.6l2 2.6'), path('M7 12.8l1 1.4 1-1.4'),
  ],
  bulb: [
    path('M6.2 10.4a3.8 3.8 0 1 1 3.6 0v1.2H6.2z'), line(6.8, 13.6, 9.2, 13.6),
  ],
  leaf: [
    path('M13.2 2.8c-5.4 0-9 2.8-9 6.8 0 1.3.5 2.4 1.3 3.2 5.4 0 7.7-3.4 7.7-10z'), path('M2.6 13.6c1.6-3.6 4.2-6 7.2-7.6'),
  ],
  lock: [
    rect(3.4, 7.2, 9.2, 6.4, 1.4), path('M5.6 7.2V5.4a2.4 2.4 0 0 1 4.8 0v1.8'), circle(8, 10.4, 0.7, true),
  ],
  cloud: [
    path('M5.2 12.4a3 3 0 0 1-.5-5.96 4.2 4.2 0 0 1 8.1 1.1 2.5 2.5 0 0 1-.5 4.86z'),
  ],
  health: [
    rect(2.8, 2.8, 10.4, 10.4, 2.6), line(8, 5.8, 8, 10.2), line(5.8, 8, 10.2, 8),
  ],
  graduation: [
    path('M2.4 6.2L8 3.6l5.6 2.6L8 8.8z'), path('M4.8 7.4v3.2c0 1 1.4 1.8 3.2 1.8s3.2-.8 3.2-1.8V7.4'), line(13.6, 6.2, 13.6, 9.6),
  ],
  briefcase: [
    rect(2.4, 5.2, 11.2, 7.8, 1.4), path('M6 5.2V3.8h4v1.4'), line(2.4, 8.8, 13.6, 8.8),
  ],
  wallet: [
    rect(2.4, 4.2, 11.2, 8, 1.6), line(10, 8.2, 13.6, 8.2),
  ],
  tag: [
    path('M2.6 2.6h5.2l5.6 5.6-5.2 5.2-5.6-5.6z'), circle(5.8, 5.8, 1),
  ],
  pen: [
    path('M3 13l.8-3.2 7-7a1.3 1.3 0 0 1 1.9 0l1.5 1.5a1.3 1.3 0 0 1 0 1.9l-7 7z'), path('M9.4 4.4l2.2 2.2'),
  ],
  cup: [
    path('M3.4 5.4h7.2v4.2a3.2 3.2 0 0 1-3.2 3.2h-.8a3.2 3.2 0 0 1-3.2-3.2z'), path('M10.6 6.6h1a1.8 1.8 0 0 1 0 3.6h-1'),
  ],
}

/**
 * Render one linear icon in the Host glyph's visual language: 16x16,
 * `currentColor` stroke, 1.3px, round joins, decorative for screen readers (the
 * row/picker button already carries the bilingual name).
 * @param props.icon - linear icon id.
 * @param props.size - rendered square size in CSS pixels (default 16, like Host glyphs).
 */
export function LineGlyph({ icon, size = 16 }: { icon: LineIconId; size?: number }): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {LINE_ICON_ART[icon].map((primitive, index) => (
        <GlyphPrimitive key={index} primitive={primitive} />
      ))}
    </svg>
  )
}

/** Linear icon id → rendered node, merged into the row icon registry. */
export function lineIconNodes(): Record<LineIconId, ReactElement> {
  const nodes: Partial<Record<LineIconId, ReactElement>> = {}
  for (const id of LINE_ICON_IDS) nodes[id] = <LineGlyph icon={id} />
  return nodes as Record<LineIconId, ReactElement>
}
