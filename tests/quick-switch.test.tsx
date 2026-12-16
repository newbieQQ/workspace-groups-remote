// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { quickSwitchTrigger, useQuickSwitch } from '../src/workspace/quick/useQuickSwitch.ts'
import { QuickPanel, type QuickPanelProps } from '../src/workspace/quick/QuickPanel.tsx'
import { SessionFlower } from '../src/workspace/sidebar/SessionFlower.tsx'
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({ Button: 'button', StateDot: 'span' }))
vi.mock('../src/workspace/sidebar/rows.tsx', () => ({ relativeTimeLabel: () => '' }))

function Harness() {
  const [open, setOpen] = useQuickSwitch()
  return open ? <QuickPanel list={{ ids: [], byId: {} } as unknown as QuickPanelProps['list']}
    workspaces={[]} archivedSessionIds={[]} categoryByWorkspace={new Map()} current={undefined}
    onClose={() => setOpen(false)} open={vi.fn()} startSession={vi.fn()} config={{} as QuickPanelProps['config']} foldersDoc={undefined} absorbed={new Map()} searchSessions={vi.fn()} searchResultLimit={50} shortcutHint="" t={key => key} /> : null
}

it('opens the dialog via both shortcuts, ignores repeats and closes on Escape', () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const root = createRoot(document.createElement('div'))
  const press = (opts: KeyboardEventInit) => act(() => { (document.activeElement ?? window).dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...opts })) })
  const panel = () => document.querySelector('.wgQuickCard')
  try {
    act(() => root.render(<Harness />))
    press({ key: 'r', ctrlKey: true })
    expect(panel()).toBeTruthy()
    press({ key: 'r', ctrlKey: true, repeat: true })
    expect(panel()).toBeTruthy()
    press({ key: 'Escape' })
    expect(panel()).toBeNull()
    press({ code: 'KeyQ', altKey: true, shiftKey: true })
    expect(panel()).toBeTruthy()
  } finally { act(() => root.unmount()) }
})

it('keeps the flower visible when idle and spins it when busy', () => {
  const el = document.createElement('div')
  const root = createRoot(el)
  try {
    for (const spinning of [false, true]) {
      act(() => root.render(<SessionFlower spinning={spinning} />))
      expect(el.querySelector('.wgSessionFlower')?.classList.contains('wgFlowerSpinning')).toBe(spinning)
    }
  } finally { act(() => root.unmount()) }
})

it('keeps the Islands UI settings selector on the native button', () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    for (const open of [false, true]) {
      act(() => root.render(<div data-slot="sidebar">
        <button {...quickSwitchTrigger(open)}>Quick switch</button>
        <button aria-haspopup="dialog">Settings</button>
      </div>))
      expect(host.querySelector('[data-slot="sidebar"] button[aria-haspopup="dialog"]')?.textContent).toBe('Settings')
      expect(host.querySelector('button')?.getAttribute('aria-expanded')).toBe(String(open))
    }
  } finally { act(() => root.unmount()) }
})

it('uses only the host catalog when available, follows edits and unregisters cleanly', () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  type Service = NonNullable<Parameters<typeof useQuickSwitch>[0]>
  const commands = new Map<string, Parameters<Service['register']>[0]>()
  let rows = [{ id: 'workspaceGroups.quick', keys: ['Ctrl', '+', 'J'], aria: 'Control+J' }]
  let notify = () => {}

  const service: Service = {
    register(cmd) { commands.set(cmd.id, cmd); return () => { commands.delete(cmd.id) } },
    catalog: { getSnapshot: () => rows, subscribe(fn) { notify = fn; return () => {} } },
  }
  function TestPanel() {
    const [open, , quick, find] = useQuickSwitch(service)
    return <div>{String(open)}|{quick.text}|{find.text}</div>
  }
  const dispatch = (name: string) => {
    const result = commands.get(`workspaceGroups.${name}`)!.resolve({ region: 'page', modal: null })
    if (result.status === 'handled') act(() => result.run())
  }
  try {
    act(() => root.render(<TestPanel />))
    expect(commands.size).toBe(3)
    expect(commands.get('workspaceGroups.quick')?.defaults['desktop:windows']).toEqual({ code: 'KeyQ', modifiers: ['alt', 'shift'] })
    expect(commands.get('workspaceGroups.quickAlt')?.defaults).toEqual({})
    expect(commands.get('workspaceGroups.search')?.defaults['desktop:windows']?.code).toBe('KeyF')

    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', ctrlKey: true })) })
    expect(host.textContent).toBe('false|Ctrl+J|')
    dispatch('quick')
    expect(host.textContent).toBe('true|Ctrl+J|')
    rows = [{ id: 'workspaceGroups.search', keys: ['F8'], aria: 'F8' }]
    act(() => notify())
    dispatch('search')

    expect(host.textContent).toBe('false||F8')
    dispatch('search')
    expect(host.textContent).toBe('true||F8')
    dispatch('quick')
    expect(commands.get('workspaceGroups.quick')!.resolve({ region: 'page', modal: 'settings' }).status).toBe('pass')
  } finally { act(() => root.unmount()) }
  expect(commands.size).toBe(0)
})
