/** Most entries one listing returns; a huge directory is reported as truncated. */
export declare const MAX_DIR_ENTRIES = 500;
/** A listing refusal that maps to an HTTP status. */
export declare class DirError extends Error {
    readonly status: number;
    constructor(status: number, message: string);
}
/** One child directory. */
export interface LocalDirEntry {
    name: string;
    type: 'directory';
}
/** What the browser needs to show one folder. */
export interface LocalDirListing {
    /** Absolute, normalized path that was listed. */
    path: string;
    /** Parent directory, or null at a filesystem root. */
    parent: string | null;
    /** Direct child directories, sorted by name. */
    entries: LocalDirEntry[];
    /** True when more than {@link MAX_DIR_ENTRIES} directories exist. */
    truncated: boolean;
}
/**
 * List the child directories of `raw` (an absolute path; empty or absent means
 * the home directory). Symlinks that point at directories are listed too.
 * @param raw - the `path` query parameter, or null when it is absent.
 */
export declare function listLocalDirectories(raw: unknown): Promise<LocalDirListing>;
