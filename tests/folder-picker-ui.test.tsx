// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { FolderPicker } from '../src/workspace/directories/FolderPicker.tsx'
import { zh } from '../src/workspace/ui/locales.ts'

vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  Button: ({ children, variant: _variant, ...props }: any) => React.createElement('button', props, children),
  IconFolderCloseMedium: () => null,
}))

Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })

const LISTINGS: Record<string, unknown> = {
  '/workspace-groups/list-dir?path=C%3A%5Ccode': {
    ok: true,
    path: 'C:\\code',
    parent: 'C:\\',
    entries: [{ name: 'repo', type: 'directory' }, { name: 'other', type: 'directory' }],
    truncated: false,
  },
  '/workspace-groups/list-dir?path=C%3A%5Ccode%5Crepo': {
    ok: true,
    path: 'C:\\code\\repo',
    parent: 'C:\\code',
    entries: [],
    truncated: false,
  },
}

const t = (key: keyof typeof zh): string => zh[key]
let root: Root | undefined
let container: HTMLDivElement

async function flush(): Promise<void> {
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)) })
}

async function mount(overrides: Partial<ComponentProps<typeof FolderPicker>> = {}) {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const onChange = vi.fn()
  const props = {
    value: '',
    onChange,
    asParent: false,
    workspacePaths: [],
    startPath: 'C:\\code',
    disabled: false,
    t,
    ...overrides,
  } as ComponentProps<typeof FolderPicker>
  await act(async () => { root!.render(React.createElement(FolderPicker, props)) })
  await flush()
  return { onChange, props }
}

function button(text: string): HTMLButtonElement {
  // A row may carry a trailing tag ("already a workspace"), so match by prefix.
  const found = [...container.querySelectorAll('button')].find(b => b.textContent?.trim().startsWith(text))
  expect(found, text).toBeDefined()
  return found as HTMLButtonElement
}

async function click(element: HTMLElement): Promise<void> {
  await act(async () => { element.click() })
  await flush()
}

afterEach(() => {
  act(() => { root?.unmount() })
  container?.remove()
  root = undefined
  vi.unstubAllGlobals()
})

describe('inline folder picker', () => {
  it('lays the child folders out flat and picks the browsed folder', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const body = LISTINGS[String(input)]
      if (body === undefined) return new Response('workspace-groups: no such folder', { status: 404 })
      return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }))
    const { onChange } = await mount()
    expect(container.textContent).toContain('repo')
    expect(container.textContent).toContain('other')
    await click(button('repo'))
    expect(container.textContent).toContain(zh['config.ws.folderNoChildren'])
    await click(button(zh['config.ws.folderUse']))
    expect(onChange).toHaveBeenCalledWith('C:\\code\\repo')
  })

  it('refuses a folder that is already a workspace unless it is a clone parent', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const body = LISTINGS[String(input)]
      if (body === undefined) return new Response('workspace-groups: no such folder', { status: 404 })
      return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }))
    const { onChange } = await mount({ workspacePaths: ['C:\\code\\repo'] })
    expect(container.textContent).toContain(zh['config.ws.folderRegistered'])
    await click(button('repo'))
    expect(container.textContent).toContain(zh['config.ws.pathDuplicate'])
    expect(button(zh['config.ws.folderUse']).disabled).toBe(true)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('shows the host refusal text instead of a stale list', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('workspace-groups: no permission to list: C:\\secret', { status: 403 })))
    await mount({ startPath: 'C:\\secret' })
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('no permission to list')
  })
})

it('stages a cloud parent without registering it, and clears the selection on mode switch', async () => {
  const onParent = vi.fn()
  const methods: string[] = []
  vi.stubGlobal('fetch', async (url: string) => {
    if (url.startsWith('/workspace-groups/')) return Response.json(LISTINGS[url])
    methods.push(url)
    return Response.json({ ok: true, value: { ok: true, profiles: [{ id: 'p', name: 'Demo' }], entries: [], stdout: '/home/dev' } })
  })
  await mount({ asParent: true, onParent })
  await click(button('云端'))
  await click(button('选择此文件夹'))
  expect(onParent).toHaveBeenLastCalledWith('/home/dev', 'p', 'Demo')
  expect(methods.join()).not.toContain('createRemoteWorkspace')
  await click(button('本地'))
  expect(onParent).toHaveBeenLastCalledWith('')
})
