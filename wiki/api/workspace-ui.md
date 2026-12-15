# workspace/ui

[调用说明](../../src/workspace/ui/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## contract

````ts
/**
 * Registrant-private injected share for the workspace-groups browser entry.
 * Mirrors the official ui-workspace browser inject (same runtime calls), with
 * two differences: the directory-flow hole is kept occupied (`hooks.directoryFlow`)
 * because the official entry stays registered behind this one and gates its own
 * "Add workspace…" affordance on that hole — Add Workspace itself is
 * self-contained via `pickDirectory` — and no locale-keyed naming collision.
 */
import type { HostObservable, InjectFace, PropsLocale, PropsRuntime, PropsStore, SnapshotSelectorHook } from '@deepseek-ai/dsh-client-ui-slots';
import type { ComponentType } from 'react';
import type { DirectoryFlowOwnerProps } from '@deepseek-ai/dsh-client-ui-workspace/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { SessionListState, SessionSearchResultItem } from '@deepseek-ai/dsh-api-session-controller/client';
import type { SessionStatus, SessionStatusSnapshot } from '@deepseek-ai/dsh-client-ui-session-status/client';
import type { WorkspaceId, WorkspaceSnapshot, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client';
import type { createGroupsViewStore } from '../state/stores.ts';
import type { SessionTabsInstance, SessionTabsState } from '../tabs/tab-store.ts';
/** Services/slots this registrant's props depend on (documentation alias). */
export type WorkspaceGroupsStoreHandle = ReturnType<typeof createGroupsViewStore>;
/** Injected share (arrives via the register inject factory). */
export type GroupsBrowserInjected = {
    /**
     * Reserved hooks compartment. `directoryFlow` reports the
     * `sidebar.workspaces.directoryFlow` hole as occupied: the official
     * ui-workspace entry stays registered behind this one and withdraws its
     * "Add workspace…" affordance when the hole is empty, so this browser keeps
     * it truthy (it drives the picker itself through `pickDirectory`).
     */
    hooks: {
        /** True while the sidebar browsing region's directory-flow hole is occupied. */
        directoryFlow: HostObservable<boolean>;
    };
    /** Start a New Session in a Workspace (reuse-or-create its blank session and open it). */
    startSession: (workspaceId?: WorkspaceId) => void;
    /**
     * Create a real Session in one folder of a Workspace and open it. `cwd` is
     * omitted for the base folder (the Workspace's own canonical directory).
     */
    createSessionIn: (workspaceId: WorkspaceId, cwd?: string) => Promise<SessionId>;
    /** Open a real Session. */
    open: (sessionId: SessionId) => void;
    /** Search current visible conversation messages. */
    searchSessions: (query: string, signal: AbortSignal) => Promise<{
        items: readonly SessionSearchResultItem[];
        hasMore: boolean;
    }>;
    /** Maximum number of merged rows rendered for one search. */
    searchResultLimit: number;
    /** Rename a Session (resolves on host acceptance). */
    renameSession: (sessionId: SessionId, title: string) => Promise<void>;
    /** Fork a Session at its last completed turn and open the child. */
    forkSession: (sessionId: SessionId) => void;
    /** Rename a Host Workspace (rejects on name conflict). */
    renameWorkspace: (workspaceId: WorkspaceId, title: string) => Promise<void>;
    /** Delete only a Host Workspace registration; directory and Session logs remain. */
    deleteWorkspace: (workspaceId: WorkspaceId) => Promise<void>;
    /** Reorder a Workspace in the durable registry display order (omitted anchor appends). */
    insertWorkspaceBefore: (workspaceId: WorkspaceId, beforeWorkspaceId?: WorkspaceId) => Promise<void>;
    /** Archive a Session into the registry-global set (hidden from grouping surfaces). */
    archiveSession: (sessionId: SessionId) => Promise<void>;
    /** Reorder a session inside its Workspace account. */
    insertSessionBefore: (workspaceId: WorkspaceId, sessionId: SessionId, beforeSessionId?: SessionId) => Promise<void>;
    /** Adopt a picked host directory as a real Workspace before targeting a Session. */
    createWorkspace: (input: {
        path: string;
    }) => Promise<WorkspaceView>;
    /** Ask the local Host to open its native single-directory chooser (self-contained Add Workspace). */
    pickDirectory: () => Promise<string | null>;
    /** Snapshot a self-contained standard picker without redeclaring its owned slot. */
    getDirectoryFlow: () => {
        component: ComponentType<DirectoryFlowOwnerProps>;
        injected: Record<string, unknown>;
    } | null;
    /** DSH native local directory creation (SSH routing is owned by our adapter). */
    createDirectory: (path: string, name: string) => Promise<string>;
    /**
     * Surface the session-tab strip for a session that is in play (called with the
     * session the browser itself just opened, and again whenever its status
     * changes). Tab visibility rules live in `shouldOpenTab`; the status is passed
     * in because "it started working" is a live-status fact the store layer cannot
     * read on its own.
     * @param sessionId - the session to consider.
     * @param status - its unified UI status, when one is published.
     */
    openTab: (sessionId: SessionId, status: SessionStatus | undefined) => void;
    /**
     * Selector hook over the shared tab store, bound by this plugin (the strip is
     * not a slot occupant, so the framework does not bind it). Built from the one
     * live instance the browser writes through.
     */
    useTabs: <S>(selector: (state: SessionTabsState) => S, eq?: (a: S, b: S) => boolean) => S;
    /** The tab store's baked write set (the same one `apply` writes through). */
    tabActions: SessionTabsInstance['actions'];
};
/** Full browser props: shell owner share + viewing store + injected actions + locale seat. */
export type GroupsBrowserProps = PropsRuntime<'sidebar.workspaces'> & PropsStore<ReturnType<typeof createGroupsViewStore>> & InjectFace<GroupsBrowserInjected> & PropsLocale<'workspaceGroups'>;
/**
 * The two framework global seats the strip reads, declared structurally because
 * `GlobalStandardProps`'s own members arrive from merge declarations this repo
 * cannot resolve (its packages ship no `src`, so the merged hook types are only
 * visible to the compiling package). Both are the shipped global selector hooks
 * with the same names and shapes, and both are seated on the
 * `sidebar.workspaces` occupant that renders this strip.
 */
export interface SessionsTabsStandardProps {
    /** Session list and current selection (framework global seat). */
    useSessions: SnapshotSelectorHook<SessionListState>;
    /** Unified per-session UI status (framework global seat). */
    useSessionStatus: SnapshotSelectorHook<SessionStatusSnapshot>;
    /**
     * Workspace registry (framework global seat). The strip reads it to label each
     * tab with the project that owns its session — the one fact a bare strip of
     * session titles cannot convey.
     */
    useWorkspaces: SnapshotSelectorHook<WorkspaceSnapshot>;
}
/**
 * Full tab-strip props.
 *
 * The strip is NOT a slot occupant: the conversation column declares no child
 * slot, so it renders through a DOM seat (`tab-seat.ts`) and receives plain
 * React props instead of framework shares. Only the two global selector hooks
 * below are framework-provided, and they arrive because the strip is rendered
 * as a CHILD of this plugin's own `sidebar.workspaces` occupant — which seats
 * both of them in the standard kit. Everything else is passed explicitly by
 * that parent, which is what removes the strip from the slot registry entirely
 * and with it the cross-scope store conflict the slot version hit.
 */
export type SessionsTabsProps = SessionsTabsStandardProps & {
    /** Selector hook over the shared tab store's snapshot. */
    useTabs: SnapshotSelectorHook<SessionTabsState>;
    /** The tab store's baked write set (the same set `apply` writes through). */
    actions: SessionTabsInstance['actions'];
    /** Make a tab's session the open one (`ctx.uiWorkspace.openSession`). */
    activate: (sessionId: SessionId) => void;
    /** Ask the browser to open its rename dialog for a tab session. */
    rename: (sessionId: SessionId, currentTitle: string) => void;
} & PropsLocale<'workspaceGroups'>;
````

## locales

````ts
/**
 * Locale dictionaries for the workspace-groups browser. The namespace is
 * `workspaceGroups` (independent from ui-workspace's `workspace` namespace).
 */
import type { LocaleDictOf } from '@deepseek-ai/dsh-client-ui-slots';
/** Dictionary keys of the workspaceGroups namespace (single source of truth). */
export type WorkspaceGroupsKey = 'section.workspaces' | 'history.more' | 'history.less' | 'section.sessions' | 'search' | 'search.placeholder' | 'search.clear' | 'search.noMatches' | 'search.unavailable' | 'search.pending' | 'search.hasMore' | 'search.results.aria' | 'workspace.add' | 'workspace.addBusy' | 'workspace.addError' | 'workspace.addErrorTitle' | 'workspace.rename' | 'workspace.delete' | 'workspace.deleteTitle' | 'workspace.deleteConfirm' | 'workspace.deleteCancel' | 'workspace.renaming' | 'workspace.deleting' | 'workspace.renameTitle' | 'workspace.renamePlaceholder' | 'workspace.renameConfirm' | 'workspace.renameCancel' | 'workspace.moveOutOfGroup' | 'workspace.openInFolder' | 'workspace.openInFolderError' | 'folder.title' | 'folder.manage' | 'folder.listAria' | 'folder.sectionList' | 'folder.sectionAdd' | 'folder.emptyHint' | 'folder.mergeTitle' | 'folder.mergeAction' | 'folder.mergeHint' | 'folder.mergeDone' | 'folder.mergeConfirm' | 'folder.mergeRegistrationFailed' | 'folder.removeMemberPrompt' | 'folder.removeMissingPrompt' | 'folder.mergeFailed' | 'folder.base' | 'folder.setRoot' | 'folder.rootBadge' | 'folder.remove' | 'folder.add' | 'folder.done' | 'folder.duplicate' | 'folder.conflict' | 'folder.removeError' | 'folder.removeRemotePrompt' | 'folder.removeRemoteDelete' | 'folder.removeRemoteOnly' | 'folder.addError' | 'folder.sessionError' | 'folder.saveError' | 'folder.notReady' | 'folder.remoteSessionUnsupported' | 'folder.remoteHint' | 'folder.remoteNeedsSubpath' | 'folder.subpathLabel' | 'folder.subpathPlaceholder' | 'folder.addSubpath' | 'folder.subpathInvalid' | 'folder.cloudSection' | 'folder.profileLabel' | 'folder.remotePathLabel' | 'folder.remotePathPlaceholder' | 'folder.remotePathOrName' | 'folder.createAndAdd' | 'folder.addKind' | 'folder.addKindSubfolder' | 'folder.addKindWorkspace' | 'folder.cloudNoteSubfolder' | 'folder.cloudNoteBoth' | 'folder.addRemote' | 'folder.noProfiles' | 'folder.profilesError' | 'folder.cloudTag' | 'folder.localTag' | 'folder.memberMissing' | 'folder.memberNested' | 'folder.alreadyRoot' | 'folder.addAria' | 'folder.tabLocal' | 'folder.tabCloud' | 'folder.pickLocal' | 'folder.localNote' | 'folder.localIntoRemote' | 'folder.cloudNote' | 'folder.browse' | 'folder.browseTitle' | 'folder.browseListAria' | 'folder.browseNote' | 'folder.browseFailed' | 'folder.chooseHere' | 'folder.up' | 'folder.home' | 'folder.refresh' | 'folder.loading' | 'folder.loadingState' | 'folder.loadError' | 'folder.refreshError' | 'folder.retry' | 'folder.retryDraft' | 'folder.discardDraft' | 'folder.conflictDetail' | 'folder.emptyDir' | 'group.create' | 'group.createTitle' | 'group.createPlaceholder' | 'group.createConfirm' | 'group.createCancel' | 'group.rename' | 'group.renameTitle' | 'group.renameConfirm' | 'group.delete' | 'group.deleteTitle' | 'group.deleteConfirm' | 'group.deleteCancel' | 'group.nameDuplicate' | 'group.nameReserved' | 'group.pin' | 'group.unpin' | 'group.pinned' | 'group.appearance' | 'group.appearanceTitle' | 'group.appearanceDone' | 'group.color' | 'group.colorDefault' | 'group.icon' | 'group.iconDefault' | 'group.iconCustom' | 'group.iconInvalid' | 'group.icon.section.common' | 'group.icon.section.lab' | 'group.icon.section.materials' | 'group.icon.section.characterization' | 'group.icon.section.devices' | 'group.icon.section.emoji' | 'color.red' | 'color.orange' | 'color.amber' | 'color.green' | 'color.teal' | 'color.blue' | 'color.indigo' | 'color.purple' | 'color.pink' | 'color.gray' | 'section.topLevel' | 'section.defaultWorkspace' | 'manual.saveError' | 'manual.conflict' | 'session.new' | 'session.rename' | 'session.archive' | 'session.fork' | 'session.renameTitle' | 'session.renamePlaceholder' | 'session.renameConfirm' | 'session.renameCancel' | 'session.renaming' | 'uncategorized' | 'empty.none' | 'empty.noWorkspaces' | 'close' | 'cancel' | 'confirm' | 'retry' | 'configUnavailable' | 'collapse' | 'expandMore' | 'newSession' | 'quick.title' | 'quick.tab.workspaces' | 'quick.tab.sessions' | 'quick.search.placeholder' | 'quick.search.sessions' | 'quick.empty.workspaces' | 'quick.action.newSession' | 'quick.action.running' | 'quick.action.noneRunning' | 'quick.empty.sessions' | 'quick.select.hint' | 'quick.hint' | 'tabs.aria' | 'tabs.close' | 'tabs.archive' | 'tabs.pin' | 'tabs.unpin' | 'tabs.pinned' | 'tabs.rename' | 'tabs.renameSession' | 'tabs.renamePlaceholder' | 'tabs.closeOthers' | 'tabs.closeRight' | 'tabs.dragHint' | 'config.open' | 'config.title' | 'config.tab.category' | 'config.tab.workspace' | 'config.tab.settings' | 'config.cat.name' | 'config.cat.namePlaceholder' | 'config.cat.color' | 'config.cat.icon' | 'config.cat.iconChoose' | 'config.cat.iconDefault' | 'config.cat.preview' | 'config.cat.create' | 'config.cat.creating' | 'config.cat.existing' | 'config.cat.empty' | 'config.cat.count' | 'config.cat.appearance' | 'config.cat.rename' | 'config.cat.delete' | 'config.cat.pin' | 'config.cat.unpin' | 'config.ws.name' | 'config.ws.namePlaceholder' | 'config.ws.nameDuplicate' | 'config.ws.git' | 'config.ws.gitPlaceholder' | 'config.ws.gitHint' | 'config.ws.gitInvalid' | 'config.ws.category' | 'config.ws.categoryNone' | 'config.ws.folder' | 'config.ws.folderEmpty' | 'config.ws.folderLocal' | 'config.ws.folderCloud' | 'config.ws.folderPathPlaceholder' | 'config.ws.folderGo' | 'config.ws.folderUp' | 'config.ws.folderQuick' | 'config.ws.folderHome' | 'config.ws.folderChildren' | 'config.ws.folderNoChildren' | 'config.ws.folderLoading' | 'config.ws.folderUse' | 'config.ws.folderPicked' | 'config.ws.folderClear' | 'config.ws.folderRegistered' | 'config.ws.folderTruncated' | 'config.ws.folderConnection' | 'config.ws.folderNoProfiles' | 'config.ws.folderNoSshPlugin' | 'config.ws.folderRegistering' | 'config.ws.folderRemoteHint' | 'config.ws.pathDuplicate' | 'config.ws.create' | 'config.ws.creating' | 'config.ws.folderParent' | 'config.ws.cloneTarget' | 'config.ws.cloning' | 'config.settings.unavailable' | 'iconPicker.title' | 'iconPicker.search' | 'iconPicker.searchPlaceholder' | 'iconPicker.noMatch' | 'iconPicker.preview' | 'iconPicker.section.host' | 'iconPicker.section.hostExtra' | 'iconPicker.section.line' | 'iconPicker.section.emoji';
export type WorkspaceGroupsDict = LocaleDictOf<'workspaceGroups'>;
/** Simplified Chinese dictionary. */
export declare const zh: WorkspaceGroupsDict;
/** English dictionary. */
export declare const en: WorkspaceGroupsDict;
````
