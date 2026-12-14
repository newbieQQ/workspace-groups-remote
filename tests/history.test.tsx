// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { HistoryRows, HistoryDays } from '../src/client/HistoryRows.tsx'
import { historyDays, recentSessions } from '../src/client/history.ts'
import type { SessionNode } from '../src/client/tree.ts'
import { zh } from '../src/client/locales.ts'
const day = 86400000
const now = 100 * day
const row = (id: string, age: number, extra = {}) => ({ id, updatedAt: now - age, ...extra }) as SessionNode
it('defaults to seven and accepts custom whole days', () => {
  for (const v of [null, '', '0', '-1', '1.5', 'bad']) expect(historyDays(v)).toBe(7)
  expect(historyDays('30')).toBe(30)
})
it('includes the exact cutoff and keeps actionable sessions visible', () => {
  const rows = [row('a', 7*day), row('old', 7*day+1), row('active', 9*day), row('run', 8*day, {running:true}), row('ask', 8*day, {pendingInteraction:'question'}), row('child', 8*day, {runningSubagentCount:1})]
  expect(recentSessions(rows, 'active', now, 7).map(x => x.id)).toEqual(['a','active','run','ask','child'])
  expect(recentSessions(rows, undefined, now, 10)).toEqual(rows)
})
it('expands each folder independently, restores order, and hides empty toggles', () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const el = document.createElement('div')
  const root = createRoot(el)
  const render = (days: number) => act(() => root.render(<HistoryDays.Provider value={days}>
    {['A','B'].map(id => <HistoryRows key={id} current={undefined} now={now} rows={[row(id, 9*day), row(id+'new',day)]} t={k => zh[k]}>
      {r => <span key={r.id} data-id={r.id}>{r.id}</span>}
    </HistoryRows>)}
  </HistoryDays.Provider>))
  const ids = () => Array.from(el.querySelectorAll('[data-id]'), x => x.textContent)
  const click = () => act(() => el.querySelector('button')!.click())
  try {
    render(7)
    expect(ids()).toEqual(['Anew','Bnew'])
    expect(el.querySelector('button')?.textContent).toBe('展开更早的会话')
    expect(el.querySelector('button')?.title).toBe('展开更早的会话（1）')
    click()
    expect(ids()).toEqual(['A','Anew','Bnew'])
    expect(el.querySelector('button')?.textContent).toBe('收起更早的会话')
    click()
    expect(ids()).toEqual(['Anew','Bnew'])
    render(10)
    expect(el.querySelector('button')).toBeNull()
    expect(ids()).toHaveLength(4)
  } finally { act(() => root.unmount()) }
})
