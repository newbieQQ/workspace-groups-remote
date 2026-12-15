# ssh/adapter

[调用说明](../../src/ssh/adapter/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## client

````ts
import type { Context } from '@deepseek-ai/cordis';
/** Install the locale and styles before mounting either feature. */
export declare function prepareSsh(ctx: Context): void;
export declare function mountSsh(ctx: Context): void;
````

## directories

````ts
export interface RemoteFolderWorkspace {
    mirrorPath: string;
    remotePath: string;
    profileId: string;
    /** Native DSH workspace registered for the mirror root ('' when unregistered). */
    workspaceId: string;
    /** remote-ssh's own record id ('' when it cannot be resolved). */
    recordId: string;
}
/** One SSH connection the remote plugin offers, as the picker needs it. */
export interface RemoteProfileSummary {
    id: string;
    name: string;
    host: string;
    user: string;
    /** Directory the connection opens on (`~` when the plugin leaves it empty). */
    remoteRoot: string;
}
/** One row of a remote directory listing. */
export interface RemoteDirEntry {
    name: string;
    type: 'directory' | 'file';
    size: number;
}
/** A remote directory and its children, as the cloud folder picker needs them. */
export interface RemoteDirListing {
    /** Path as requested (`~`, a relative name or an absolute path). */
    requested: string;
    /** Absolute path the remote shell resolved it to (`requested` when unknown). */
    resolved: string;
    entries: readonly RemoteDirEntry[];
}
/** Parent of a directory path, or null where going up stops (`~`, `/`, root). */
export declare function remoteDirParent(path: string): string | null;
/** Join a child directory name onto a remote directory path. */
export declare function remoteDirJoin(base: string, name: string): string;
/**
 * List one remote directory through the SSH plugin's own pooled session, so
 * password auth, ProxyJump and host-key handling stay where they already work.
 * @param profileId - SSH connection to browse.
 * @param path - directory to list; empty means the connection's remote root.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function listRemoteDirectory(profileId: string, path: string, fetchImpl?: typeof fetch): Promise<RemoteDirListing>;
/** A newly registered remote (mirror-backed) folder workspace. */
export interface CreatedRemoteFolder {
    /** Absolute LOCAL mirror path — the member workspace's canonical directory. */
    path: string;
    /** Native DSH workspace id that now backs the folder row. */
    workspaceId: string;
    /** remote-ssh's own record id (used to delete the record again). */
    recordId: string;
    remotePath: string;
    profileId: string;
    title: string;
    /** True when an existing record for the same profile + remote path was taken over. */
    reused: boolean;
}
/**
 * The SSH connections available for a cloud folder, or null when the
 * `@zhangfengshun/dsh-remote-ssh` plugin does not answer at all.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function listRemoteProfiles(fetchImpl?: typeof fetch): Promise<RemoteProfileSummary[] | null>;
/**
 * Register one cloud folder: the SSH plugin creates the local mirror, writes the
 * connection marker and registers a real DSH workspace for it — exactly what its
 * own "new remote workspace" flow does. The returned native workspace id backs
 * the folder row, and the workspace's own sidebar row is hidden once the entry
 * lists it (see `absorbedWorkspaceIds`).
 * @param profileId - SSH connection to use.
 * @param remotePath - remote directory (`~`, `~/proj`, `/srv/proj`).
 * @param title - optional display title; the plugin derives one from the path.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function createRemoteFolder(profileId: string, remotePath: string, title?: string, fetchImpl?: typeof fetch): Promise<CreatedRemoteFolder>;
/**
 * Delete one remote workspace record through the SSH plugin: it removes the
 * record and attempts to unregister its native workspace and clean up its
 * local mirror unless shared by another record. Session files and the original
 * remote directory remain; unregistering may hide sessions from the sidebar.
 * @param recordId - remote-ssh record id stored on the member.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function deleteRemoteWorkspaceRecord(recordId: string, fetchImpl?: typeof fetch): Promise<void>;
/** Resolve against the SSH plugin's registered mirrors, not copied marker files. */
export declare function remoteFolderWorkspace(path: string, remoteBase: string | null, fetchImpl?: typeof fetch): Promise<RemoteFolderWorkspace | null>;
export declare function makeRemoteChild(parent: string, remote: RemoteFolderWorkspace, name: string, fetchImpl: typeof fetch): Promise<void>;
export declare function cloneRemoteChild(parent: string, remote: RemoteFolderWorkspace, name: string, remoteUrl: string, fetchImpl: typeof fetch): Promise<{
    path: string;
    remote: boolean;
}>;
````

## remote-paths

````ts
/**
 * Pure helpers for comparing remote directory paths.
 *
 * Kept out of `FoldersDialog.tsx` so the alias-vs-absolute rule can be unit
 * tested without mounting React. The remote browser always returns an ABSOLUTE
 * path (`pwd -P`), while the SSH catalogue may store `~/projects/app`; comparing
 * those two spellings directly is what used to make every browsed subdirectory
 * look like a brand-new cloud workspace.
 */
/** Unify separators and drop trailing slashes so two spellings compare equal. */
export declare function normalizeRemotePath(value: string): string;
/**
 * Relative path of `picked` inside `root`: '' for the root itself, null outside.
 * `root` must be an ABSOLUTE remote path; an alias can never be matched
 * reliably against the absolute path the remote browser returns, so we refuse
 * to guess rather than misclassifying a child folder.
 */
export declare function subfolderOf(root: string | null, picked: string): string | null;
````

## settings-bridge

````ts
/**
 * Bridge between the merged client entry and the workspace configuration page.
 *
 * The vendored remote-ssh factory builds the maintainable settings section
 * (`src/ssh/settings`) inside its own `settings.section` slot
 * registration. The configuration page's third view renders that same section
 * inline, so the entry publishes the component instance (and the namespace's
 * translate function) here and the page reads it back. Module-level singleton:
 * both halves ship in one client bundle, so they share this module instance.
 *
 * Type-only imports: the bridge adds no runtime dependency on the settings
 * half.
 */
import type { SettingsSectionComponent, SettingsTranslate } from '../settings/contract.ts';
/** What the configuration page needs to render the settings view. */
export interface PublishedSettingsSection {
    /** The section component built around the vendored client's `api`. */
    component: SettingsSectionComponent;
    /** Translate function bound to the settings namespace (undefined = identity). */
    t: SettingsTranslate | undefined;
}
/** Remember the section instance the vendored factory just built. */
export declare function publishSettingsSection(component: SettingsSectionComponent, t?: SettingsTranslate | undefined): void;
/** Forget the published section (fiber dispose). */
export declare function clearSettingsSection(): void;
/** The published section, or `null` while the settings half has not registered. */
export declare function readSettingsSection(): PublishedSettingsSection | null;
````
