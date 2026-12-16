// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { it, expect, vi } from 'vitest'
import { QuickPanel } from '../src/workspace/quick/QuickPanel.tsx'
import { zh } from '../src/workspace/ui/locales.ts'
vi.mock('../src/workspace/sidebar/rows.tsx', () => ({ relativeTimeLabel: () => '' }))
Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })
it('focuses search, merges title and content hits and cancels the previous query', async () => {
  vi.useFakeTimers()
  const root = createRoot(document.createElement('div'))
  const open = vi.fn(), onClose = vi.fn()
  const searchSessions = vi.fn().mockResolvedValue({ items: [{ sessionId: 'b', snippet: 'needle in message' }], hasMore: false })
  const props = { categoryByWorkspace: new Map(), open, onClose, searchSessions, searchResultLimit: 50, absorbed: new Map(), archivedSessionIds: [],
    list: { ids: ['a','b'], byId: { a: { id: 'a', displayTitle: 'needle', updatedAt: 3 }, b: { id: 'b', displayTitle: 'Other', updatedAt: 1 } } },
    workspaces: [{ workspaceId: 'p', title: 'Project', path: '/tmp', sessionIds: ['a','b'] }], t: (key: keyof typeof zh) => zh[key],
  } as unknown as React.ComponentProps<typeof QuickPanel>
  try {
    act(() => root.render(<QuickPanel {...props} />))
    const input = document.querySelector<HTMLInputElement>('#wg-quick-switch input')!
    expect(document.activeElement).toBe(input)
    const type = (value: string) => act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const press = (key: string, isComposing = false) => act(() => { input.dispatchEvent(new KeyboardEvent('keydown', { key, isComposing, bubbles: true })) })
    type('Project')
    expect(document.querySelectorAll('[role=option]')).toHaveLength(3)
    await act(async () => { await vi.advanceTimersByTimeAsync(260) })
    type('needle')
    expect(searchSessions.mock.calls[0]![1].aborted).toBe(true)
    expect(document.querySelectorAll('[role=option]')).toHaveLength(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(260) })
    expect(document.body.textContent).toContain('needle in message')
    press('Enter', true)
    expect(open).not.toHaveBeenCalled()
    press('ArrowDown')
    press('Enter')
    expect(open).toHaveBeenCalledExactlyOnceWith('b')
    press('Escape')
    expect(onClose).toHaveBeenCalledTimes(2)
  } finally { act(() => root.unmount()); vi.useRealTimers() }
  expect(searchSessions.mock.calls[1]![1].aborted).toBe(true)
})

it('switches to running, falls back to latest and starts empty workspaces at their root', () => {
  const root = createRoot(document.createElement("div"))
  const open = vi.fn(), startSession = vi.fn()
  const sessions = ['old','new','busy'].map((id, i) => ({ id, updatedAt: i === 2 ? 0 : i, running: i === 2, displayTitle: id }))
  const props = { open, startSession, onClose: vi.fn(), categoryByWorkspace: new Map(),
    absorbed: new Map([['member','group']]), archivedSessionIds: [], t: (key: keyof typeof zh) => zh[key],
    list: { ids: sessions.map(s => s.id), byId: Object.fromEntries(sessions.map(s => [s.id,s])) },
    workspaces: ['group','member','other','empty'].map((id, i) => ({ workspaceId: id, title: id, path: '/' + id,
      sessionIds: [['new'],['busy'],['old'],[]][i] })) } as unknown as React.ComponentProps<typeof QuickPanel>
  try {
    act(() => root.render(<QuickPanel {...props} />))
    const input = document.querySelector<HTMLInputElement>('#wg-quick-switch input')!
    const press = (key: string, shiftKey = false) => act(() => { input.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true })) })
    expect(document.querySelectorAll('[role=option]')).toHaveLength(6)
    press('Enter')
    expect(open).toHaveBeenLastCalledWith('busy')
    press('Enter', true)
    expect(startSession).toHaveBeenLastCalledWith('group')
    press('ArrowDown')
    press('Enter')
    expect(open).toHaveBeenLastCalledWith('old')
    press('ArrowDown')
    press('Enter')
    expect(startSession).toHaveBeenLastCalledWith('empty')
  } finally { act(() => root.unmount()) }
})
