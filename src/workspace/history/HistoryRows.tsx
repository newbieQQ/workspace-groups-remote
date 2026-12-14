import { useState, type ReactElement } from 'react'
import type { GroupsBrowserProps } from '../ui/contract.ts'
import type { SessionNode } from '../sidebar/tree.ts'
import { recentSessions } from './history.ts'

export function HistoryRows({ rows, current, now, t, children }: {
  rows: readonly SessionNode[]
  current: string | undefined
  now: number
  t: GroupsBrowserProps['t']
  children: (row: SessionNode) => ReactElement
}) {
  const [expanded, setExpanded] = useState(false)
  const recent = recentSessions(rows, current, now)
  const hidden = rows.length - recent.length
  const label = expanded ? t('history.less') : t('history.more').replace('{n}', String(hidden))
  return <>
    {(expanded ? rows : recent).map(children)}
    {hidden > 0 && (
      <button type="button" className="wgSessionOverflow" aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}>
        {label}
      </button>
    )}
  </>
}
