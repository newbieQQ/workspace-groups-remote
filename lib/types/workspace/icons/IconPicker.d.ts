import { type GroupColorValue } from '../groups/types.ts';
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
    /** Colour of the category being edited; tints the footer preview tile. */
    color?: GroupColorValue | undefined;
    /** Dictionary accessor (workspaceGroups namespace). */
    t: Translate;
}
export declare function IconPicker({ open, value, onClose, onConfirm, color, t }: IconPickerProps): import("react").JSX.Element;
export {};
