// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { it, expect, vi } from 'vitest'
import { ConfigPage, type ConfigPageProps, type ConfigView } from '../src/workspace/config/ConfigPage.tsx'
import { FoldersDialog } from '../src/workspace/folders/FoldersDialog.tsx'
import { zh } from '../src/workspace/ui/locales.ts'
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  Modal: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  IconTrashOutlineRegular: () => null, IconFolderOpenOutlineRegular: () => null,
  Button: ({ children, variant, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string }) => <button {...props}>{children}</button>, IconFolderCloseMedium: () => null, IconFolderOpenOutlineMedium: () => null,
  IconLinkOutlineMedium: () => null, IconSlidersTwoOutlineMedium: () => null,
}))
vi.mock('../src/workspace/icons/IconPicker.tsx', () => ({ IconPicker: () => null, iconLabel: () => '' }))
vi.mock('../src/workspace/icons/group-icons-line.tsx', () => ({ LineGlyph: () => null }))
vi.mock('../src/workspace/sidebar/rows.tsx', () => ({ CategoryGlyph: () => null }))
vi.mock('../src/workspace/directories/FolderPicker.tsx', () => ({ FolderPicker: ({ onParent }: { onParent: (path: string) => void }) => <button onClick={() => onParent('/code')}>选择此文件夹</button> }))
Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true })
it('keeps exactly three configuration tabs', () => {
  const el = document.createElement('div')
  const root = createRoot(el)
  function Harness() {
    const [view, onViewChange] = React.useState<ConfigView>('category')
    const props = { open: true, view, onViewChange, t: (key: keyof typeof zh) => zh[key],
      categories: [], takenNames: new Set(), workspaceNames: [], workspacePaths: [] } as unknown as ConfigPageProps
    return <ConfigPage {...props} />
  }
  try {
    act(() => root.render(<Harness />))
    const tabs = Array.from(el.querySelectorAll('button[role=tab]'))
    expect(tabs.map(tab => tab.textContent)).toEqual(['分组管理', '添加工作区', '设置'])
    for (const tab of tabs) {
      act(() => (tab as HTMLButtonElement).click())
      expect(tab.getAttribute('aria-pressed')).toBe('true')
    }
  } finally { act(() => root.unmount()) }
})

it('renders the folder list, root selector, add and combined workspace controls', () => {
  const el = document.createElement('div')
  const root = createRoot(el)
  const onSetRoot = vi.fn()
  const props = { workspace: { workspaceId: 'b', title: 'API', path: '/two' },
    entry: { folders: ['/two/app', '/two/data'] }, knownWorkspaceIds: ['b'],
    t: (key: keyof typeof zh) => zh[key], onSetRoot, remote: false, profiles: [], busy: false,
  } as unknown as React.ComponentProps<typeof FoldersDialog>
  try {
    act(() => root.render(<FoldersDialog {...props} />))
    expect(el.textContent).toContain('添加文件夹')
    expect(el.textContent).toContain('新增总目录工作区')
    const radios = el.querySelectorAll<HTMLInputElement>('.wgSourceRow button[aria-pressed]')
    expect(radios).toHaveLength(3)
    act(() => radios[2]!.click())
    expect(onSetRoot).toHaveBeenCalledWith('/two/data')
  } finally { act(() => root.unmount()) }
})

it('stages multiple sources in one page and submits only after root selection', async () => {
  const el = document.createElement('div')
  const root = createRoot(el)
  const submit = vi.fn()
  const props = { open: true, view: 'workspace', t: (key: keyof typeof zh) => zh[key], onClose: vi.fn(),
    categories: [], takenNames: new Set(), workspaceNames: [], workspacePaths: [], onCreateWorkspace: submit } as unknown as ConfigPageProps
  const press = async (text: string) => {
    const button = [...el.querySelectorAll('button')].find(b => b.textContent === text)
    expect(button, text).toBeDefined()
    await act(async () => button!.click())
  }
  try {
    act(() => root.render(<ConfigPage {...props} />))
    const fields = el.querySelectorAll('.wgConfigView:not([hidden]) .wgConfigField')
    expect(fields[0]?.querySelector('input')?.getAttribute('aria-label')).toBe(zh['config.ws.groupName'])
    const category = fields[1]?.querySelector('input')!
    expect(category.getAttribute('aria-label')).toBe(zh['config.ws.category'])
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(category, '  Tools  ')
      category.dispatchEvent(new Event('input', { bubbles: true }))
    })

    for (const raw of ['client', 'https://example.org/team/api.git']) {
      await press('＋ 添加文件夹')
      const input = el.querySelector('#wgNewSource')!
      expect(input.getAttribute('placeholder')).toBe(zh['config.ws.child'])
      act(() => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, raw)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      await press('选择此文件夹')
      await press(raw === 'client' ? '加入列表' : '加入待克隆列表')
    }
    await press('设为根目录')
    expect(submit).not.toHaveBeenCalled()
    await press('创建文件夹组')
    expect(submit.mock.calls[0]?.[0]).toMatchObject({ categoryKey: 'Tools', createCategory: true, name: 'client', root: 1, plans: [{ target: '/code/client' }, { target: '/code/api' }] })
  } finally { act(() => root.unmount()) }
})

it('stages a managed folder and attaches it only after confirmation', async () => {
  const el = document.createElement('div')
  const root = createRoot(el)
  const onAddFolder = vi.fn().mockResolvedValue(true)
  const props = { workspace: { title: 'API', path: '/project' }, knownWorkspaceIds: [],
    t: (key: keyof typeof zh) => zh[key], onAddFolder, remote: false, busy: false, workspacePaths: [], startPath: ''
  } as unknown as React.ComponentProps<typeof FoldersDialog>
  const click = async (text: string) => {
    const button = [...el.querySelectorAll('button')].find(b => b.textContent === text)!
    await act(async () => button.click())
  }
  try {
    act(() => root.render(<FoldersDialog {...props} />))
    await click('＋ 添加文件夹')
    await click('选择此文件夹')
    expect(onAddFolder).not.toHaveBeenCalled()
    await click('添加文件夹')
    expect(onAddFolder).toHaveBeenCalledExactlyOnceWith('/code')
    expect(el.querySelector('.wgSourceForm')).toBeNull()
  } finally { act(() => root.unmount()) }
})
