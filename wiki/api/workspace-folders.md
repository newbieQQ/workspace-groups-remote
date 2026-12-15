# workspace/folders

[调用说明](../../src/workspace/folders/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## FoldersDialog

````ts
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
````

## folders-persist

````ts
/**
 * Client side of the per-workspace folder list, talking to
 * `GET|PUT /workspace-groups/folders` on the host.
 *
 * The document is the host's JSON sidecar verbatim (`version` + `workspaces`),
 * so the client and the host agree on one shape: `folders` holds EXTRA folders
 * only — the workspace's canonical directory is implicit folder #0 — and
 * `root` names one of those extras (absent means "the workspace itself").
 *
 * Reads are best-effort, like the manual overlay and the tab strip: a failed
 * read means "no extra folders". A failed write, however, rejects so the caller
 * can say so — a folder row that silently forgot its edit would be worse than
 * the toast.
 */
import { type FoldersDocument } from './folders.ts';
/** Host route holding the folder overlay. */
export declare const FOLDERS_ROUTE = "/workspace-groups/folders";
/** One successful read: the overlay plus the mirror base the host reported. */
export interface FoldersSnapshot {
    readonly document: FoldersDocument;
    /**
     * Local mirror root of the remote-ssh plugin, when the host named one.
     * Workspaces whose directory lives below it are remote mirrors, so their extra
     * folders must be subdirectories of that same mirror.
     */
    readonly remoteBase?: string;
}
/**
 * One folder-overlay read result. A failed read must never masquerade as the
 * empty document: the browser uses `ok` to keep the last confirmed rows and
 * show a retryable error instead of rendering every member as a duplicate.
 */
export interface FoldersLoadResult extends FoldersSnapshot {
    readonly ok: boolean;
    /** Human-readable failure reason; absent on success. */
    readonly error?: string;
}
/**
 * Fetch the stored folder overlay.
 *
 * A non-2xx response, a malformed body or a transport error is returned as
 * `ok:false` with the reason. The empty document is still present for callers
 * that only need a safe value, but `ok` is the authority: the browser must not
 * treat a failed read as "no folders".
 * @param fetchImpl - fetch implementation (injectable for tests).
 * @param signal - optional cancellation for a superseded read/retry.
 */
export declare function loadFolders(fetchImpl?: typeof fetch, signal?: AbortSignal): Promise<FoldersLoadResult>;
/**
 * Read a whole folder document off the wire (GET response, PUT echo or the
 * 409 conflict body), or null when it is not a version-1 document.
 * @param source - parsed JSON body.
 */
export declare function parseWireDocument(source: Record<string, unknown>): FoldersDocument | null;
/**
 * A save rejected because another window wrote first (HTTP 409). Carries the
 * host's current document so the caller can adopt it and resync its state
 * instead of leaving the user looking at a phantom edit.
 */
export declare class FoldersConflictError extends Error {
    readonly current: FoldersDocument;
    /** The unsaved document the failed PUT attempted to write. */
    readonly attempted: FoldersDocument;
    constructor(current: FoldersDocument, attempted?: FoldersDocument);
}
/**
 * Store the whole folder overlay.
 *
 * Unlike the tab strip this does NOT swallow failures: folder edits are explicit
 * row/dialog actions, so the caller turns a rejection into a toast instead of
 * leaving the user with a row that silently forgot its folder.
 * @param document - the client's current document.
 * @param fetchImpl - fetch implementation (injectable for tests).
 */
export declare function saveFolders(document: FoldersDocument, fetchImpl?: typeof fetch): Promise<FoldersDocument>;
````

## folders

````ts
export { samePath, isUnderBase } from '../../shared/paths.ts';
/**
 * Pure folder-list logic for per-workspace multi-root folders.
 *
 * DSH core gives a workspace exactly ONE canonical directory
 * (`WorkspaceView.path`). This module layers a plugin-owned list of EXTRA
 * folders on top of it, plus one designated root folder per workspace:
 *
 *   - the canonical directory is always folder #0 (the "base"); it cannot be
 *     removed and may be the root;
 *   - `root` is stored only when it names an EXTRA folder — "base is the root"
 *     is expressed by omitting the key, so the base path is never duplicated
 *     into the sidecar;
 *   - a session whose recorded `cwd` lives inside an extra folder belongs to
 *     that folder, not to the project row.
 *
 * Everything here is pure and platform-agnostic: it imports no React, no DOM
 * and no cordis so plain Node (the verifier, the host route) can load it.
 */
/** Kind of a member folder: a plain local directory, or an SSH-mirrored one. */
export type FolderMemberKind = 'local' | 'remote';
/**
 * A folder row that is backed by its OWN DSH workspace ("member").
 *
 * Plain extra folders ( {@link WorkspaceFolderEntry.folders} ) live inside the
 * owner's canonical directory tree and their sessions run with the OWNER's
 * workspace id. A member has a directory the owner cannot reach that way — a
 * remote (mirror-backed) folder, or a local directory added to a remote project
 * — so the platform registers a real workspace for it and the row delegates
 * session creation to that workspace id. The member's own workspace row is
 * hidden from the sidebar while some entry lists it (see
 * {@link absorbedWorkspaceIds}), so the project reads as one project with both
 * kinds of folders.
 */
export interface FolderMember {
    /** Absolute LOCAL path of the member workspace (its canonical directory). */
    readonly path: string;
    /** Native DSH workspace id backing this folder row. */
    readonly workspaceId: string;
    readonly kind: FolderMemberKind;
    /** Remote root, when `kind` is 'remote' (`~`, `~/proj`, `/srv/proj`). */
    readonly remotePath?: string;
    /** SSH connection profile id, when `kind` is 'remote'. */
    readonly profileId?: string;
    /** remote-ssh's own record id, when `kind` is 'remote'. */
    readonly recordId?: string;
    /** Display title the platform gave the member workspace. */
    readonly title?: string;
}
/** Folders attached to one workspace: EXTRA folders only (the base is implicit). */
export interface WorkspaceFolderEntry {
    /**
     * Plain local extra folders: directories the owner workspace can address
     * directly, so their sessions keep the owner's workspace id.
     */
    readonly folders: readonly string[];
    /** Workspace-backed extra folders (remote mirrors, or local on a remote owner). */
    readonly members?: readonly FolderMember[];
    readonly root?: string;
}
/** The whole `workspace-groups.folders.json` document. */
export interface FoldersDocument {
    readonly version: 1;
    /**
     * Monotonic write counter, owned by the host: every accepted PUT bumps it
     * and a PUT whose revision does not match the stored one is rejected
     * (409), so two windows can no longer silently overwrite each other's
     * edits. Absent in documents written before revisions existed — read as 0.
     */
    readonly revision?: number;
    readonly workspaces: Readonly<Record<string, WorkspaceFolderEntry>>;
}
/** Canonical empty document, shared so callers need not allocate one each time. */
export declare const EMPTY_FOLDERS_DOCUMENT: FoldersDocument;
/**
 * Look up the folder entry saved for one workspace.
 * @param doc - folders document.
 * @param workspaceId - host workspace id.
 * @returns the entry, or undefined when the workspace has none.
 */
export declare function entryFor(doc: FoldersDocument, workspaceId: string): WorkspaceFolderEntry | undefined;
/**
 * The workspace's effective folder list, base first. The base cannot be
 * duplicated and blank extra entries are dropped.
 * @param workspacePath - canonical directory of the workspace.
 * @param entry - saved folder entry, if any.
 */
export declare function effectiveFolders(workspacePath: string, entry: WorkspaceFolderEntry | undefined): readonly string[];
/**
 * The member record behind one folder path, when that folder is workspace-backed.
 * @param entry - saved folder entry, if any.
 * @param path - folder path as stored.
 */
export declare function memberOf(entry: WorkspaceFolderEntry | undefined, path: string): FolderMember | undefined;
/**
 * Light canonical form of a REMOTE path (POSIX — the server's filesystem):
 * trimmed, trailing slashes removed. Deliberately string-only: the client
 * cannot resolve `~` or symlinks; the remote-ssh host canonicalizes fully
 * at registration time. This is the second line of defense, catching the
 * spelling variants a user can type into the add-cloud-folder dialog.
 * @param raw - remote path as typed or as stored.
 */
export declare function lightRemotePath(raw: string): string;
/**
 * Whether two remote paths name the same directory under {@link lightRemotePath}.
 * @param a - first remote path.
 * @param b - second remote path.
 */
export declare function sameRemotePath(a: string, b: string): boolean;
/**
 * The member backed by one native workspace id, when one exists.
 * @param entry - saved folder entry, if any.
 * @param workspaceId - native workspace id backing the member.
 */
export declare function memberByWorkspaceId(entry: WorkspaceFolderEntry | undefined, workspaceId: string): FolderMember | undefined;
/**
 * The remote member for one connection + remote directory, when one exists.
 * @param entry - saved folder entry, if any.
 * @param profileId - remote-ssh connection id.
 * @param remotePath - remote directory to look up.
 */
export declare function findRemoteMember(entry: WorkspaceFolderEntry | undefined, profileId: string, remotePath: string): FolderMember | undefined;
/**
 * Every member folder of one owner workspace, in stored order.
 * @param doc - folders document.
 * @param ownerWorkspaceId - workspace the members hang off.
 */
export declare function membersOf(doc: FoldersDocument, ownerWorkspaceId: string): readonly FolderMember[];
/**
 * Member workspace id → owning workspace id.
 *
 * These are the workspaces whose own row disappears from the sidebar: their
 * sessions render under the owning project's folder row instead. A workspace
 * that is itself an owner (it carries an entry) is never absorbed — absorbing
 * it would hide a project together with the folders nested below it.
 * @param doc - folders document.
 */
export declare function absorbedWorkspaceIds(doc: FoldersDocument): ReadonlyMap<string, string>;
/**
 * True when the entry carries neither a plain folder nor a member, i.e. it can
 * be dropped from the sidecar instead of being written empty.
 * @param entry - folder entry.
 */
export declare function isEmptyEntry(entry: WorkspaceFolderEntry | undefined): boolean;
/**
 * The folder new sessions start in by default.
 * @param workspacePath - canonical directory of the workspace.
 * @param entry - saved folder entry, if any.
 * @returns the stored root when it names an effective extra folder, else the
 * workspace's own directory.
 */
export declare function rootOf(workspacePath: string, entry: WorkspaceFolderEntry | undefined): string;
/**
 * Owning folder of a session cwd: the most specific (longest) effective folder
 * that equals the cwd or is a proper path ancestor of it.
 * @param cwd - recorded session cwd; undefined means "the workspace itself".
 * @param workspacePath - canonical directory of the workspace.
 * @param entry - saved folder entry, if any.
 * @returns the owning folder, or the workspace path when nothing matches.
 */
export declare function folderOfCwd(cwd: string | undefined, workspacePath: string, entry: WorkspaceFolderEntry | undefined): string;
/**
 * Append an extra folder. Idempotent under `samePath`, and the stored root (if
 * any) survives untouched.
 * @param entry - current entry, or undefined for a workspace with no extras.
 * @param path - folder path to append.
 */
export declare function addFolder(entry: WorkspaceFolderEntry | undefined, path: string): WorkspaceFolderEntry;
/**
 * Append a workspace-backed folder. Idempotent under `samePath`: a later call
 * for the same path replaces the stored member (so a re-registered workspace id
 * wins) instead of stacking a duplicate row.
 * @param entry - current entry, or undefined for a workspace with no extras.
 * @param member - member record to store.
 */
export declare function addMember(entry: WorkspaceFolderEntry | undefined, member: FolderMember): WorkspaceFolderEntry;
/**
 * Drop an extra folder, plain or workspace-backed. A root that pointed at it is
 * cleared, so the workspace falls back to its own directory instead of
 * referencing a folder it no longer has.
 * @param entry - current entry, or undefined.
 * @param path - folder path to drop.
 */
export declare function removeFolder(entry: WorkspaceFolderEntry | undefined, path: string): WorkspaceFolderEntry;
/**
 * Designate the root folder. Only an extra folder can be stored: naming the
 * base directory means "no explicit root", which is represented by clearing
 * the key.
 * @param entry - current entry, or undefined.
 * @param path - folder to make the root.
 */
export declare function setRoot(entry: WorkspaceFolderEntry | undefined, path: string): WorkspaceFolderEntry;
/**
 * Resolve a user-typed SUBPATH against a base directory.
 *
 * This is what remote (mirror-backed) workspaces need: their canonical
 * directory is a local mirror of a remote root, so an extra folder must be a
 * directory INSIDE the mirror — that is the only spelling that also exists on
 * the remote side. Absolute input and `..` escapes are rejected outright so a
 * typo cannot smuggle in an unrelated local directory.
 * @param base - the workspace's canonical directory.
 * @param relative - typed subpath, either separator style.
 * @returns the joined path, or null when the input is empty, absolute, or
 * escapes the base.
 */
export declare function joinSubpath(base: string, relative: string): string | null;
/**
 * Parent directory of an absolute path, or null at a filesystem root.
 *
 * Windows: `C:\a\b` → `C:\a`, `C:\a` → `C:\`, `C:\` → null,
 * `\\server\share\a` → `\\server\share`, `\\server\share` → null.
 * POSIX: `/a/b` → `/a`, `/a` → `/`, `/` → null.
 * @param path - absolute path in either spelling.
 * @returns the parent directory, or null when there is none.
 */
export declare function parentPath(path: string): string | null;
/**
 * The parent folders of `paths`, most frequent first and without duplicates
 * (under {@link samePath}). A folder browser starts where most projects live.
 * @param paths - absolute paths to group.
 * @param limit - how many folders to return.
 */
export declare function commonParentFolders(paths: readonly string[], limit?: number): readonly string[];
````

## host-folders

````ts
import { type FoldersDocument } from './folders.ts';
/** File name of the folder sidecar (also the stable error-text prefix). */
export declare const FOLDERS_FILE_NAME = "workspace-groups.folders.json";
/** Hard limits enforced at the write boundary. */
export declare const FOLDERS_PER_WORKSPACE_LIMIT = 32;
export declare const MEMBERS_PER_WORKSPACE_LIMIT = 16;
export declare const WORKSPACE_ID_LIMIT = 200;
export declare const FOLDER_PATH_LIMIT = 1024;
export declare const REMOTE_PATH_LIMIT = 1024;
/** Default overlay location: `$DSH_HOME/workspace-groups.folders.json`. */
export declare function defaultFoldersPath(): string;
/**
 * Local mirror root of `@zhangfengshun/dsh-remote-ssh`.
 *
 * That plugin registers every remote workspace as an ordinary DSH workspace
 * whose canonical directory is a LOCAL mirror (`<homedir>/.dsh/remote-workspaces/
 * <workspaceId>`) and keeps the real remote path in its own records. Telling the
 * browser this base lets it treat such workspaces differently: their extra
 * folders must be subdirectories of the mirror, because only those also exist on
 * the remote side.
 *
 * The path is hardcoded there (not read from `DSH_HOME`), so it is hardcoded
 * here too — a mismatch would silently disable the distinction.
 */
export declare function defaultRemoteMirrorBase(): string;
/**
 * True when `path` is absolute in the host platform's spelling: a drive
 * letter or UNC prefix on Windows, a leading slash elsewhere.
 * @param path - candidate path.
 */
export declare function isAbsoluteFolderPath(path: string): boolean;
/** Validate a local path for the read-only remote hint endpoint. */
export declare function validateRemoteHintPath(path: unknown): string;
/**
 * Presence-only safety hint, never a trusted SSH connection or registration.
 * lstat also treats dangling symlinks as hints without reading their targets.
 * Only ENOENT is ignored: permissions and all other inspection failures must
 * prevent callers from silently falling back to local operations.
 */
export declare function hasRemoteMarkerHint(path: string): Promise<boolean>;
/**
 * Tolerant reader: shape-normalizes whatever was on disk and drops unusable
 * workspaces, folders and roots instead of throwing. A missing, non-mapping or
 * unknown-version document yields the empty document.
 * @param raw - parsed JSON value.
 */
export declare function parseFoldersDocument(raw: unknown): FoldersDocument;
/**
 * The document's write counter: a non-negative safe integer, else 0. Tolerant
 * on purpose — reads must survive hand-edited sidecars; the strict writer
 * below rejects bad values instead of letting them through.
 * @param value - the raw `revision` field.
 */
export declare function readRevision(value: unknown): number;
/**
 * Strict writer-side validation. Every rule is enforced and the first problem
 * throws, so the PUT route rejects instead of persisting a half-valid file.
 * @param raw - parsed JSON value from the request body.
 * @returns the normalized document to save.
 * @throws when version, workspace ids, folder paths, duplicates or the root
 * membership are wrong.
 */
export declare function validateFoldersDocument(raw: unknown): FoldersDocument;
/**
 * Read + tolerate the overlay file. A missing or unreadable file yields the
 * empty document: folders are a convenience, and a broken sidecar must not take
 * the tree down with it.
 * @param path - overlay file path.
 */
export declare function readFoldersDocument(path: string): Promise<FoldersDocument>;
/**
 * Atomically replace the overlay file: write a same-directory temp file,
 * fsync it, then rename over the target. A crash never leaves a torn JSON at
 * the real path (readers see either the old or the new file).
 * @param path - target file path.
 * @param document - validated document to persist.
 */
export declare function writeFoldersDocument(path: string, document: FoldersDocument): Promise<void>;
/**
 * Join a remote path with a mirror-relative subpath.
 *
 * The remote path is POSIX (the server's), so this never uses `node:path`:
 * a Windows host would otherwise hand `/home/me/proj\data` to the remote shell.
 * @param remotePath - the workspace's remote root (`~`, `~/proj`, `/srv/proj`).
 * @param relativePath - subpath inside the mirror, either separator style.
 * @returns the remote counterpart, or null for an empty or escaping subpath.
 */
export declare function remoteSubpath(remotePath: string, relativePath: string): string | null;
````
