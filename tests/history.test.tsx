// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it } from 'vitest'
import { HistoryRows } from '../src/workspace/history/HistoryRows.tsx'
import { recentSessions } from '../src/workspace/history/history.ts'
import type { SessionNode } from '../src/workspace/sidebar/tree.ts'
import { zh } from '../src/workspace/ui/locales.ts'
const day = 86400000
const now = 100 * day
const row = (id: string, age: number, extra = {}) => ({ id, updatedAt: now - age, ...extra }) as SessionNode
it('shows all sessions updated within three days even above five', () => {
  const rows = Array.from({ length: 12 }, (_, i) => row(String(i), 3 * day))
  expect(recentSessions(rows, undefined, now)).toEqual(rows)
})
it('includes the exact cutoff and keeps actionable sessions visible', () => {
  const fresh = [0.1,0.2,0.3,0.4,0.5].map(n => row(String(n), n*day))
  const rows = [...fresh, row('a', 3*day), row('old', 3*day+1), row('active', 9*day), row('run', 8*day, {running:true}), row('ask', 8*day, {pendingInteraction:'question'}), row('child', 8*day, {runningSubagentCount:1})]
  expect(recentSessions(rows, 'active', now).map(x => x.id)).toEqual(['0.1','0.2','0.3','0.4','0.5','a','active','run','ask','child'])
})
it('keeps up to five regardless of age and fills short windows by activity', () => {
  const rows = [30, 9, 2, 12, 1, 8, 10].map(n => row(String(n), n*day))
  for (const size of [0, 3, 5]) expect(recentSessions(rows.slice(0,size), undefined, now)).toEqual(rows.slice(0,size))
  expect(recentSessions(rows, undefined, now).map(r => r.id)).toEqual(['9','2','1','8','10'])
})
it('expands each folder independently, restores order, and hides empty toggles', () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const el = document.createElement('div')
  const root = createRoot(el)
  const render = (age: number) => act(() => root.render(<>
    {['A','B'].map(id => <HistoryRows key={id} current={undefined} now={now} rows={[row(id, age*day), ...[0.1,0.2,0.3,0.4,0.5].map((age, i) => row(id + String(i + 1), age*day))]} t={k => zh[k]}>
      {r => <span key={r.id} data-id={r.id}>{r.id}</span>}
    </HistoryRows>)}
  </>))
  const ids = () => Array.from(el.querySelectorAll('[data-id]'), x => x.textContent)
  const shown = ['A1','A2','A3','A4','A5','B1','B2','B3','B4','B5']
  const click = () => act(() => el.querySelector('button')!.click())
  try {
    render(9)
    expect(ids()).toEqual(shown)
    expect(el.querySelector('button')?.textContent).toBe('展开其余 1 个会话')
    expect(el.querySelector('button')?.getAttribute('aria-expanded')).toBe('false')
    click()
    expect(ids()).toEqual(['A', ...shown])
    expect(el.querySelector('button')?.textContent).toBe('收起')
    click()
    expect(ids()).toEqual(shown)
    render(3)
    expect(el.querySelector('button')).toBeNull()
    expect(ids()).toHaveLength(12)
  } finally { act(() => root.unmount()) }
})
