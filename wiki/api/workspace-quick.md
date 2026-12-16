# workspace/quick

[调用说明](../../src/workspace/quick/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## QuickPanel

````ts
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots';
import type { SessionListState } from '@deepseek-ai/dsh-api-session-controller/client';
import type { WorkspaceId, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
/** Which surface of the quick panel is active. */
export type QuickTab = 'workspaces' | 'sessions';
/** The locale seat's translate function (same shape GroupsBrowser receives). */
type Translate = PropsLocale<'workspaceGroups'>['t'];
/** Quick panel props: hooks snapshots + the two injected verbs + shared CSS context. */
export type QuickPanelProps = {
    /** Close request (Escape, mask click, action completed, or parent Ctrl+R toggle). */
    onClose: () => void;
    /** Sessions list snapshot (drives running detection). */
    list: SessionListState;
    /** Real workspaces in stable Host order. */
    workspaces: readonly WorkspaceView[];
    /** Registry-global archive set. */
    archivedSessionIds: readonly SessionId[];
    /** Category label per grouped workspace id (badge column; top-level absent). */
    categoryByWorkspace: ReadonlyMap<string, string>;
    /** The Session the Conversation currently shows (mainView retention), if any. */
    current: SessionId | undefined;
    /** Start a New Session in a workspace (injected share verb). */
    startSession: (workspaceId?: WorkspaceId) => void;
    /** Open a real Session (injected share verb). */
    openSession: (sessionId: SessionId) => void;
    /** Render clock for relative times (parent refreshes per render). */
    now: number;
    /** Dictionary accessor (workspaceGroups namespace). */
    t: Translate;
};
/**
 * Render the quick switch panel (portaled overlay).
 * @param props - hooks snapshots + injected verbs.
 * @returns the panel element tree.
 */
export declare function QuickPanel({ onClose, list, workspaces, archivedSessionIds, categoryByWorkspace, current: currentSessionId, startSession, openSession, now, t, }: QuickPanelProps): import("react").ReactPortal;
export {};
````

## quick

````ts
/**
 * Pure data shaping for the Ctrl+R quick switch panel. Runtime-free (same
 * discipline as store-core.ts): unit tests exercise the real semantics
 * without a browser module loader; the panel only binds them to the
 * framework's global hooks.
 */
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { SessionListState, SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client';
import type { WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client';
/**
 * Running quick-switchable sessions across the whole list, newest first.
 * @param list - sessions list snapshot.
 * @param archived - registry-global archive set (archived rows never surface).
 * @returns running summaries in recency order (id as deterministic tiebreak).
 */
export declare function runningSessions(list: SessionListState, archived: ReadonlySet<SessionId>): SessionSummary[];
/**
 * Every quick-switchable session across the whole list — the sessions tab's
 * data: running rows pinned on top, everything else under them, both groups
 * newest first. Visibility mirrors the tree (subagent rows never; archived
 * never; a blank row only while it is the open session).
 * @param list - sessions list snapshot.
 * @param archived - registry-global archive set (archived rows never surface).
 * @param current - the selected session (`mainView` retention; keeps its blank row visible).
 * @returns summaries with running first, then recency (id as deterministic tiebreak).
 */
export declare function allSessions(list: SessionListState, archived: ReadonlySet<SessionId>, current: SessionId | undefined): SessionSummary[];
/**
 * Session search for the quick panel: display-title or owning-workspace-title
 * substring match (trimmed, case-insensitive). Filters only — the incoming
 * running-first/recency order is preserved verbatim, so "running on top"
 * survives any query.
 * @param sessions - allSessions() output (running pinned on top, then recency).
 * @param query - raw query.
 * @param workspaceTitleOf - owning workspace title resolver (sub-line source).
 * @param limit - hard render cap.
 * @returns matching sessions in the given order.
 */
export declare function filterSessions(sessions: readonly SessionSummary[], query: string, workspaceTitleOf: (session: SessionSummary) => string | undefined, limit?: number): SessionSummary[];
/**
 * Most recently updated running session inside one workspace.
 * @param list - sessions list snapshot.
 * @param workspace - target workspace (its session account order is irrelevant;
 * recency picks the row).
 * @returns the session id, or undefined when nothing in the workspace runs.
 */
export declare function latestRunningInWorkspace(list: SessionListState, workspace: WorkspaceView): SessionId | undefined;
/**
 * Running-session count per workspace id (badge on the workspace tab rows).
 * @param running - runningSessions() output.
 * @param workspaces - real workspaces in stable Host order.
 * @returns counts keyed by workspace id; absent key = none running.
 */
export declare function runningCountByWorkspace(running: readonly SessionSummary[], workspaces: readonly WorkspaceView[]): Map<string, number>;
/**
 * The workspace that owns the currently open session.
 * @param workspaces - real workspaces in stable Host order.
 * @param currentSessionId - the selected session (`mainView` retention); may be undefined
 *   (no session open, cleared selection) or an id no listed workspace holds
 *   (e.g. an addressed subagent session).
 * @returns the workspace id, or undefined when there is no active workspace.
 */
export declare function activeWorkspaceId(workspaces: readonly WorkspaceView[], currentSessionId: SessionId | undefined): string | undefined;
/**
 * Workspace search for the quick panel: title prefix → title substring →
 * category label substring → path substring; ties keep host order via a
 * stable title compare inside one rank.
 * @param workspaces - real workspaces in stable Host order.
 * @param query - raw query (trimmed, case-insensitive).
 * @param categoryLabelOf - category label resolver (grouped workspaces only).
 * @param limit - hard render cap.
 * @returns ranked matches; an empty query returns host order.
 */
export declare function filterWorkspaces(workspaces: readonly WorkspaceView[], query: string, categoryLabelOf?: (workspace: WorkspaceView) => string | undefined, limit?: number): WorkspaceView[];
````

## useQuickSwitch

````ts
export declare function useQuickSwitch(): readonly [boolean, import("react").Dispatch<import("react").SetStateAction<boolean>>];
````
