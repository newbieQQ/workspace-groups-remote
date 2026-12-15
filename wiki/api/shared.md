# shared

[调用说明](../../src/shared/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## context-types

````ts
/**
 * Structural types for the cordis services this plugin consumes. A third-party
 * plugin resolves outside the DSH monorepo's single cordis instance, so the
 * upstream `declare module` augmentations do not reach this Context — the
 * members below mirror the actual runtime shapes this plugin touches:
 * - webServer: @deepseek-ai/dsh-host-webserver (the WebServer)
 * - effect: the DSH-vendored cordis lifecycle helper
 * Drift from upstream is contained to this file.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
/** One named webserver route (mirror of the host-webserver WebRoute). */
export interface GroupsWebRoute {
    kind: 'exact' | 'prefix';
    path: string;
    handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>;
}
/** The webServer service face this plugin uses. */
export interface GroupsWebServer {
    register(route: GroupsWebRoute): () => void;
}
/** Cordis Context augmented with the services this plugin needs. */
export interface GroupsContext extends Context {
    webServer: GroupsWebServer;
}
````

## json

````ts
export type JsonObject = Record<string, unknown>;
export declare function object(value: unknown): JsonObject | undefined;
````

## paths

````ts
/** `C:\…` or `C:/…` — a drive-rooted Windows path. */
export declare const WINDOWS_DRIVE: RegExp;
/** `\\server\share` — a Windows UNC path. */
export declare const WINDOWS_UNC: RegExp;
/** True for both Windows path spellings accepted by the write validator. */
export declare function isWindowsStyle(path: string): boolean;
/**
 * One path with trailing separators removed, spelling preserved (no case
 * folding) — the form to STORE. A drive/UNC/root prefix keeps its separator.
 * @param path - raw path.
 */
export declare function withoutTrailingSeparator(path: string): string;
/**
 * Comparison form of one path: trimmed, separator-normalized and, for Windows
 * spellings, lower-cased (drive letters and file names are case-insensitive
 * there). Trailing separators are dropped except for a drive/UNC/root prefix.
 * @param path - raw path as stored or picked.
 * @returns the canonical comparison form.
 */
export declare function canonicalPath(path: string): string;
/**
 * Path equality: case-insensitive for Windows-style paths, tolerant of
 * trailing separators, exact for POSIX paths.
 * @param a - first path.
 * @param b - second path.
 */
export declare function samePath(a: string, b: string): boolean;
/**
 * True when `path` is `base` itself or lives somewhere below it, with the same
 * separator and case rules as {@link samePath}.
 * @param path - candidate path.
 * @param base - containing directory.
 */
export declare function isUnderBase(path: string, base: string): boolean;
````
