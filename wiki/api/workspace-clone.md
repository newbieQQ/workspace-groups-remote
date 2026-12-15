# workspace/clone

[调用说明](../../src/workspace/clone/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## client

````ts
/**
 * Clone `url` into a new `<parent>/<repo name>` directory and return the path
 * the workspace gets. A local parent goes through the plugin's own host route
 * (`git clone` without a shell); a cloud parent is cloned on the remote through
 * the SSH plugin and registered there, so the clone is a real remote workspace.
 * @param parent - folder the user picked (local directory or cloud mirror root).
 * @param url - Git remote to clone.
 * @param remoteBase - remote mirror base from the folders snapshot.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export declare function cloneWorkspaceRepository(parent: string, url: string, remoteBase: string | null, fetchImpl?: typeof fetch): Promise<{
    path: string;
    remote: boolean;
}>;
````

## host-clone

````ts
/**
 * `git clone` behind the config page's "clone from a Git repository" field.
 *
 * The browser sends the repository URL and the parent folder the user picked;
 * the host derives the target itself (`<dir>/<repo name>`) and runs `git clone`
 * without a shell, so nothing in the request can turn into a command. An
 * existing target is refused instead of written into.
 */
import { spawn } from 'node:child_process';
/** Longest a clone may run before the host kills it (large repositories). */
export declare const CLONE_TIMEOUT_MS: number;
/** A clone refusal that maps to an HTTP status. */
export declare class CloneError extends Error {
    readonly status: number;
    constructor(status: number, message: string);
}
/** Last path segment of a Git remote, without the `.git` suffix. */
export declare function repoNameFromUrl(url: string): string;
/** A validated clone: what to run and where the repository will land. */
export interface CloneTarget {
    url: string;
    dir: string;
    target: string;
}
/**
 * Validate a `{ url, dir }` request body and resolve the directory the clone
 * will create. Rejects with a `CloneError` (400 for bad input, 409 for a target
 * that exists or a parent that is a remote-ssh mirror).
 * @param raw - parsed request body.
 */
export declare function resolveCloneTarget(raw: unknown): Promise<CloneTarget>;
/**
 * Run `git clone -- <url> <target>` inside `dir` and resolve when it succeeds.
 * No shell is involved; the terminal prompt is disabled so a missing credential
 * fails instead of hanging, and the process is killed after `timeoutMs`.
 * @param url - validated Git remote.
 * @param dir - existing parent directory (the clone's working directory).
 * @param target - directory the clone creates; it must not exist yet.
 * @param spawnImpl - spawn implementation (tests inject one).
 * @param timeoutMs - how long the clone may run.
 */
export declare function runGitClone(url: string, dir: string, target: string, spawnImpl?: typeof spawn, timeoutMs?: number): Promise<void>;
````
