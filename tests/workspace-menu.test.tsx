// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { WorkspaceRow } from '../src/workspace/sidebar/rows.tsx'
import { zh } from '../src/workspace/ui/locales.ts'
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => new Proxy({
  Menu: ({ anchor, open, items, onSelect }: { anchor: React.ReactNode; open: boolean;
    items: { id: string; label: string }[]; onSelect(id: string): void }) => <>
    {anchor}{open && items.map(item => <button key={item.id} onClick={() => onSelect(item.id)}>{item.label}</button>)}
  </>,
}, {
  has: (obj, key) => String(key).startsWith('Icon') || Reflect.has(obj, key),
  get: (obj, key) => String(key).startsWith('Icon') ? 'i' : Reflect.get(obj, key),
}))

it('exposes folder management only through the workspace menu', () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const onManageFolders = vi.fn()
  const props = { node: { workspaceId: 'project', label: 'Project', path: '/project', sessionCount: 0 },
    t: (key: keyof typeof zh) => zh[key], onManageFolders, onToggle: vi.fn() } as unknown as React.ComponentProps<typeof WorkspaceRow>
  try {
    act(() => root.render(<WorkspaceRow {...props} />))
    const actions = host.querySelectorAll<HTMLButtonElement>('.wgRowActions button')
    expect(actions).toHaveLength(2)
    act(() => actions[1]!.click())
    const entry = Array.from(document.querySelectorAll<HTMLElement>('button,[role=menuitem]')).find(el => el.textContent?.includes(zh['folder.manage']))
    expect(entry).toBeDefined()
    act(() => entry!.click())
    expect(onManageFolders).toHaveBeenCalledOnce()
  } finally { act(() => root.unmount()); host.remove() }
})
