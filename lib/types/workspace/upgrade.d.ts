export declare const BACKUP_SUFFIX = ".before-folder-groups.bak";
/** Preserve the original bytes once, on first write. A missing file is a fresh install. */
export declare function preserveBeforeUpgrade(path: string): Promise<void>;
/** Old v1 tabs are read as v2. Do not replace a future or broken strip with an empty one. */
export declare function prepareTabsWrite(path: string): Promise<void>;
