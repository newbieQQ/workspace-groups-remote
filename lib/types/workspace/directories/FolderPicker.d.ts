import type { GroupsBrowserProps } from '../ui/contract.ts';
type Translate = GroupsBrowserProps['t'];
export interface FolderPickerProps {
    /** Currently chosen folder ('' when none). */
    value: string;
    /** Called with the chosen absolute path (a local directory or a cloud mirror root). */
    onChange: (path: string) => void;
    /** With a Git URL the folder is the clone parent, so a folder that is already a workspace is allowed. */
    asParent: boolean;
    /** Stage a parent without registering an SSH workspace. */
    onParent?: (path: string, profileId?: string, label?: string) => void;
    /** Paths of the registered workspaces (duplicate check and "already a workspace" marks). */
    workspacePaths: readonly string[];
    /** Where the local browser starts ('' = the home directory). */
    startPath: string;
    /** Disable every control while a create is in flight. */
    disabled: boolean;
    /** Dictionary accessor (workspaceGroups namespace). */
    t: Translate;
}
export declare function FolderPicker({ value, onChange, onParent, asParent, workspacePaths, startPath, disabled, t }: FolderPickerProps): import("react").JSX.Element;
export {};
