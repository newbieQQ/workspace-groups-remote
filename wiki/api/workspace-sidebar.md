# workspace/sidebar

[调用说明](../../src/workspace/sidebar/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## FlowerBranch

````ts
/**
 * Attribute the tree puts on every row the branch should connect. */
export declare const BRANCH_ROW_ATTRIBUTE = "data-wg-branch-row";
/**
 * Attribute marking the row the stem should grow to.
 *
 * Only the DEEPEST row gets this (the session). Its ancestors — the project and
 * the category that contain it — deliberately do NOT, because a session belongs
 * to both and marking all three would make "which row is active?" ambiguous.
 * When several rows do carry it, the deepest (last in document order) wins.
 */
export declare const BRANCH_ACTIVE_ATTRIBUTE = "data-wg-branch-active";
/** Row kind marker: a group boundary kinks the stem. */
export declare const BRANCH_GROUP_ATTRIBUTE = "data-wg-branch-group";
/**
 * The bloom at the branch's endpoint.
 *
 * Anchoring is done entirely by these transforms, in this order:
 *
 *   1. `translate(cx cy)` — put the origin on the stem's tip (the endpoint of
 *      the grown stroke).
 *   2. `scale(FLOWER_SCALE)` — shrink the 1024-unit artwork about that origin.
 *   3. `translate(-512 -512)` — bring the glyph's own centre (512, 512) onto the
 *      origin, so the flower is centred on the tip.
 *
 * The spin is applied by `wgFlowerArt` in CSS as a `rotate()` composed AFTER
 * that recentring (`translate(-512 -512) rotate(...)`), so the bloom turns about
 * its own centre and the recentring never drifts as it rotates.
 *
 * Note what is deliberately NOT used here: a percentage `translate(-50%, -50%)`
 * or `transform-box: fill-box` + percentage `transform-origin`. Measured on the
 * live page, the percentage form resolved against the SVG VIEWPORT rather than
 * the path's box, translating by (-24, -409.5) instead of (-373, -409.6) and
 * parking the bloom well right of the stem. Explicit user units remove the
 * question: 512 is the measured centre, not an inferred one.
 *
 * The flower rests while the session is idle and turns while it works: one
 * animation, paused rather than removed, so a state flip resumes the turn
 * instead of snapping the petals back to 0deg.
 *
 * @param props - endpoint coordinates and whether the session is working.
 * @returns the bloom group.
 */
/** In-flow session marker: its position follows the row, including disclosure animations. */
export declare function SessionFlower({ spinning }: {
    spinning: boolean;
}): import("react").JSX.Element;
/**
 * Render the branch for the rows currently inside `scope`.
 * @param props - the element to measure, and whether the open session is working.
 * @returns the SVG overlay, or null until at least one row is measured.
 */
export declare function FlowerBranch({ scope, spinning }: {
    scope: HTMLElement | null;
    spinning: boolean;
}): import("react").JSX.Element | null;
````

## GroupsBrowser

````ts
import type { GroupsBrowserProps } from '../ui/contract.ts';
/** Row reference used by drop targets: which kind of row, which key. */
export type DropRowRef = {
    kind: 'category' | 'workspace' | 'topLevel';
    key: string;
};
/**
 * Which level's rows fold while a drag is in progress: dragging a project
 * folds every project row (grouped AND top-level), dragging a group folds
 * every group row. The other level keeps its expansion untouched.
 */
export type DragLevel = 'workspace' | 'category' | null;
/**
 * Current drop indicator. A `line` renders a 2px insertion line above/below a
 * row (project reorder inside a group, or group reorder); an `into` renders
 * the whole-row highlight used when dropping a project into a group. Drop
 * handlers re-derive before/after from the drop event itself, so the
 * indicator is purely visual and can never go stale.
 */
export type DragIndicator = {
    mode: 'line';
    row: DropRowRef;
    before: boolean;
} | {
    mode: 'into';
    categoryKey: string;
} | null;
/**
 * Render the browsing region.
 * @param props - composed slot props (shell owner share + store + injected actions).
 * @returns the region element tree.
 */
export declare function GroupsBrowser({ wide, expandSidebar, useSessions, useWorkspaces, useSessionStatus, useStore, actions, startSession, createSessionIn, open, renameSession, forkSession, renameWorkspace, deleteWorkspace, insertWorkspaceBefore, archiveSession, insertSessionBefore, createWorkspace, pickDirectory, getDirectoryFlow, createDirectory, searchSessions, searchResultLimit, openTab, useTabs, tabActions, t, }: GroupsBrowserProps): import("react").JSX.Element;
````

## branch

````ts
/**
 * The "flower branch" geometry for the sidebar tree.
 *
 * Reproduces the RewampUI *Flower Sidebar* mechanism: a single curly branch runs
 * down the left of the nav list, drawn as SVG so it can be *grown* — a faded
 * dashed ghost shows the whole route, and a solid stroke is drawn only as far as
 * the row you are on. Each row gets a dot sitting exactly on the curve, and the
 * active row's dot blooms.
 *
 * How it maps onto OUR tree (three levels: 分组 folder → 项目 folder → 会话 row):
 *
 *   - The branch is **one continuous path** through every visible row, not one
 *     rail per folder. That is what makes it read as a plant rather than as the
 *     per-folder rail it replaces.
 *   - The stem runs at `STEM_X`; at each **group boundary** it kinks outward to
 *     `BULGE_X` and back — a half-pitch out plus a half-pitch back, which is
 *     exactly the reference's 32px rhythm.
 *   - Rows that are not group boundaries sit on a straight run, one row pitch
 *     apart, each carrying a dot at its own y.
 *
 * Runtime-free on purpose (same discipline as `tabs.ts` / `store-core.ts`): the
 * component measures the DOM and hands plain numbers here, so the geometry is
 * unit-testable without a browser.
 */
/** Horizontal position of the stem's straight runs. */
/**
 * Default x for a row's anchor, in SVG coordinates.
 *
 * A fallback only: rows carry their OWN measured `x`, because the tree indents
 * with per-row padding rather than one shared origin. A folder's chevron and a
 * session's text sit at different x, and no single constant lands on both.
 */
export declare const STEM_X = 30;
/** Default vertical pitch between two rows. */
export declare const ROW_PITCH = 32;
/**
 * One row the branch must pass through.
 *
 * Both coordinates are MEASURED, not derived:
 * - `y` because the tree mixes row heights and inter-row gaps (deriving one
 *   pitch from a single gap drifted the dots up to 15px off their rows);
 * - `x` because the tree indents per row via padding, so a folder's chevron and
 *   a session's text are at different x.
 */
export interface BranchRow {
    /** Stable key, used to match a row to its dot. */
    readonly key: string;
    /** Row centre y, in the SVG's coordinate space. */
    readonly y: number;
    /**
     * Row anchor x, in the SVG's coordinate space.
     *
     * A folder row's anchor is its CHEVRON centre — the triangle the user already
     * reads as "this row opens" — so the stem visually hangs off the marker rather
     * than floating beside it. A session row's anchor is the indent its text sits
     * on.
     */
    readonly x: number;
    /**
     * Row kind. A `'group'` row starts a new group and makes the stem kink;
     * an `'item'` row runs straight (or curves back in right after a group).
     */
    readonly kind: 'group' | 'item';
    /** Whether this is the row the user is currently on (the bloomed dot). */
    readonly active: boolean;
}
/** A dot on the branch: one per row, positioned on the curve. */
export interface BranchDot {
    /** The row this dot belongs to. */
    readonly key: string;
    readonly cx: number;
    readonly cy: number;
    readonly active: boolean;
}
/**
 * The bloom that flowers at the branch's endpoint.
 *
 * The endpoint is where the GROWN stroke stops — the row the user is on — not
 * the last visible row: the stem is drawn to the active row, so that is where
 * the plant has visibly reached, whether the tree is folded above it or not.
 *
 * This is deliberately the ONE row an active marker names, so the flower can
 * never disagree with the stem about where the branch ends.
 */
export interface BranchFlower {
    /** Row whose endpoint carries the bloom (the active row's key). */
    readonly key: string;
    /** Endpoint x: the last dot's centre, i.e. exactly where the grown path stops. */
    readonly cx: number;
    /** Endpoint y, on the measured row centre. */
    readonly cy: number;
}
/** The branch: one path for the ghost, its total length, and the dots. */
export interface Branch {
    /** Full route, drawn as the faded dashed ghost. */
    readonly ghostPath: string;
    /** Path up to and including the active row (the "grown" part). */
    readonly grownPath: string;
    /** Drawn length of the full route. */
    readonly ghostLength: number;
    /** Drawn length of the grown part. */
    readonly grownLength: number;
    /** Dots, in row order. */
    readonly dots: readonly BranchDot[];
    /**
     * Bloom at the grown path's endpoint, or NULL when no row carries the active
     * marker.
     *
     * Deliberately stricter than `grownPath`: the stem has to be *some* path even
     * when nothing is active (it collapses to the bare origin, drawing nothing),
     * but a bloom with no active row has nothing to be the flower OF. Falling back
     * to the first dot — the earlier rule — put the blossom on a folder row at the
     * top of the tree as soon as the open session's folder was collapsed, because
     * folding removes the only row carrying the marker. No active row means no
     * flower.
     */
    readonly flower: BranchFlower | null;
    /** Total vertical extent, so the SVG box can be sized. */
    readonly height: number;
}
/**
 * How far short of the flower's centre the stem stops, in SVG user units.
 *
 * The bloom is drawn ON the endpoint, so a stem that runs all the way to the
 * centre is visible through the petal notches and reads as a line crossing the
 * flower. Stopping the stroke at (a little over) the bloom's radius keeps the
 * stem ending cleanly at the flower's edge, where it reads as a stalk holding
 * the bloom.
 *
 * 7 units ≈ the 6.2-unit flower radius plus a hair, so the stroke's round cap
 * tucks just under the outer petals without a visible gap.
 */
export declare const STEM_END_CLEARANCE = 7;
/**
 * Build the branch for a list of rows.
 *
 * @param rows - visible rows in render order, each carrying its MEASURED centre.
 * @returns the branch geometry; empty strings when there are no rows.
 */
export declare function buildBranch(rows: readonly BranchRow[]): Branch;
````

## groups-client

````ts
/**
 * @dsh-xhl/workspace-groups client half. ONE registration, plus a DOM-seated
 * view that hangs off it:
 *
 * The three-level grouped workspace browser into `sidebar.workspaces`,
 * shadowing the official ui-workspace browser.
 *
 *    Shadowing mechanics (SlotCore semantics):
 *    - `sidebar.workspaces` is a `single`/`root` slot. The official browser
 *      registers at priority 0; this entry registers at priority -1, and the
 *      single-cell shadow rule makes the LOWEST priority the winner — the
 *      sidebar renders this browser instead of the official one.
 *    - This entry deliberately declares NO child slots: the official entry
 *      already declared `sidebar.workspaces.directoryFlow` (a second declaration
 *      of an occupied child key throws). Add Workspace is therefore self-
 *      contained — the shared navigation service + `workspaces.create()`, no
 *      hole.
 *
 * The session tab strip is NOT a second registration. It renders into a DOM
 * seat at the head of the conversation column (`pI_x6G_centerCol`) because that
 * column declares no child slot — its only child is the `main` slot's occupant
 * — so there is nowhere to register. See `tab-seat.ts` for the injection and
 * `SessionTabs.tsx` for the portal.
 *
 *    Two consequences of that choice, both deliberate:
 *    - The strip is a CHILD of this entry's component, so it inherits this
 *      fiber's frame; it needs no injected seam, no cross-entry callback set,
 *      and the rename dialog stays owned by one place.
 *    - The tab store is seated by exactly ONE entry. Registering one handle
 *      under a second, differently-scoped slot throws inside the registry
 *      ("one handle, one scope") and would abort this whole `apply()` — which
 *      is precisely why the strip does not occupy a slot.
 *
 * 0.1.6 适配：导航（选中会话 / New Session / fork / archive / 目录选择）从
 * `ctx.sessions` 抽到 ui-workspace 提供的 `ctx.uiWorkspace` 服务
 * （`ISessions` 现在只有目录 / retain / search 能力，选中由 `mainView` 保留位
 * 表达）。本插件不再自建 connectWorkspace/recentWorkspace 语义，全部委托给该
 * 服务，只保留改名、删除、排序、搜索等数据动作。
 */
import type { Context } from '@deepseek-ai/cordis';
import type { SnapshotSelectorHook } from '@deepseek-ai/dsh-client-ui-slots';
import type { WorkspaceSnapshot } from '@deepseek-ai/dsh-api-workspace-controller/client';
import { type WorkspaceGroupsKey } from '../ui/locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The workspace-groups browsing region copy. */
        workspaceGroups: WorkspaceGroupsKey;
    }
    interface GlobalStandardProps {
        /** Selector hook over the pure Workspace Controller snapshot. */
        useWorkspaces: SnapshotSelectorHook<WorkspaceSnapshot>;
    }
}
/**
 * Required services (cordis fiber inject; 0.1.6 service roster). `uiWorkspace`
 * is the shipped navigation face this entry delegates selection to.
 */
export declare const inject: string[];
/**
 * Register the grouped browser once the sidebar slot declaration is on the
 * ledger. Inject factory returns plain callbacks; data reads use the
 * framework's global hooks.
 * @param ctx - client root context.
 */
export declare function apply(ctx: Context): void;
````

## rows

````ts
/**
 * Row components for the workspace-groups tree. Kept dependency-light: they
 * consume only React, primitives (StateDot/Menu/icons), and the shared CSS
 * string. Each row owns its hover actions menu; dialogs live in the browser
 * root so they survive row unmounts during collapse.
 *
 * Drag & drop: workspace rows are draggable sources; category rows (and
 * workspace rows, standing for their containing category) are drop targets.
 * The payload is a custom dataTransfer type so only in-plugin drags land.
 */
import { type DragEvent, type ReactNode } from 'react';
import { type StateDotState } from '@deepseek-ai/dsh-client-ui-primitives';
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots';
import type { CategoryNode, FolderNode, SessionNode, WorkspaceGroupNode } from './tree.ts';
type T = TranslateNS<'workspaceGroups'>;
/** dataTransfer type carrying the dragged workspace id (in-plugin drags only). */
export declare const DND_WORKSPACE_TYPE = "application/x-dsh-workspace-groups";
/** dataTransfer type carrying the dragged category key (group reorder). */
export declare const DND_CATEGORY_TYPE = "application/x-dsh-workspace-groups-category";
/** Whether a drag carries any of the plugin's payloads (drop targets accept both). */
export declare function hasPluginDragType(types: DOMStringList | readonly string[]): boolean;
/** Primary status dot state for a session row. */
export declare function sessionDotState(node: Pick<SessionNode, 'pendingInteraction' | 'running' | 'runningSubagentCount' | 'completed'>): StateDotState;
/** Compact relative time ("now"/"5min"/"3h"/"2d"/"4mo"/"1y"). */
export declare function relativeTimeLabel(updatedAt: number, now: number): string;
/** Drop-target props shared by category and workspace rows (all optional). */
export interface RowDropProps {
    /** Row is under the dragged workspace — show the drop highlight. */
    dropActive?: boolean;
    /** Insertion indicator: a line above (before) or below (after) this row. */
    insertLine?: 'before' | 'after';
    /** Accept a drag over this row (must preventDefault to allow the drop). */
    onRowDragOver?: (event: DragEvent) => void;
    /** Clear the highlight when the pointer leaves the row. */
    onRowDragLeave?: (event: DragEvent) => void;
    /** Drop a workspace onto this row. */
    onRowDrop?: (event: DragEvent) => void;
}
/**
 * Render one stored icon value (preset artwork or a short glyph). Shared by the
 * category row's icon slot and the appearance picker grid, so both show exactly
 * the same artwork. `fallback` renders when the value is empty or unknown.
 */
export declare function CategoryGlyph({ icon, fallback }: {
    icon: string | undefined;
    fallback?: ReactNode;
}): React.JSX.Element;
/**
 * One category folder row: toggle, rename/delete menu (every group — rule
 * groups via overlay renames/hides), draggable source for group reorder and
 * drop target for both workspace moves and group reorders.
 */
export declare function CategoryRow({ node, t, onToggle, onAddWorkspace, addingWorkspace, onRename, onDelete, onTogglePin, onEditAppearance, dropActive, insertLine, onRowDragOver, onRowDragLeave, onRowDrop, onDragStartCategory }: {
    node: CategoryNode;
    t: T;
    onToggle: () => void;
    /** Create and assign a workspace directly to this category. */
    onAddWorkspace?: () => void;
    addingWorkspace?: boolean;
    /** Rename/delete actions; the hover menu renders only when both provided. */
    onRename?: () => void;
    onDelete?: () => void;
    /** Pin/unpin this group (menu row). */
    onTogglePin?: () => void;
    /** Open the appearance dialog (menu row). */
    onEditAppearance?: () => void;
    /** Group reorder source; the row becomes draggable only when provided. */
    onDragStartCategory?: (event: DragEvent) => void;
} & RowDropProps): import("react").JSX.Element;
/** One workspace folder row inside a category: draggable source + drop target. */
export declare function WorkspaceRow({ node, t, onToggle, onNewSession, onRename, onDelete, canMoveOut, onMoveOut, onManageFolders, onOpenInFolder, flat, dropActive, insertLine, onRowDragOver, onRowDragLeave, onRowDrop, onDragStartExtra }: {
    node: WorkspaceGroupNode;
    t: T;
    onToggle: () => void;
    onNewSession: () => void;
    onRename: () => void;
    onDelete: () => void;
    /** Project currently sits inside a group — offer "move out of group". */
    canMoveOut?: boolean;
    onMoveOut?: () => void;
    /** Open the folder-management dialog (extra folders + root). */
    onManageFolders?: () => void;
    /**
     * Open the project directory in the host's file manager. Omitted when the
     * host resolved no folder application (no capability, or a remote launch),
     * which keeps the entry out of the menu entirely.
     */
    onOpenInFolder?: () => void;
    /** Render as a top-level row (no folder indentation). */
    flat?: boolean;
    /** Extra dragstart hook (e.g. collapse all expanded projects while dragging). */
    onDragStartExtra?: () => void;
} & RowDropProps): import("react").JSX.Element;
/**
 * One folder row under a project: the base directory (folder #0) plus every
 * extra folder of that workspace. Sits at the session indent level so the
 * 42/58/74 ladder is preserved, and its own session rows indent one step
 * deeper (see `.wgSessionNested`).
 *
 * Deliberately NOT a drag source or drop target: folders are a fixed,
 * host-ordered list; reordering them would need a write path this feature does
 * not have.
 */
export declare function FolderRow({ node, t, onToggle, onNewSession, onSetRoot, onRemove, onOpenInFolder, creating }: {
    node: FolderNode;
    t: T;
    onToggle: () => void;
    onNewSession: () => void;
    onSetRoot: () => void;
    onRemove: () => void;
    /** Absent when the host resolved no folder application. */
    onOpenInFolder?: () => void;
    /** A session is being created here: the hover ＋ stays disabled. */
    creating?: boolean;
}): import("react").JSX.Element;
/**
 * Children container for one folder's rows.
 *
 * Keeps the tree's `role="group"` semantics and gives the rows a single
 * positioned ancestor. It used to draw a per-folder guide rail; that is now the
 * flower branch's job (one continuous stem for the whole tree, see
 * `FlowerBranch.tsx`), so this is structure only.
 */
export declare function TreeChildren({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
/**
 * Animated disclosure body shared by the category and project levels.
 *
 * Collapsed state renders nothing at all (same DOM as the old
 * `{expanded && …}`), so hidden subtrees cost no layout. Expanding plays a
 * 0fr→1fr grid animation; collapsing keeps the rows mounted for one closing
 * animation and unmounts on its `animationend`. `prefers-reduced-motion`
 * unmounts synchronously instead — waiting for an `animationend` that CSS
 * disabled would leave the group stuck half-closed.
 *
 * The flower-branch overlay cannot follow a moving row box, so the animation
 * phase exposes `data-wg-animating` (styles.css fades the vine while it is
 * present).
 */
export declare function RowGroup({ expanded, className, animate, children }: {
    expanded: boolean;
    className?: string;
    /** Disable the animation for huge subtrees or during drag folding. */
    animate?: boolean;
    children: ReactNode;
}): React.JSX.Element | null;
/** One session leaf row. */
export declare function SessionRow({ node, currentId, now, t, onOpen, onRename, onFork, onArchive, nested }: {
    node: SessionNode;
    currentId: string | undefined;
    now: number;
    t: T;
    onOpen: (id: SessionNode['id']) => void;
    onRename: (id: SessionNode['id'], currentTitle: string) => void;
    onFork: (id: SessionNode['id']) => void;
    onArchive: (id: SessionNode['id']) => void;
    /** Rendered under a folder row: one indent step deeper than a plain session. */
    nested?: boolean;
}): import("react").JSX.Element;
export type { T };
````

## subagent-lineage

````ts
/**
 * Plugin-owned projection of descendant counts from Session summaries.
 *
 * 0.1.2 移除了 `@deepseek-ai/dsh-client-runtime/client`（平台模块表不再提供
 * `indexSubagentDescendants`），官方 ui-workspace 改为各自持有本地副本
 * （packages/client/ui-workspace/src/workspace/sidebar/subagent-lineage.ts，MIT）。这里
 * 保持同一实现，使运行中的子代理会话数在树行上继续可见。
 */
import type { SessionId, SessionOrigin } from '@deepseek-ai/dsh-session/types';
interface LineageEntry {
    readonly id: SessionId;
    readonly parentId?: SessionId;
    readonly origin?: SessionOrigin;
    readonly running: boolean;
}
/** Descendant counts for one possible parent Session. */
export interface SubagentDescendantSummary {
    readonly count: number;
    readonly runningCount: number;
}
/**
 * Index uninterrupted subagent descendants under each ancestor.
 * @param summaries - Session summaries keyed by id.
 * @returns descendant totals keyed by possible parent id.
 */
export declare function indexSubagentDescendants(summaries: Readonly<Record<SessionId, LineageEntry>>): ReadonlyMap<SessionId, SubagentDescendantSummary>;
export {};
````

## tree

````ts
/**
 * Derives the three-level workspace-groups tree: 分类文件夹 → 项目文件夹 →
 * 会话行. Pure derivation — all inputs are snapshots; the renderer never
 * scans. Session visibility rules mirror the official ui-workspace tree
 * (blank rows only when current, archived excluded, subagent rows excluded).
 */
import type { SessionListState, SessionSearchResultItem } from '@deepseek-ai/dsh-api-session-controller/client';
import type { WorkspaceId, WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client';
import type { SessionStatusSnapshot } from '@deepseek-ai/dsh-client-ui-session-status/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import { type FoldersDocument } from '../folders/folders.ts';
import { type CategoryAppearance, type GroupsConfig, type ManualGroups } from '../groups/types.ts';
/** Pending interaction kinds with dedicated Workspace-row presentation. */
export type SessionPendingInteractionStatus = 'approval' | 'plan-review' | 'question';
/** Current unified UI status by Session (ui-session snapshot). */
type SessionStatuses = SessionStatusSnapshot;
/**
 * The Session the Conversation is currently showing.
 *
 * 0.1.6 removed `SessionListState.current`: selection is expressed as the
 * Session retained through the `mainView` reference source (the ui-workspace
 * navigation holds exactly one). Same read the official browser performs.
 * @param list - sessions list snapshot.
 * @returns the visible ancestor for a nested view, or the retained session itself.
 */
export declare function currentSessionId(list: SessionListState): SessionId | undefined;
/** One top-level session row inside a workspace folder. */
export interface SessionNode {
    id: SessionId;
    /** Stored display title; blank rows show the localized New Session label. */
    title: string;
    /** The provisional blank session (renderer shows the localized New Session title). */
    blank: boolean;
    pendingInteraction?: SessionPendingInteractionStatus;
    running: boolean;
    /** Running descendants connected through uninterrupted subagent-origin lineage. */
    runningSubagentCount: number;
    /** Finished running while not selected and not yet opened (the green "done" reminder dot). */
    completed: boolean;
    updatedAt: number;
    /** Search-hit marker (rendered with a highlighted tint in search mode). */
    matched?: boolean;
    /** Content-match snippet from the Host search (search mode only). */
    snippet?: string;
}
/** One folder row inside a workspace folder (base or extra). */
export interface FolderNode {
    /** Absolute folder path. */
    path: string;
    /** Display label: last path segment, or the whole path for drive roots. */
    label: string;
    /** The workspace's default target for new sessions (★). */
    isRoot: boolean;
    expanded: boolean;
    /** The workspace's own canonical directory (folder #0); cannot be removed. */
    isBase: boolean;
    /** Visible sessions whose recorded cwd lives inside this folder. */
    sessions: readonly SessionNode[];
}
/** One workspace folder row inside a category folder. */
export interface WorkspaceGroupNode {
    workspaceId: WorkspaceId;
    /** Canonical host directory path. */
    path: string;
    /** Display title. */
    label: string;
    /** Workspace creation time (epoch ms). */
    createdAt: number;
    /** Total visible sessions in the folder (every folder included). */
    sessionCount: number;
    expanded: boolean;
    /** The folder contains the selected session (active folder tint). */
    containsCurrent: boolean;
    /** Base-owned visible session rows (empty while the folder is folded). */
    sessions: readonly SessionNode[];
    /**
     * Folder rows, present only when the workspace carries at least one extra
     * folder: root first, then stored order, base included. Absent means "this
     * workspace has exactly one directory", the plain pre-folders node shape.
     */
    folders?: readonly FolderNode[];
}
/** One category folder at the top of the tree. */
export interface CategoryNode {
    /** Stable category key: the configured label, or the uncategorized bucket. */
    key: string;
    /** Display label. */
    label: string;
    expanded: boolean;
    /** The category contains the selected session (active folder tint). */
    containsCurrent: boolean;
    /** Workspace folders in host order. */
    workspaces: readonly WorkspaceGroupNode[];
    /** Presentation (color / icon / pin) for this category, when configured. */
    appearance?: CategoryAppearance;
}
/** Viewing state consumed by the derivation. */
export interface GroupsTreeView {
    expandedCategories: readonly string[];
    expandedWorkspaces: readonly string[];
    /**
     * Collapsed folder rows, keyed by `folderKey(workspaceId, path)`. Folders are
     * expanded by default: adding a folder must never hide the sessions that used
     * to show flat under the project.
     */
    collapsedFolders?: readonly string[];
}
/** Key of the uncategorized bucket (matches the config fallback label). */
export declare const UNCATEGORIZED_KEY = "\u672A\u5206\u7C7B";
/** Whether this category key names the "not yet classified" bucket. */
export declare function isDockedCategoryKey(key: string): boolean;
/** Directory display label: basename of the path (both separators accepted). */
export declare function workspaceLabel(cwd: string | undefined): string;
/** A workspace-backed ("member") folder resolved against the workspace list. */
export interface MemberWorkspaces {
    /** Member workspace id → owning workspace id (the rows to hide). */
    absorbed: ReadonlyMap<string, string>;
    /** Owning workspace id → member workspaces in stored folder order. */
    byOwner: ReadonlyMap<string, readonly WorkspaceView[]>;
}
/**
 * Resolve the workspace-backed folders of every project.
 *
 * A member folder is a real DSH workspace whose OWN row must disappear: its
 * sessions are rendered under its owner's folder row instead, so one project can
 * carry local and cloud (SSH-mirrored) folders at once. Members the Host no
 * longer knows are dropped from the index — the folder row survives (its path is
 * still stored) but shows no sessions.
 * @param workspaces - real workspaces in Host order.
 * @param folders - per-workspace extra folders + members + root.
 */
export declare function memberWorkspaces(workspaces: readonly WorkspaceView[], folders?: FoldersDocument): MemberWorkspaces;
/**
 * Display label of one folder: the last path segment. A drive root (`C:\`) or
 * the POSIX root has no segment, so the whole path is the honest label.
 * @param path - absolute folder path.
 */ export declare function folderLabel(path: string): string;
/** Stable identity of one folder row (same path may live under two workspaces). */
export declare function folderKey(workspaceId: WorkspaceId, path: string): string;
/**
 * Derive the three-level tree.
 * @param list - sessions list snapshot (`current` feeds containsCurrent).
 * @param workspaces - real workspaces in stable Host order.
 * @param archivedSessionIds - registry-global archive set.
 * @param config - sidecar grouping config (rule categories).
 * @param view - local expansion arrays.
 * @param manual - runtime overlay (manual groups + overrides). A workspace's
 * manual override wins over rule classification; removing it reverts to rules.
 * @param statuses - unified UI status by Session (drives the running / warning
 * / unread-completion row indicators); defaults to none (tests).
 * @param folders - per-workspace extra folders + root. A workspace with extras
 * gains folder rows and its extra-folder sessions move under them; a workspace
 * without extras keeps exactly the pre-folders node shape.
 * @returns category sections in render order (rule categories first, then
 * manual-only ones, uncategorized last). Manual groups render even while
 * empty; empty rule buckets stay hidden.
 */
export declare function deriveGroups(list: SessionListState, workspaces: readonly WorkspaceView[], archivedSessionIds: readonly SessionId[], config: GroupsConfig, view: GroupsTreeView, manual: ManualGroups, statuses?: SessionStatuses, folders?: FoldersDocument): CategoryNode[];
/**
 * Top-level (ungrouped) workspace rows: workspaces resolving to no category
 * (no manual override and no matching rule, or a forced `null` override).
 * Rendered after the group folders as plain project rows (not inside any
 * folder), in manual top-level order (`workspaceOrder[TOP_LEVEL_ORDER_KEY]`),
 * falling back to host registration order.
 */
export declare function deriveTopLevel(list: SessionListState, workspaces: readonly WorkspaceView[], archivedSessionIds: readonly SessionId[], config: GroupsConfig, view: GroupsTreeView, manual: ManualGroups, statuses?: SessionStatuses, folders?: FoldersDocument): WorkspaceGroupNode[];
/**
 * The Host's default workspace as a standalone node for the pinned bottom bar.
 *
 * The default workspace is not part of the grouping tree (it is excluded from
 * `deriveGroups`, `deriveTopLevel` and the search results), yet it keeps the
 * full workspace-row behaviour: expansion, session count, its sessions and its
 * extra folders. This derives exactly that node, reusing the same visibility,
 * folder partitioning and current-session marking as the tree.
 *
 * @param list - sessions list snapshot.
 * @param workspaces - real workspaces in stable Host order.
 * @param archivedSessionIds - registry-global archive set.
 * @param view - local expansion arrays.
 * @param statuses - unified UI status by Session.
 * @param folders - per-workspace extra folders + root.
 * @returns the default workspace node, or undefined when the Host has none.
 */
export declare function deriveDefaultWorkspace(list: SessionListState, workspaces: readonly WorkspaceView[], archivedSessionIds: readonly SessionId[], view: GroupsTreeView, statuses?: SessionStatuses, folders?: FoldersDocument): WorkspaceGroupNode | undefined;
/** Bounded set of matched sessions plus content snippets (feeds the search tree). */
export interface SearchMatchSet {
    /** Session ids that matched (local metadata hits + Host content hits). */
    matchedIds: ReadonlySet<SessionId>;
    /** Content-match snippets keyed by session id (Host search only). */
    snippetsBySession: ReadonlyMap<SessionId, string>;
    hasMore: boolean;
}
/**
 * Compute the matched-session set: immediate title/Workspace substring matches
 * from the local list, merged with ranked Host content matches. The consumer
 * (SearchBody) derives the pruned three-level tree from these ids.
 */
export declare function deriveSearchMatches(list: SessionListState, workspaces: readonly WorkspaceView[], config: GroupsConfig, query: string, archivedSessionIds: readonly SessionId[], content: {
    items: readonly SessionSearchResultItem[];
    hasMore: boolean;
}, limit: number, folders?: FoldersDocument): SearchMatchSet;
/** Search tree: group folders plus top-level (ungrouped) matched workspaces. */
export interface SearchTree {
    /** Group folders containing matched sessions, in display order. */
    categories: CategoryNode[];
    /** Top-level (ungrouped) workspaces holding matched sessions. */
    topLevel: WorkspaceGroupNode[];
    /**
     * The Host default workspace's matched branch, when it has a hit. It is
     * rendered in the pinned bottom bar instead of the results list, so a hit
     * never makes the default workspace appear twice.
     */
    defaultWorkspace?: WorkspaceGroupNode;
}
/**
 * Build a three-level search tree containing ONLY the branches that hold a
 * matched session: 分类文件夹 → 项目文件夹 → 命中会话行. Every matched
 * session carries `matched: true` so rows render with the search-hit tint.
 * Classification uses the same precedence as the idle tree (manual override →
 * rules), so search shows the same grouping the user sees. Matched top-level
 * workspaces are returned separately (rendered as plain rows).
 *
 * @param list - sessions list snapshot.
 * @param workspaces - real workspaces in stable Host order.
 * @param config - sidecar grouping config.
 * @param matchedIds - set of session ids that matched the query.
 * @param archivedSessionIds - registry-global archive set.
 * @param manual - runtime overlay (manual groups + overrides).
 * @param snippetsBySession - optional content-match snippets keyed by session id.
 * @param statuses - unified UI status by Session (drives the running / warning
 * / unread-completion row indicators); defaults to none (tests).
 * @param folders - per-workspace extra folders + root, so a hit inside an extra
 * folder surfaces under that folder instead of flat under the project.
 * @returns group folders in render order plus top-level matched workspaces,
 * pruned to matched branches only.
 */
export declare function deriveSearchGroups(list: SessionListState, workspaces: readonly WorkspaceView[], config: GroupsConfig, matchedIds: ReadonlySet<SessionId>, archivedSessionIds: readonly SessionId[], manual: ManualGroups, snippetsBySession?: ReadonlyMap<SessionId, string>, statuses?: SessionStatuses, folders?: FoldersDocument): SearchTree;
export {};
````
