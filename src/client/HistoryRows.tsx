import { createContext, useContext, useState, type ReactElement } from 'react'
import type { GroupsBrowserProps } from './contract.ts'
import type { SessionNode } from './tree.ts'
import { recentSessions } from './history.ts'

export const HistoryDays = createContext(7)

export function HistoryRows({ rows, current, now, t, children }: {
  rows: readonly SessionNode[]
  current: string | undefined
  now: number
  t: GroupsBrowserProps['t']
  children: (row: SessionNode) => ReactElement
}) {
  const days = useContext(HistoryDays)
  const [expandedDays, setExpandedDays] = useState<number | null>(null)
  const recent = recentSessions(rows, current, now, days)
  const hidden = rows.length - recent.length
  const expanded = expandedDays === days
  const label = t(expanded ? 'history.less' : 'history.more')
  return <>
    {(expanded ? rows : recent).map(children)}
    {hidden > 0 && (
      <button type="button" className="wgHistoryToggle" aria-expanded={expanded}
        title={`${label}（${hidden}）`}
        onClick={() => setExpandedDays(expanded ? null : days)}>
        {label}
      </button>
    )}
  </>
}
