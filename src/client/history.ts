import type { SessionNode } from './tree.ts'

export const historyKey = 'workspace-groups-remote.historyDays'
export function historyDays(value: string | null): number {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= 36500 ? n : 7
}

export function recentSessions(rows: readonly SessionNode[], current: string | undefined, now: number, days: number) {
  if (rows.length <= 5) return rows
  // Sidebar order may be manual. Pick by activity, then preserve display order.
  const cutoff = now - days * 86400000
  const recent = rows.filter(row => row.updatedAt >= cutoff)
  const visible = new Set(recent)
  if (recent.length < 5) {
    const older = rows.filter(row => row.updatedAt < cutoff).sort((a, b) => b.updatedAt - a.updatedAt)
    for (const row of older.slice(0, 5 - recent.length)) visible.add(row)
  }
  return rows.filter(row => visible.has(row) || !Number.isFinite(row.updatedAt) ||
    row.id === current || row.running || row.runningSubagentCount > 0 || row.pendingInteraction != null)
}
