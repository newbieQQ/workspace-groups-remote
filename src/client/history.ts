import type { SessionNode } from './tree.ts'

export const historyKey = 'workspace-groups-remote.historyDays'
export function historyDays(value: string | null): number {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= 36500 ? n : 7
}

export function recentSessions(rows: readonly SessionNode[], current: string | undefined, now: number, days: number) {
  const cutoff = now - days * 86400000
  return rows.filter(row => row.updatedAt >= cutoff || !Number.isFinite(row.updatedAt) ||
    row.id === current || row.running || row.runningSubagentCount > 0 || row.pendingInteraction != null)
}
