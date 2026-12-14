/**
 * Self-drawn monochrome linear artwork for everyday categories (study, life,
 * work, media …). The Host primitive package has no glyph for these, so they
 * are drawn here in the exact same visual language as the Host ones: a 16x16
 * viewBox, `currentColor` stroke, 1.3 stroke width, round caps/joins and no
 * fill. Like the research family the artwork is primitive data, so the icon
 * test can assert every coordinate stays inside the viewBox.
 */
import type { ReactElement } from 'react';
import { type LineIconId } from '../groups/types.ts';
import { type SciencePrimitive } from './group-icons-science.tsx';
/** Primitive artwork per linear icon. */
export declare const LINE_ICON_ART: Record<LineIconId, readonly SciencePrimitive[]>;
/**
 * Render one linear icon in the Host glyph's visual language: 16x16,
 * `currentColor` stroke, 1.3px, round joins, decorative for screen readers (the
 * row/picker button already carries the bilingual name).
 * @param props.icon - linear icon id.
 * @param props.size - rendered square size in CSS pixels (default 16, like Host glyphs).
 */
export declare function LineGlyph({ icon, size }: {
    icon: LineIconId;
    size?: number;
}): ReactElement;
/** Linear icon id → rendered node, merged into the row icon registry. */
export declare function lineIconNodes(): Record<LineIconId, ReactElement>;
