import { type FolderMember, type WorkspaceFolderEntry } from '../folders/folders.ts';
export declare const GROUP_LIMIT = 17;
export interface ParentChoice {
    path: string;
    profileId?: string | undefined;
    label?: string | undefined;
}
export interface FolderPlan {
    parent: ParentChoice;
    name: string;
    target: string;
    gitUrl?: string;
}
export interface GroupRequest {
    name: string;
    categoryKey?: string | undefined;
    createCategory?: boolean;
    plans: readonly FolderPlan[];
    root: number;
}
export declare function folderPlan(raw: string, parent: ParentChoice): FolderPlan;
export declare function sameTarget(a: FolderPlan, b: FolderPlan): boolean;
export declare function registeredId(plan: FolderPlan): string | undefined;
export declare function provisioned(plan: FolderPlan): boolean;
export declare function prepareGroup(request: GroupRequest, remoteBase: string | null, mkdir: (parent: string, name: string) => Promise<string>, register: (input: {
    path: string;
}) => Promise<{
    workspaceId: string;
}>, fetchImpl?: typeof fetch): Promise<{
    owner: FolderMember;
    sessionRoot: FolderMember;
    entry: WorkspaceFolderEntry;
}>;
/** Host normalization can change property order after a successful write. */
export declare function sameGroup(a: WorkspaceFolderEntry, b: WorkspaceFolderEntry): boolean;
