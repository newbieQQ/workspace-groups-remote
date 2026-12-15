# workspace/icons

[调用说明](../../src/workspace/icons/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## IconPicker

````ts
import type { GroupsBrowserProps } from '../ui/contract.ts';
type Translate = GroupsBrowserProps['t'];
/** Bilingual name of a stored icon value (preset id or emoji glyph). */
export declare function iconLabel(icon: string, t: Translate): string;
export interface IconPickerProps {
    /** Whether the popup is showing. */
    open: boolean;
    /** Stored icon value to start from ('' = default folder icon). */
    value: string;
    /** Dismiss without applying (Escape, mask, cancel). */
    onClose: () => void;
    /** Apply the draft ('' = default folder icon). */
    onConfirm: (icon: string) => void;
    /** Dictionary accessor (workspaceGroups namespace). */
    t: Translate;
}
export declare function IconPicker({ open, value, onClose, onConfirm, t }: IconPickerProps): import("react").JSX.Element;
export {};
````

## group-icon-labels

````ts
import type { GroupIconId } from '../groups/types.ts';
/** Bilingual accessible names also make native browser tooltips recognizable in either locale. */
export declare const GROUP_ICON_LABELS: Record<GroupIconId, string>;
/** All presets satisfy the existing host's 1–4 Unicode-code-point custom-glyph rule. */
export declare const GROUP_EMOJI_ICONS: readonly [{
    readonly icon: "🚀";
    readonly label: "启动 / Launch";
}, {
    readonly icon: "📚";
    readonly label: "学习 / Learning";
}, {
    readonly icon: "🔬";
    readonly label: "科研 / Research";
}, {
    readonly icon: "🧪";
    readonly label: "实验 / Experiment";
}, {
    readonly icon: "🎨";
    readonly label: "创作 / Art";
}, {
    readonly icon: "🎯";
    readonly label: "目标 / Target";
}, {
    readonly icon: "💡";
    readonly label: "想法 / Idea";
}, {
    readonly icon: "🛠️";
    readonly label: "工具 / Tools";
}, {
    readonly icon: "🌱";
    readonly label: "成长 / Growth";
}, {
    readonly icon: "🏠";
    readonly label: "生活 / Home";
}, {
    readonly icon: "💼";
    readonly label: "工作 / Work";
}, {
    readonly icon: "🎮";
    readonly label: "游戏 / Games";
}, {
    readonly icon: "🎵";
    readonly label: "音乐 / Music";
}, {
    readonly icon: "❤️";
    readonly label: "收藏 / Favorites";
}, {
    readonly icon: "⭐";
    readonly label: "星标 / Star";
}, {
    readonly icon: "🔥";
    readonly label: "热门 / Hot";
}];
````

## group-icons-line

````ts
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
````

## group-icons-science

````ts
/**
 * Self-drawn monochrome artwork for the "Materials & Lab" icon family.
 *
 * The Host primitive package only ships product/generic glyphs, so the 28
 * research icons are drawn here in the exact same visual language as the Host
 * ones: a 16x16 viewBox, `currentColor` stroke, 1.3 stroke width (Host
 * `ICON_MEDIUM_STROKE`), round caps/joins and no fill. Keeping the artwork as
 * primitive data (instead of one opaque `<path>` per icon) lets the icon test
 * assert every coordinate stays inside the viewBox and that each id has
 * artwork — a hand-tuned path string could silently drift out of frame.
 */
import type { ReactElement } from 'react';
/** One drawable primitive of a 16x16 icon; coordinates are in viewBox units. */
export type SciencePrimitive = {
    readonly kind: 'line';
    readonly x1: number;
    readonly y1: number;
    readonly x2: number;
    readonly y2: number;
} | {
    readonly kind: 'rect';
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly radius?: number;
} | {
    readonly kind: 'circle';
    readonly cx: number;
    readonly cy: number;
    readonly radius: number;
    readonly filled?: boolean;
} | {
    readonly kind: 'ellipse';
    readonly cx: number;
    readonly cy: number;
    readonly rx: number;
    readonly ry: number;
    /** Rotation around the icon centre (8,8), in degrees. */
    readonly rotate?: number;
} | {
    readonly kind: 'path';
    readonly d: string;
};
/** Ids appended to the shared registry; order is the picker's section order. */
export declare const SCIENCE_ICON_IDS: readonly ["test-tube", "flask", "pipette", "dropper", "stirrer", "hotplate", "centrifuge", "balance", "atom", "molecule", "lattice", "layered", "framework", "thin-film", "fiber", "hydrogel", "microscope", "xrd", "spectrum", "tensile", "electrode", "iv-curve", "illumination", "temperature", "humidity", "actuator", "flex-sensor", "battery"];
/** Union of the research icon ids (a subset of the shared `GroupIconId`). */
export type ScienceIconId = (typeof SCIENCE_ICON_IDS)[number];
/** The picker's section split of the research family. */
export declare const SCIENCE_ICON_SECTIONS: readonly [{
    readonly key: "lab";
    readonly ids: readonly ["test-tube", "flask", "pipette", "dropper", "stirrer", "hotplate", "centrifuge", "balance"];
}, {
    readonly key: "materials";
    readonly ids: readonly ["atom", "molecule", "lattice", "layered", "framework", "thin-film", "fiber", "hydrogel"];
}, {
    readonly key: "characterization";
    readonly ids: readonly ["microscope", "xrd", "spectrum", "tensile", "electrode", "iv-curve"];
}, {
    readonly key: "devices";
    readonly ids: readonly ["illumination", "temperature", "humidity", "actuator", "flex-sensor", "battery"];
}];
/** Primitive artwork per research icon. */
export declare const SCIENCE_ICON_ART: Record<ScienceIconId, readonly SciencePrimitive[]>;
/** Research icon id → picker section key. */
export declare const SCIENCE_ICON_SECTION_OF: Record<ScienceIconId, (typeof SCIENCE_ICON_SECTIONS)[number]['key']>;
/** One primitive → its SVG element. Shared with the self-drawn linear set. */
export declare function Primitive({ primitive }: {
    primitive: SciencePrimitive;
}): ReactElement;
/**
 * Render one research icon in the Host glyph's visual language: 16x16,
 * `currentColor` stroke, 1.3px, round joins, decorative for screen readers (the
 * row/picker button already carries the bilingual name).
 * @param props.icon - research icon id.
 * @param props.size - rendered square size in CSS pixels (default 16, like Host glyphs).
 */
export declare function ScienceGlyph({ icon, size }: {
    icon: ScienceIconId;
    size?: number;
}): ReactElement;
/** Research icon id → rendered node, merged into the row icon registry. */
export declare function scienceIconNodes(): Record<ScienceIconId, ReactElement>;
````
