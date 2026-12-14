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
