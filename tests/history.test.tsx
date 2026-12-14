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
  const fresh = [1,2,3,4,5].map(n => row(String(n), n*day))
  const rows = [...fresh, row('a', 7*day), row('old', 7*day+1), row('active', 9*day), row('run', 8*day, {running:true}), row('ask', 8*day, {pendingInteraction:'question'}), row('child', 8*day, {runningSubagentCount:1})]
  expect(recentSessions(rows, 'active', now, 7).map(x => x.id)).toEqual(['1','2','3','4','5','a','active','run','ask','child'])
  expect(recentSessions(rows, undefined, now, 10)).toEqual(rows)
})
it('keeps up to five regardless of age and fills short weeks by activity', () => {
  const rows = [30, 9, 2, 12, 1, 8, 10].map(n => row(String(n), n*day))
  for (const size of [0, 3, 5]) expect(recentSessions(rows.slice(0,size), undefined, now, 7)).toEqual(rows.slice(0,size))
  expect(recentSessions(rows, undefined, now, 7).map(r => r.id)).toEqual(['9','2','1','8','10'])
  expect(recentSessions(rows, undefined, now, 12)).toEqual(rows.slice(1))
  expect(recentSessions(rows, undefined, now, 30)).toEqual(rows)
})
it('expands each folder independently, restores order, and hides empty toggles', () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const el = document.createElement('div')
  const root = createRoot(el)
  const render = (days: number) => act(() => root.render(<HistoryDays.Provider value={days}>
    {['A','B'].map(id => <HistoryRows key={id} current={undefined} now={now} rows={[row(id, 9*day), ...[1,2,3,4,5].map(n => row(id+n,n*day))]} t={k => zh[k]}>
      {r => <span key={r.id} data-id={r.id}>{r.id}</span>}
    </HistoryRows>)}
  </HistoryDays.Provider>))
  const ids = () => Array.from(el.querySelectorAll('[data-id]'), x => x.textContent)
  const shown = ['A1','A2','A3','A4','A5','B1','B2','B3','B4','B5']
  const click = () => act(() => el.querySelector('button')!.click())
  try {
    render(7)
    expect(ids()).toEqual(shown)
    expect(el.querySelector('button')?.textContent).toBe('展开其余 1 个会话')
    expect(el.querySelector('button')?.getAttribute('aria-expanded')).toBe('false')
    click()
    expect(ids()).toEqual(['A', ...shown])
    expect(el.querySelector('button')?.textContent).toBe('收起')
    click()
    expect(ids()).toEqual(shown)
    render(10)
    expect(el.querySelector('button')).toBeNull()
    expect(ids()).toHaveLength(12)
  } finally { act(() => root.unmount()) }
})
