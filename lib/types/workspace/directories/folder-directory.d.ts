/** One directory operation for local DSH and optional remote-ssh workspaces.
 * Never send remote writes through the sidebar route: without its SSH interceptor
 * that route can create a LOCAL directory instead. Use the SSH-owned API instead.
 */
import { validateFolderName } from './name.ts';
export { validateFolderName };
import { type RemoteDirEntry } from '../../ssh/adapter/directories.ts';
export { remoteFolderWorkspace, listRemoteDirectory, remoteDirParent, remoteDirJoin, listRemoteProfiles, createRemoteFolder, deleteRemoteWorkspaceRecord, type RemoteFolderWorkspace, type RemoteDirEntry, type RemoteDirListing, type RemoteProfileSummary, type CreatedRemoteFolder } from '../../ssh/adapter/directories.ts';
/** One local directory and its child directories, as the inline folder browser needs them. */
export interface LocalDirListing {
    /** Absolute path that was listed. */
    path: string;
    /** Parent directory, or null at a filesystem root. */
    parent: string | null;
    /** Direct child directories. */
    entries: readonly RemoteDirEntry[];
    /** True when the folder holds more directories than the listing returned. */
    truncated: boolean;
}
/**
 * List the child directories of one local folder through the plugin's own host
 * route (`GET /workspace-groups/list-dir`). Empty `path` lists the home directory.
 * @param path - absolute folder path.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function listLocalDirectory(path: string, fetchImpl?: typeof fetch): Promise<LocalDirListing>;
export declare function createWorkspaceDirectory(parent: string, rawName: string, remoteBase: string | null, createLocal: (path: string, name: string) => Promise<string>, fetchImpl?: typeof fetch): Promise<{
    path: string;
    remote: boolean;
}>;
export { cloneWorkspaceRepository } from '../clone/client.ts';
