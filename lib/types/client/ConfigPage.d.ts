import { type CategoryAppearance, type GroupColor } from '../core/types.ts';
import type { GroupsBrowserProps } from './contract.ts';
type Translate = GroupsBrowserProps['t'];
/** The three views, in tab order. */
export type ConfigView = 'category' | 'workspace' | 'settings';
/** One row of the "categories on this machine" list. */
export interface ConfigCategoryItem {
    /** Category key (display name) the callbacks address. */
    key: string;
    /** Display label. */
    label: string;
    /** Stored presentation (colour / icon / pin). */
    appearance?: CategoryAppearance | undefined;
    /** Workspaces currently classified in the category. */
    workspaceCount: number;
}
export interface ConfigPageProps {
    /** Whether the page is showing. */
    open: boolean;
    /** Active view. */
    view: ConfigView;
    /** Switch the active view (tab click). */
    onViewChange: (view: ConfigView) => void;
    /** Close the page. */
    onClose: () => void;
    /** Dictionary accessor (workspaceGroups namespace). */
    t: Translate;
    /** Existing categories (the uncategorized bucket excluded). */
    categories: readonly ConfigCategoryItem[];
    /** Names a new category may not take. */
    takenNames: ReadonlySet<string>;
    /** Titles of the registered workspaces (duplicate-name check). */
    workspaceNames: readonly string[];
    /** An overlay write is in flight. */
    busy: boolean;
    /** Create a category with its first appearance; rejects with a readable reason. */
    onCreateCategory: (input: {
        name: string;
        color?: GroupColor | undefined;
        icon?: string | undefined;
    }) => Promise<void>;
    /** Create a workspace with the given title in `path`; rejects with a readable reason. */
    onCreateWorkspace: (input: {
        name: string;
        path: string;
        categoryKey?: string | undefined;
    }) => Promise<void>;
    /** Ask for a workspace folder (local or cloud); resolves `null` when cancelled. */
    onPickDirectory: () => Promise<string | null>;
    /** Open the existing appearance dialog for a category. */
    onEditAppearance: (key: string) => void;
    /** Open the existing rename dialog for a category. */
    onRenameCategory: (key: string) => void;
    /** Open the existing delete dialog for a category. */
    onDeleteCategory: (key: string) => void;
    /** Pin / unpin a category. */
    onTogglePinned: (key: string) => void;
}
export declare function ConfigPage(props: ConfigPageProps): import("react").JSX.Element;
export {};
