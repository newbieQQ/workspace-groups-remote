import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { WorkspaceGroupsKey } from '../ui/locales.ts'

type Row = { id: string; keys: string[]; aria?: string; issue?: string | null; conflicts?: string[] }
type Binding = { code: string; modifiers: string[] }
export interface SidebarShortcuts {
  catalog: { getSnapshot(): readonly Row[]; subscribe(listener: () => void): () => void }
  register(command: {
    id: string; label: () => string; aliases: string[]; defaults: Record<string, Binding>
    regions: string[]; modals: string[]
    resolve(ctx: { modal: string | null; region: string }): { status: 'pass' } | { status: 'handled'; run(): void }
  }): () => void
}

const actions = [
  ['workspaceGroups.quick', 'quick.title', 'KeyQ', ['alt', 'shift']],
  ['workspaceGroups.quickAlt', 'quick.alternate', 'KeyR', ['control']],
  ['workspaceGroups.search', 'search.workspace', 'KeyF', ['alt', 'shift']],
] as const
const fallback: Row[] = actions.map(([id], i) => ({ id, keys: [['Alt+Shift+Q'], ['Ctrl+R'], ['Alt+Shift+F']][i]!,
  aria: ['Alt+Shift+q', 'Control+r', 'Alt+Shift+f'][i]! }))
const getFallback = () => fallback
const noopSubscribe = () => () => {}

export function useQuickSwitch(service?: SidebarShortcuts, t?: (key: WorkspaceGroupsKey) => string) {
  const [quickOpen, setQuickOpen] = useState(false)
  const current = useRef({ t, quickOpen })
  current.current = { t, quickOpen }
  const rows = useSyncExternalStore(service?.catalog.subscribe ?? noopSubscribe, service?.catalog.getSnapshot ?? getFallback, getFallback)
  useEffect(() => {
    const run = () => setQuickOpen(v => !v)
    if (service) {
      const disposers: Array<() => void> = []
      for (const [index, [id, label, code, modifiers]] of actions.entries()) {
        // Ctrl+R belongs to page.refresh on desktop. Leave the alternate unassigned.
        const defaults = index === 1 ? {} : Object.fromEntries(['windows', 'macos', 'linux'].map(platform =>
          [`desktop:${platform}`, { code, modifiers: [...modifiers] }]))
        const register = (bindings: Record<string, Binding>) => service.register({
          id, label: () => current.current.t?.(label) ?? id, defaults: bindings,
          aliases: index === 2 ? ['workspace search', '搜索'] : ['quick switch', '快速切换'],
          regions: ['page', 'editable'], modals: ['sidebar', 'other'],
          resolve: ({ modal, region }) => {
            if (region === 'terminal' || (modal && modal !== 'sidebar' && !current.current.quickOpen)) return { status: 'pass' }
            return { status: 'handled', run: () => run() }
          },
        })
        try { disposers.push(register(defaults)) } catch (reason) {
          // A host may already own a default. Keep this action editable without taking that binding.
          try { disposers.push(register({})) } catch { console.warn('Cannot register workspace shortcut', id, reason) }
        }
      }
      return () => { for (const dispose of disposers) dispose() }
    }
    // Older hosts without the shortcut service still support the original keys.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.metaKey || e.defaultPrevented) return
      const index = e.ctrlKey && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'r' ? 1
        : !e.ctrlKey && e.altKey && e.shiftKey ? actions.findIndex(([, , code], i) => i !== 1 && code === e.code) : -1
      if (index < 0) return
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) run()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [service])
  const hints = (searchOnly: boolean) => {
    const enabled = rows.filter(row => actions.some(([id], i) => (i === 2) === searchOnly && id === row.id) && !row.issue && !row.conflicts?.length)
    return { text: enabled.map(row => row.keys.join('')).filter(Boolean).join(' / '), aria: enabled.map(row => row.aria).filter(Boolean).join(' ') || undefined }
  }
  return [quickOpen, setQuickOpen, hints(false), hints(true)] as const
}

// Islands UI reserves the first sidebar dialog trigger for system settings.
export function quickSwitchTrigger(open: boolean, aria?: string) {
  return { 'aria-keyshortcuts': aria, 'aria-expanded': open, 'aria-controls': open ? 'wg-quick-switch' : undefined }
}
