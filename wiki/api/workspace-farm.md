# workspace/farm

[调用说明](../../src/workspace/farm/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## folders-farm

````ts
/**
 * Client side of the farm route.
 *
 * A farm is one real directory holding a link per project folder, so a session
 * can read and write all of them at once. The host owns the filesystem work;
 * this module only speaks the two requests, and never assumes success: every
 * failure comes back as an Error with the host's own message.
 */
export declare const FARM_ROUTE = "/workspace-groups/farm";
export interface FarmLink {
    /** Entry name inside the farm directory. */
    readonly name: string;
    /** Absolute real path of the folder it points at. */
    readonly target: string;
}
export interface FarmResult {
    /** Absolute path of the farm directory. */
    readonly path: string;
    readonly links: readonly FarmLink[];
}
/** Build a farm for `folders`; the host refuses to reuse an existing one. */
export declare function buildFarm(name: string, folders: readonly string[], fetchImpl?: typeof fetch): Promise<FarmResult>;
/** Remove a farm; only its links are unlinked, never a real folder. */
export declare function removeFarm(farmPath: string, fetchImpl?: typeof fetch): Promise<void>;
````

## host-farm

````ts
export interface FarmLink {
    /** Entry name inside the farm directory. */
    readonly name: string;
    /** Absolute real path of the folder it points at. */
    readonly target: string;
}
export interface FarmResult {
    /** Absolute path of the farm directory. */
    readonly path: string;
    readonly links: readonly FarmLink[];
}
/** Root that holds every farm: `$DSH_HOME/workspace-groups/farms`. */
export declare function defaultFarmRoot(): string;
/** One directory-safe name for a farm, derived from a workspace title. */
export declare function farmDirectoryName(title: string): string;
/**
 * Build a farm for `folders` under `defaultFarmRoot()`.
 *
 * Refuses to reuse an existing farm directory: a silent merge into a directory
 * that already holds links would hide which entries this call owns.
 */
export declare function buildFarm(input: {
    name: string;
    folders: readonly unknown[];
}): Promise<FarmResult>;
/**
 * Remove a farm this module built. Only entries under `defaultFarmRoot()` are
 * accepted, and only links are unlinked: a real directory aborts the removal.
 */
export declare function removeFarm(farmPath: string): Promise<void>;
````
