# workspace/tabs

[调用说明](../../src/workspace/tabs/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## SessionTabs

````ts
import type { SessionsTabsProps } from '../ui/contract.ts';
/**
 * Render the session tab strip into the conversation column's head seat.
 * @param props - tab store, catalog/status hooks, navigation, locale.
 * @returns the portal (or null until the column has mounted).
 */
export declare function SessionTabs({ useTabs, actions, useSessions, useSessionStatus, useWorkspaces, activate, rename, t, }: SessionsTabsProps): import("react").ReactPortal | null;
````

## host-tabs

````ts
/** One persisted tab. */
export interface PersistedTab {
    /** Session id the tab points at. */
    readonly sessionId: string;
    /** Arrival key (React list identity). */
    readonly order: number;
    /** Pinned tabs are restored at the front of the strip. */
    readonly pinned?: boolean;
    /** A label the user typed for the tab itself (absent = follow the session). */
    readonly title?: string;
}
/** The persisted document. */
export interface TabsDocument {
    /**
     * Shape version.
     *
     * 1 = `{sessionId, order}` only (what the shipped build writes); 2 adds the
     * optional `pinned` / `title` per tab. A version-1 file is READ as version 2
     * with every tab unpinned and untitled — that is exactly what it meant — and
     * the next write upgrades it. The two shapes are field-compatible, so no
     * conversion step exists: an older build reading a version-2 file would drop
     * the extra flags and keep working, which is why this stayed a tolerance
     * instead of a hard rejection.
     */
    readonly version: 2;
    /** Arrival counter, kept ahead of every tab's own order. */
    readonly order: number;
    readonly tabs: readonly PersistedTab[];
}
/** Default location: `$DSH_HOME/workspace-groups.tabs.json`. */
export declare function defaultTabsPath(): string;
/**
 * Normalize one tab row (used by both the file reader and the PUT body check, so
 * the two can never drift).
 *
 * @param entry - one element of a stored/`posted` `tabs` array.
 * @returns the tab, or null when the row is unusable.
 */
export declare function parsePersistedTab(entry: unknown): PersistedTab | null;
/**
 * Parse + shape-validate a tabs document.
 *
 * Tolerant on purpose: this file is a display cache, so a malformed one must
 * read as "no tabs" rather than break the strip. Individual bad rows are dropped
 * and the rest kept. Unknown fields (such as the `sessionKey` an older build
 * wrote) are ignored, so an existing file keeps working across the change.
 *
 * @param raw - parsed JSON value.
 * @returns the normalized document, or null when it is unusable.
 */
export declare function parseTabsDocument(raw: unknown): TabsDocument | null;
/**
 * Read the tabs document.
 *
 * A missing file is not an error (first run). A corrupt one is reported as null
 * so the caller starts empty, and the next write repairs the file.
 *
 * @param path - sidecar path.
 * @returns the document, or null when absent/unusable.
 */
export declare function readTabsDocument(path: string): Promise<TabsDocument | null>;
/**
 * Write the tabs document atomically.
 * @param path - sidecar path.
 * @param document - document to store.
 */
export declare function writeTabsDocument(path: string, document: TabsDocument): Promise<void>;
/**
 * Build the document to persist.
 * @param state - the client's current strip and its arrival counter.
 * @returns the document to write.
 */
export declare function documentForTabs(state: {
    order: number;
    tabs: readonly PersistedTab[];
}): TabsDocument;
````

## tab-persist

````ts
/**
 * Client side of the session-tab persistence, talking to
 * `GET|PUT /workspace-groups/tabs` on the host.
 *
 * Why not browser storage: **the origin includes the PORT**, and every `dsh web`
 * / `dsh test` / desktop launch picks a different one. `localStorage` and
 * `sessionStorage` are both scoped to the origin, so they start empty on the
 * next launch — a tab list kept there survives a reload only when the port
 * happens to match. The host's JSON sidecar has no such problem, which is why
 * the strip is stored there and read back verbatim.
 *
 * There is deliberately no per-browser-session marker. A marker has to live in
 * browser storage, which the port invalidates, so every restart looked like a
 * fresh session and silently discarded the user's tabs — the exact failure this
 * module exists to prevent.
 *
 * Every call is best-effort: a failed read means "no tabs" and a failed write is
 * swallowed, because the strip is a convenience and must never break the app.
 */
/** Host route holding the strip. */
export declare const TABS_ROUTE = "/workspace-groups/tabs";
/** One tab as it crosses the wire. */
export interface WireTab {
    readonly sessionId: string;
    readonly order: number;
    /** Pinned tabs are restored at the front of the strip. */
    readonly pinned?: boolean;
    /** A label the user typed for the tab itself (absent = follow the session). */
    readonly title?: string;
}
/**
 * Fetch the stored strip.
 * @param fetchImpl - fetch implementation (injectable for tests).
 * @returns the tabs, oldest first; empty on any failure.
 */
export declare function loadTabs(fetchImpl?: typeof fetch): Promise<WireTab[]>;
/**
 * Store the strip. Failures are swallowed.
 * @param state - the client's current strip and its arrival counter.
 * @param fetchImpl - fetch implementation (injectable for tests).
 */
export declare function saveTabs(state: {
    order: number;
    tabs: readonly WireTab[];
}, fetchImpl?: typeof fetch): Promise<void>;
````

## tab-seat

````ts
/**
 * DOM seat for the session tab strip.
 *
 * Why this exists instead of a slot: the strip belongs at the very top of the
 * conversation column — `pI_x6G_centerCol` (ui-layout's AppFrame `.centerCol`,
 * a hashed CSS-Modules class). That column declares NO child slots: its only
 * child is the `main` slot's occupant (`renderSlot('main', …)`, the
 * Conversation or a global panel), so there is nowhere to register. The
 * shipped slot in that neighbourhood — `conversation.composer.dock` — is the
 * band UNDER the composer card, a different place entirely.
 *
 * So the strip gets a real DOM seat: this module finds the column, prepends a
 * `<div>` to it, and hands that element to a React portal. The element is
 * OURS, never React's: it is inserted outside the column's child list that
 * React reconciles, and it is re-inserted if React (or a theme/titlebar
 * re-render) ever drops it.
 *
 * Two hazards this module is built around:
 *
 * 1. `centerCol` is a hashed class name (`pI_x6G_centerCol`) that changes when
 *    the package is rebuilt. Matching is therefore done on the *structural*
 *    contract — a grid-item column that holds the `main` panel — plus a
 *    `[class*="_centerCol"]` probe, never on the exact hash.
 * 2. The column mounts after the client plugin's `apply()` runs. Discovery is
 *    therefore a MutationObserver on `document.body` plus a `requestAnimationFrame`
 *    retry, and both are torn down when the owning effect disposes.
 */
/** A mounted seat: the host element plus the disposer that removes it. */
export interface TabSeat {
    /**
     * The element the React portal renders into — null until the conversation
     * column mounts. The portal is simply not rendered while this is null.
     */
    readonly host: HTMLElement | null;
    /** Remove the seat and stop watching for the column. */
    dispose: () => void;
}
/**
 * Ensure a seat exists as the FIRST child of the conversation column, creating
 * it if needed, and keep it there for as long as the returned handle is live.
 *
 * The seat element is created once and reused: a portal that re-mounts into a
 * fresh node on every shell re-render would drop the tab strip's React state
 * and visible focus. If React removes the node (it owns the column's child
 * list, and our node is not part of it), the observer re-inserts the SAME
 * element, so the portal's subtree moves with it.
 *
 * @param onReady - called with the host element each time it becomes attached
 *   (once immediately when the column already exists). Used to seed React
 *   state; may fire more than once if the column is remounted.
 * @returns the seat handle. `host` is null until the column appears, so the
 *   caller renders nothing meanwhile and starts rendering when `onReady`
 *   fires. Never null: a missing column must degrade to "no strip", not to a
 *   thrown error that would take the whole client plugin down.
 */
export declare function mountTabSeat(onReady: (host: HTMLElement) => void): TabSeat;
````

## tab-store

````ts
/**
 * The session-tab store: the `defineStore` binding and nothing else.
 *
 * The action TRANSFORMS live in `tabs.ts` (pure, runtime-free), so unit tests
 * exercise the real semantics without pulling in the store engine — this module
 * is the only place that needs `@deepseek-ai/dsh-client-store`, and importing it
 * from a test would drag `zustand` into the test process.
 *
 * One handle, one scope: the tab store is seated by the `sidebar.workspaces`
 * entry alone. The tab strip is a CHILD of that entry (rendered through a DOM
 * portal into the conversation column), not a second slot registration, so the
 * handle is never mounted under a second, differently-scoped slot — which the
 * registry rejects outright ("one handle, one scope").
 *
 * Placement is navigation, not data: the strip derives its active chip from the
 * open session, and arrival order is the strip's only order, so nothing here
 * mirrors selection.
 */
import { type EngineStoreHandle, type StoreHandle } from '@deepseek-ai/dsh-client-store';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import { closeAfterImpl, closeOthersImpl, closeTabImpl, moveTabImpl, pinTabImpl, renameTabImpl, restoreTabsImpl, touchTabImpl, type SessionTab, type SessionTabsState } from './tabs.ts';
export type { SessionTabsState };
/**
 * Session-tab strip actions (bound by the framework, handed to the browser).
 *
 * There is deliberately NO "drop tabs whose session vanished" action. An open
 * tab is closed by the USER and by nothing else — a program that trims the strip
 * on its own eventually eats tabs the user wanted, and the whole point of the
 * strip is that it holds what you opened.
 *
 * This is also why the store needs no catalog at all: it never consults one.
 */
export interface SessionTabsActions {
    /** Add the open session, or leave its existing tab untouched in place. */
    touch: (sessionId: SessionId) => void;
    /** Close one tab; navigation is untouchable from here (the caller decides). */
    close: (sessionId: SessionId) => void;
    /**
     * Replace the strip with tabs loaded from the host.
     *
     * The host read is a `fetch`, so it cannot happen inside `init()`. This action
     * is how the async result lands, and it is a no-op once the user has already
     * opened a tab — a slow response must never discard what they just did.
     */
    restore: (tabs: readonly SessionTab[]) => void;
    /** Pin or unpin one tab (re-inserts it at the block boundary). */
    pin: (sessionId: SessionId) => void;
    /** Move one tab to an index in the resulting strip (drag and drop). */
    move: (sessionId: SessionId, targetIndex: number) => void;
    /** Set (or clear, with a blank value) one tab's own label. */
    rename: (sessionId: SessionId, title: string | undefined) => void;
    /** Close everything except one tab; pinned tabs are kept. */
    closeOthers: (sessionId: SessionId) => void;
    /** Close every tab after one in display order. */
    closeAfter: (sessionId: SessionId) => void;
}
/** Annotation twin of the actions literal below (structural `ActionsDecl`). */
type SessionTabsActionsDecl = {
    touch: typeof touchTabImpl;
    close: typeof closeTabImpl;
    restore: typeof restoreTabsImpl;
    pin: typeof pinTabImpl;
    move: typeof moveTabImpl;
    rename: typeof renameTabImpl;
    closeOthers: typeof closeOthersImpl;
    closeAfter: typeof closeAfterImpl;
};
/**
 * The tab store's registered handle: identity + spec + the instance factory the
 * framework resolves per entry x scope. It deliberately does NOT claim the live
 * instance's faces (`getSnapshot` / `actions`) — `defineStore`'s concrete return
 * is structurally narrower, and this alias has to stay a type that value can be
 * assigned to.
 */
export type SessionTabsStoreHandle = StoreHandle<SessionTabsState, SessionTabsActionsDecl>;
/**
 * The live tab store value: the handle's `create()` product, which carries the
 * baked write set and the snapshot source. Named here so the registrations and
 * the strip's props can share one type without importing the store engine.
 */
export type SessionTabsInstance = ReturnType<EngineStoreHandle<SessionTabsState, SessionTabsActionsDecl>['create']>;
/**
 * Create the session-tab store handle.
 *
 * The strip starts EMPTY and is hydrated by the caller through the `restore`
 * action: persistence lives on the host behind a `fetch`, which cannot run
 * during `init()`. Browser storage is deliberately not used — the origin
 * includes the port, and every launch picks a new one, so `localStorage` and
 * `sessionStorage` both start empty on the next start.
 *
 * @returns the store handle (spec + type + identity + factory in one).
 */
export declare function createSessionTabsStore(): EngineStoreHandle<SessionTabsState, SessionTabsActionsDecl>;
export type { SessionTab };
````

## tabs

````ts
/**
 * Pure session-tab state: the ordered strip of sessions the user has opened,
 * the active one, and each tab's derived presentation.
 *
 * Position model: a tab's place in the strip is decided when it is first opened
 * and otherwise only moves when the USER moves it. Switching to a tab, or
 * re-opening a session that already has one, leaves the strip exactly as it was
 * — so clicking a chip never moves the chip out from under the pointer. The
 * order changes on: a session opening for the FIRST time (append), a tab closing
 * (remove), a drag (move), and a pin toggle (which carries the chip across the
 * pinned boundary).
 *
 * The array IS the display order, with one invariant the transforms maintain:
 * every pinned tab sits before every unpinned one. New tabs therefore append at
 * the end (the unpinned block) and pinning/unpinning re-inserts at the boundary
 * between the two blocks. A stored strip from an older build has no `pinned`
 * flag, which reads as "unpinned" and satisfies the invariant as-is.
 *
 * Runtime-free on purpose (same discipline as `store-core.ts` / `quick.ts`):
 * the component owns the ref + React state, this module owns every rule, and
 * unit tests exercise the real semantics without a browser module loader.
 *
 * Retention note: a tab outlives whatever it points at. The strip is a list of
 * things the USER opened, so nothing here consults the session catalog — a tab
 * whose session is gone stays visible until the user closes it, and no
 * background sweep ever trims the strip.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client';
import type { SessionStatus } from '@deepseek-ai/dsh-client-ui-session-status/client';
/** One open tab: a session id plus its arrival key (React list identity). */
export interface SessionTab {
    /** The session the tab shows. */
    readonly sessionId: SessionId;
    /**
     * Monotonic arrival key. It doubles as the React `key`, so it must stay
     * attached to the session for the tab's whole life — a reused key would make
     * React move an existing chip's DOM node instead of reconciling it in place.
     */
    readonly order: number;
    /**
     * Pinned tabs stay at the front of the strip and survive `close others`.
     *
     * Absent means unpinned: that is both the `false` case and the shape an older
     * build's stored strip has, so no migration step is needed to read one back.
     */
    readonly pinned?: boolean;
    /**
     * A label the user typed for THIS tab, overriding the session's title.
     *
     * Kept separate from the session title on purpose: renaming a tab here must
     * not rewrite the conversation's own name (which the sidebar and the search
     * results show). Absent/empty means "follow the session".
     */
    readonly title?: string;
}
/** Feature switch: whether opening a session also surfaces a tab. */
export type TabOpenMode = 'auto' | 'manual';
/** Per-tab indicator derived from the catalog summary and the live UI status. */
export interface SessionTabIndicator {
    /** A domain request is waiting for the user (approval / plan review / question). */
    readonly attention: boolean;
    /** The agent is producing output, or a descendant subagent is. */
    readonly running: boolean;
    /** The turn finished while the tab was in the background and was never looked at. */
    readonly unread: boolean;
    /** Idle tab whose session already has a title (a settled conversation). */
    readonly settled: boolean;
}
/**
 * Add a session to the strip, or leave an existing entry exactly where it is.
 *
 * Arrival order is the strip's only order, so re-opening a session that already
 * has a tab is a NO-OP: the tab keeps its position and its arrival key. Moving
 * it to the front here would fight the whole point of stable positions — a user
 * clicking through sessions would watch the strip reshuffle on every click.
 *
 * @param tabs - current strip (oldest first).
 * @param sessionId - arriving session.
 * @param nextOrder - monotonic arrival counter to spend when appending.
 * @returns the strip, unchanged (same array) when the session already has a tab.
 */
export declare function appendTab(tabs: readonly SessionTab[], sessionId: SessionId, nextOrder: number): SessionTab[];
/**
 * Remove one session's tab. An absent session leaves the strip untouched.
 * @param tabs - current strip.
 * @param sessionId - session whose tab closes.
 * @returns a new strip.
 */
export declare function removeTab(tabs: readonly SessionTab[], sessionId: SessionId): SessionTab[];
/**
 * Count the leading pinned block.
 *
 * The transforms keep every pinned tab before every unpinned one, so the pinned
 * block is always a prefix and its length is the single index that separates
 * the two blocks — which is exactly where a chip lands when it changes sides.
 *
 * @param tabs - strip in display order.
 * @returns how many leading tabs are pinned.
 */
export declare function pinnedCount(tabs: readonly SessionTab[]): number;
/**
 * Stable-partition a strip so every pinned tab precedes every unpinned one.
 *
 * Needed by the restore path: stored tabs are merged onto whatever the startup
 * flow already opened, and an append would otherwise park a pinned tab at the
 * end of the strip. Already-normalized strips come back as a copy.
 *
 * @param tabs - any strip.
 * @returns a strip satisfying the pinned-first invariant.
 */
export declare function normalizeTabs(tabs: readonly SessionTab[]): SessionTab[];
/**
 * Move one tab to a new place in the strip (drag and drop).
 *
 * `targetIndex` is an index in the RESULTING strip. The move is clamped to the
 * tab's own block — a dragged chip can be reordered within the pinned block or
 * within the unpinned one, but never carried across that boundary. Crossing it
 * is `togglePinTab`'s job, because it changes the tab's meaning rather than
 * just its position: pinning is what makes a tab survive `close others`.
 *
 * @param tabs - strip in display order.
 * @param sessionId - the tab being moved.
 * @param targetIndex - desired index in the resulting strip.
 * @returns a new strip, or the same array when nothing moved.
 */
export declare function moveTab(tabs: readonly SessionTab[], sessionId: SessionId, targetIndex: number): SessionTab[];
/**
 * Pin or unpin one tab, re-inserting it at the boundary between the blocks.
 *
 * Pinning puts the chip at the END of the pinned block (next to the other
 * kept tabs) and unpinning at the START of the unpinned one, so a toggle never
 * throws a chip to the far end of the strip.
 *
 * @param tabs - strip in display order.
 * @param sessionId - the tab to toggle.
 * @returns a new strip, or the same array when the tab is absent.
 */
export declare function togglePinTab(tabs: readonly SessionTab[], sessionId: SessionId): SessionTab[];
/**
 * Set or clear one tab's own label.
 *
 * A blank value CLEARS the override (the chip falls back to the session title)
 * rather than storing an empty label, so "rename to nothing" and "rename back to
 * the session title" are the same gesture.
 *
 * @param tabs - strip.
 * @param sessionId - the tab to relabel.
 * @param title - the new label; blank clears it.
 * @returns a new strip, or the same array when the tab is absent.
 */
export declare function renameTab(tabs: readonly SessionTab[], sessionId: SessionId, title: string | undefined): SessionTab[];
/**
 * Close every tab except one — pinned tabs stay.
 *
 * Pinning is exactly how a user says "keep this no matter what"; letting
 * `close others` eat the pinned block would make the flag pointless.
 *
 * @param tabs - strip.
 * @param keepSessionId - the tab to keep (plus every pinned one).
 * @returns a new strip.
 */
export declare function closeOtherTabs(tabs: readonly SessionTab[], keepSessionId: SessionId): SessionTab[];
/**
 * Close every tab after one in display order.
 *
 * "After" is display order (pinned block first), which is the order the user
 * sees; a pinned tab is never after an unpinned one, so this cannot silently
 * drop the kept block.
 *
 * @param tabs - strip in display order.
 * @param sessionId - the last tab that stays.
 * @returns a new strip, or the same array when the tab is absent.
 */
export declare function closeTabsAfter(tabs: readonly SessionTab[], sessionId: SessionId): SessionTab[];
/**
 * Order the strip for display: strictly by arrival, regardless of which tab is
 * active.
 *
 * Position is a property of the TAB, not of the selection. Switching to a tab
 * must not move it — an earlier version pulled the active tab to the front,
 * which made every click reshuffle the strip and slid the chip out from under
 * the pointer that had just clicked it.
 *
 * `activeId` is therefore accepted only to document that "active" deliberately
 * does NOT participate in ordering; it is unused. The returned array is a copy
 * so callers cannot mutate the store's state through it.
 *
 * @param tabs - strip in arrival order.
 * @param activeId - the open session, if it has a tab (intentionally unused).
 * @returns a new array in arrival order.
 */
export declare function orderedTabs(tabs: readonly SessionTab[], activeId: SessionId | undefined): SessionTab[];
/**
 * Whether the open session must surface a tab.
 *
 * A tab means "this conversation is in play right now", not "I once opened
 * this". Browsing history is what the sidebar is for; opening an old
 * conversation to read it should not litter the strip, which is the whole point
 * of the strip being a working set rather than a second session list.
 *
 * A session therefore earns a tab only once a conversation has actually STARTED
 * in it and is still engaged, which is any of:
 * - **running** — the agent is producing output (including subagents);
 * - **waiting on you** — an approval / plan review / question is pending;
 * - **unseen completion** — it finished while you were elsewhere, so the tab is
 *   the thing that tells you to come back.
 *
 * A still-blank draft gets NO tab: the tab appears the moment the first message
 * is sent (which is when the controller flips `blank` on `turn/start`). Once the
 * turn ends and you have read the result, the session is settled history and
 * does not earn a tab — so clicking through finished conversations leaves the
 * strip alone. Tabs already opened stay open: this gate only decides whether a
 * NEW tab appears, never whether an existing one closes.
 *
 * `blank` (from `sessionListMetadata`) is exactly "no turn has started": the
 * controller flips it to false on `turn/start`. It is the right signal for
 * "has this conversation begun", and the wrong one ALONE — a conversation
 * finished a week ago is also non-blank, which is why the earlier `!blank` rule
 * surfaced every old conversation the user clicked.
 *
 * @param mode - feature switch ('auto' applies the engagement rule).
 * @param summary - the session's catalog row (absent while the catalog has not
 *   caught up with a just-created session).
 * @param status - the session's unified UI status (absent → no live signal).
 * @returns true when a tab belongs in the strip.
 */
export declare function shouldOpenTab(mode: TabOpenMode, summary: SessionSummary | undefined, status: SessionStatus | undefined): boolean;
/**
 * Derive one tab's indicators from the catalog row and the unified UI status.
 * @param summary - the tab session's catalog row (absent → inert indicators).
 * @param status - the tab session's unified UI status (absent → idle).
 * @returns the indicator quadruple.
 */
export declare function tabIndicator(summary: SessionSummary | undefined, status: SessionStatus | undefined): SessionTabIndicator;
/**
 * Where one session lives: the project (workspace) that accounts for it.
 *
 * Tabs carry this because a strip of bare session titles is ambiguous once
 * several projects are open — two checkouts both named "api", or a session
 * titled after a file, give no hint which project it belongs to.
 */
export interface TabProject {
    /** Stable workspace id. */
    readonly workspaceId: string;
    /** Display label: the workspace title, falling back to its directory name. */
    readonly label: string;
    /** Canonical directory path, for the tooltip. */
    readonly path: string;
}
/**
 * Index sessions by the project that owns them.
 *
 * Membership comes from the workspace registry (`sessionIds`), which is the same
 * authority the sidebar tree uses — a tab and its sidebar row therefore agree on
 * the project without a second derivation.
 *
 * Built once per render pass rather than scanned per tab: a strip of N tabs over
 * M projects is O(N×M) with a naive `find` per tab.
 *
 * @param workspaces - workspace views from the controller snapshot.
 * @returns a session id → project map; sessions in no workspace are absent.
 */
export declare function projectIndex(workspaces: readonly WorkspaceViewLike[]): ReadonlyMap<SessionId, TabProject>;
/** Minimal workspace shape this module needs (keeps it importable in tests). */
export interface WorkspaceViewLike {
    readonly workspaceId: string;
    readonly path: string;
    readonly title: string;
    readonly sessionIds: readonly SessionId[];
}
/**
 * Display label for a project: its title, else the directory basename.
 * @param workspace - workspace view.
 * @returns a non-empty label, falling back to the raw path.
 */
export declare function projectLabel(workspace: Pick<WorkspaceViewLike, 'title' | 'path'>): string;
/**
 * Whether two strips are the same sequence of sessions (arrival keys ignored).
 * @param left - previous strip.
 * @param right - next strip.
 * @returns true when no entry was added, removed, or reordered.
 */
export declare function sameTabs(left: readonly SessionTab[], right: readonly SessionTab[]): boolean;
/** Session-tab strip state (the shape the store persists). */
export interface SessionTabsState {
    /** Open tabs in arrival order — the strip's one and only order. */
    tabs: SessionTab[];
    /** Monotonic arrival counter; each FIRST-time session spends one. */
    order: number;
}
/**
 * Store transform: add the open session, or leave its existing tab in place.
 *
 * Live here rather than in `tab-store.ts` so unit tests can exercise the real
 * semantics without importing `@deepseek-ai/dsh-client-store` (which pulls
 * `zustand` into the test process). The store module binds these into its
 * actions table.
 *
 * The no-op guard matters: this runs on EVERY catalog change for the open
 * session, so an unguarded write would wake the strip and spend arrival keys on
 * every projection tick.
 *
 * @param state - store draft, mutated in place.
 * @param sessionId - the session that just became open.
 */
export declare function touchTabImpl(state: SessionTabsState, sessionId: SessionId): void;
/**
 * Store transform: close one tab. Closing a session that has no tab is not a
 * state change, so it writes nothing.
 * @param state - store draft, mutated in place.
 * @param sessionId - the tab to close.
 */
export declare function closeTabImpl(state: SessionTabsState, sessionId: SessionId): void;
/**
 * Store transform: adopt tabs loaded from the host, MERGING with whatever is
 * already in the strip.
 *
 * Async by nature (the host read is a `fetch`), so it can land after the browser
 * has already opened a tab for the current session. Merging — rather than
 * "ignore the read if the strip is non-empty" — is what makes a restart safe:
 * the tab opened during startup survives AND the stored tabs still come back.
 * (Bailing on a non-empty strip would silently drop every stored tab whenever
 * the startup tab won the race, which is the common case for a session that is
 * running or unread.)
 *
 * The arrival counter is lifted above every restored key so a tab opened later
 * cannot reuse one; a reused key makes React move a chip's DOM node instead of
 * reconciling it.
 *
 * @param state - store draft, mutated in place.
 * @param tabs - tabs read from the host, oldest first.
 */
export declare function restoreTabsImpl(state: SessionTabsState, tabs: readonly SessionTab[]): void;
/**
 * Store transform: pin or unpin one tab.
 * @param state - store draft, mutated in place.
 * @param sessionId - the tab to toggle.
 */
export declare function pinTabImpl(state: SessionTabsState, sessionId: SessionId): void;
/**
 * Store transform: move one tab to a new index (drag and drop).
 * @param state - store draft, mutated in place.
 * @param sessionId - the tab being moved.
 * @param targetIndex - desired index in the resulting strip.
 */
export declare function moveTabImpl(state: SessionTabsState, sessionId: SessionId, targetIndex: number): void;
/**
 * Store transform: set or clear one tab's own label.
 * @param state - store draft, mutated in place.
 * @param sessionId - the tab to relabel.
 * @param title - the new label; blank clears it.
 */
export declare function renameTabImpl(state: SessionTabsState, sessionId: SessionId, title: string | undefined): void;
/**
 * Store transform: close every unlisted tab, keeping the pinned ones.
 * @param state - store draft, mutated in place.
 * @param keepSessionId - the tab to keep.
 */
export declare function closeOthersImpl(state: SessionTabsState, keepSessionId: SessionId): void;
/**
 * Store transform: close every tab after one in display order.
 * @param state - store draft, mutated in place.
 * @param sessionId - the last tab that stays.
 */
export declare function closeAfterImpl(state: SessionTabsState, sessionId: SessionId): void;
````
