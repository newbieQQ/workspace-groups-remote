import type { SessionNode } from './tree.ts';
export declare const historyKey = "workspace-groups-remote.historyDays";
export declare function historyDays(value: string | null): number;
export declare function recentSessions(rows: readonly SessionNode[], current: string | undefined, now: number, days: number): readonly SessionNode[];
