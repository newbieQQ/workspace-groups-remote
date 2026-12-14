import type { WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client';
import { type WorkspaceFolderEntry } from './folders.ts';
import type { GroupsBrowserProps } from '../ui/contract.ts';
import { type RemoteProfileSummary } from '../directories/folder-directory.ts';
export declare function FoldersDialog({ workspace, entry, t, busy, canOpen, remote, ownerRemotePath, ownerProfileId, profiles, profilesError, knownWorkspaceIds, initialRemovePath, onClose, onBuildFarm, onAddFolder, onAddRemote, onAddSubpath, onSetRoot, onRemove, onOpenFolder }: {
    workspace: WorkspaceView;
    entry: WorkspaceFolderEntry | undefined;
    t: GroupsBrowserProps['t'];
    busy: boolean;
    canOpen: boolean;
    /** Remote (mirror-backed) workspace: extra folders can also be typed subpaths. */
    remote: boolean;
    /** Remote root of a cloud owner, so a browsed subdirectory joins as a subfolder. */
    ownerRemotePath: string | null;
    ownerProfileId?: string;
    /** SSH connections, `null` while loading or when the remote-ssh plugin is absent. */
    profiles: readonly RemoteProfileSummary[] | null;
    profilesError: string | null;
    /** Live workspace ids, so a member whose workspace is gone can say so. */
    knownWorkspaceIds: readonly string[];
    /** Sidebar removal opens this same confirmation instead of bypassing it. */
    initialRemovePath?: string | null;
    onClose: () => void;
    /**
     * Gather this project's folders into one link directory and register it as a
     * workspace, so a single session can read and write all of them.
     */
    onBuildFarm: () => void;
    /** Pick any directory (local or an already-mirrored cloud folder). */
    onAddFolder: () => void;
    /** Register one cloud folder: returns true once it is stored. */
    onAddRemote: (profileId: string, remotePath: string) => Promise<boolean>;
    onAddSubpath: (relative: string) => Promise<boolean>;
    onSetRoot: (path: string) => void;
    onRemove: (path: string, deleteRecord: boolean) => void;
    onOpenFolder: (path: string) => void;
}): import("react").JSX.Element;
