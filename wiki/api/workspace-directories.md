# workspace/directories

[调用说明](../../src/workspace/directories/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## FolderPicker

````ts
import type { GroupsBrowserProps } from '../ui/contract.ts';
type Translate = GroupsBrowserProps['t'];
export interface FolderPickerProps {
    /** Currently chosen folder ('' when none). */
    value: string;
    /** Called with the chosen absolute path (a local directory or a cloud mirror root). */
    onChange: (path: string) => void;
    /** With a Git URL the folder is the clone parent, so a folder that is already a workspace is allowed. */
    asParent: boolean;
    /** Paths of the registered workspaces (duplicate check and "already a workspace" marks). */
    workspacePaths: readonly string[];
    /** Where the local browser starts ('' = the home directory). */
    startPath: string;
    /** Disable every control while a create is in flight. */
    disabled: boolean;
    /** Dictionary accessor (workspaceGroups namespace). */
    t: Translate;
}
export declare function FolderPicker({ value, onChange, asParent, workspacePaths, startPath, disabled, t }: FolderPickerProps): import("react").JSX.Element;
export {};
````

## directory-flow

````ts
import type { StoredEntry } from '@deepseek-ai/dsh-client-ui-slots';
import type { GroupsBrowserInjected } from '../ui/contract.ts';
/** Adapt the elected self-contained picker, without stealing its original slot. */
export declare function directoryFlowFromEntry(entry: StoredEntry | undefined): ReturnType<GroupsBrowserInjected['getDirectoryFlow']>;
````

## folder-directory

````ts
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
````

## host-dirs

````ts
/** Most entries one listing returns; a huge directory is reported as truncated. */
export declare const MAX_DIR_ENTRIES = 500;
/** A listing refusal that maps to an HTTP status. */
export declare class DirError extends Error {
    readonly status: number;
    constructor(status: number, message: string);
}
/** One child directory. */
export interface LocalDirEntry {
    name: string;
    type: 'directory';
}
/** What the browser needs to show one folder. */
export interface LocalDirListing {
    /** Absolute, normalized path that was listed. */
    path: string;
    /** Parent directory, or null at a filesystem root. */
    parent: string | null;
    /** Direct child directories, sorted by name. */
    entries: LocalDirEntry[];
    /** True when more than {@link MAX_DIR_ENTRIES} directories exist. */
    truncated: boolean;
}
/**
 * List the child directories of `raw` (an absolute path; empty or absent means
 * the home directory). Symlinks that point at directories are listed too.
 * @param raw - the `path` query parameter, or null when it is absent.
 */
export declare function listLocalDirectories(raw: unknown): Promise<LocalDirListing>;
````

## name

````ts
/** Single-segment names match DSH createDirectory(path, name). */
export declare function validateFolderName(raw: string): string;
````

## open-folder

````ts
/**
 * Transport for the official open-in-app host routes served by
 * `@deepseek-ai/dsh-host-open-in-app`. The project row offers "open this
 * project's folder" by asking that host half for the applications it verified
 * as installed, then POSTing the launcher it already resolved — this plugin
 * never probes or spawns a launcher itself, and a host without the capability
 * (no resolved application, e.g. an SSH launch) simply yields no menu entry.
 */
/** GET route serving the probed application ids (host-owned constant). */
export declare const OPEN_IN_APP_APPS_ROUTE = "/open-in-app/apps";
/** POST route launching one resolved application on one absolute directory. */
export declare const OPEN_IN_APP_OPEN_ROUTE = "/open-in-app/open";
/**
 * The installed file-manager id for this host, or undefined when the host
 * resolved none (the row then offers no "open in folder" entry).
 * @param apps - installed catalog ids from the apps route.
 * @returns the preferred available id.
 */
export declare function folderAppId(apps: readonly string[]): string | undefined;
/**
 * Read the host's installed-application ids. A host without the capability
 * (or one that refuses) reads as an empty list rather than an error, so the
 * caller can treat "no apps" and "no route" identically.
 * @param signal - aborts the read when the browser half unmounts.
 * @returns installed catalog ids, in host menu order.
 */
export declare function fetchOpenInApps(signal?: AbortSignal): Promise<readonly string[]>;
/**
 * Launch one installed application on one absolute directory.
 * @param appId - catalog id from the apps route.
 * @param path - the project's absolute directory.
 * @returns after the host acknowledged the launch; rejects on any refusal.
 */
export declare function openPathInApp(appId: string, path: string): Promise<void>;
````
