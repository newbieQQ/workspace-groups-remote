# workspace/state

[调用说明](../../src/workspace/state/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## store-core

````ts
/**
 * Pure expansion-state transforms for the workspace-groups store. Kept free
 * of any runtime import so both the store (which binds them via defineStore)
 * and unit tests (which exercise them directly) share one implementation.
 *
 * Expansion semantics follow the official ui-workspace store: collapse
 * WRITES `false` (never deletes the key). The browser's auto-expand guard
 * uses `Object.hasOwn` — a present `false` means "user deliberately
 * collapsed this" and must NOT be re-expanded; only a fully absent key means
 * "never touched" and may auto-expand. (Earlier versions deleted the key on
 * collapse, which made the current category/workspace impossible to fold.)
 */
/** Workspace-groups browser viewing state persisted across surface remounts and reloads. */
export interface GroupsViewState {
    /** Category folder expansion keyed by category label (absent = never touched). */
    categoryExpansion: Record<string, boolean>;
    /** Workspace folder expansion keyed by workspace id (absent = never touched). */
    workspaceExpansion: Record<string, boolean>;
}
/** Collapse writes `false` (key retained); expand writes `true`. */
export declare function setCategoryExpandedImpl(state: GroupsViewState, key: string, expanded: boolean): void;
/** Collapse writes `false` (key retained); expand writes `true`. */
export declare function setWorkspaceExpandedImpl(state: GroupsViewState, key: string, expanded: boolean): void;
/** Drop expansion keys that no longer exist (renames/deletes/config edits). */
export declare function retainKeysImpl(state: GroupsViewState, categoryKeys: readonly string[], workspaceKeys: readonly string[]): void;
````

## store-hook

````ts
import type { ActionsDecl, StoreInstance } from '@deepseek-ai/dsh-client-store';
/**
 * Build a selector hook bound to one store instance.
 * @param instance - the live store instance (snapshot source).
 * @returns a `SnapshotSelectorHook`-compatible hook over that instance.
 */
export declare function createStoreHook<T, A extends ActionsDecl<T>>(instance: StoreInstance<T, A>): <S>(selector: (state: T) => S, eq?: (a: S, b: S) => boolean) => S;
````

## stores

````ts
/**
 * The workspace-groups viewing store: category / workspace folder expansion,
 * persisted across reloads under an independent key (the official
 * ui-workspace store keeps its own `dsh.workspace.view.v5` — we never touch
 * it). Module level exports the factory only (a module-level handle would pin
 * the store identity across plugin reloads); register() receives the factory
 * and the browser derives its PropsStore share from the return type.
 *
 * The action implementations live in `store-core.ts` (pure, runtime-free) so
 * unit tests exercise the real semantics without a browser module loader;
 * this file only binds them through defineStore.
 */
import { type EngineStoreHandle } from '@deepseek-ai/dsh-client-store';
import { retainKeysImpl, setCategoryExpandedImpl, setWorkspaceExpandedImpl, type GroupsViewState } from './store-core.ts';
/** Annotation twin of the actions literal below (structural type, satisfies `ActionsDecl`). */
type GroupsViewActions = {
    setCategoryExpanded: typeof setCategoryExpandedImpl;
    setWorkspaceExpanded: typeof setWorkspaceExpandedImpl;
    retainKeys: typeof retainKeysImpl;
};
/**
 * Create the workspace-groups viewing store handle.
 * @returns the store handle (spec + type + identity + factory in one).
 */
export declare function createGroupsViewStore(): EngineStoreHandle<GroupsViewState, GroupsViewActions>;
export type { GroupsViewState } from './store-core.ts';
````
