import type { SessionNode } from '../sidebar/tree.ts'

const HISTORY_WINDOW_MS = 3 * 86400000

export function recentSessions(rows: readonly SessionNode[], current: string | undefined, now: number) {
  if (rows.length <= 5) return rows
  // Sidebar order may be manual. Pick by activity, then preserve display order.
  const cutoff = now - HISTORY_WINDOW_MS
  const recent = rows.filter(row => row.updatedAt >= cutoff)
  const visible = new Set(recent)
  if (recent.length < 5) {
    const older = rows.filter(row => row.updatedAt < cutoff).sort((a, b) => b.updatedAt - a.updatedAt)
    for (const row of older.slice(0, 5 - recent.length)) visible.add(row)
  }
  return rows.filter(row => visible.has(row) || !Number.isFinite(row.updatedAt) ||
    row.id === current || row.running || row.runningSubagentCount > 0 || row.pendingInteraction != null)
}
