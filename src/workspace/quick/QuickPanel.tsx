import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { SessionListState, SessionSearchResultItem } from '@deepseek-ai/dsh-api-session-controller/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import type { GroupsBrowserProps } from '../ui/contract.ts'
import { deriveSearchMatches, workspaceLabel } from '../sidebar/tree.ts'
import { relativeTimeLabel } from '../sidebar/rows.tsx'
import { allSessions, filterWorkspaces } from './quick.ts'

const SEARCH_DEBOUNCE_MS = 250
const SEARCH_QUERY_MAX_CODE_UNITS = 500
function sanitizeSearchQuery(value: string): string {
  const withoutNul = value.replaceAll('\0', '')
  if (withoutNul.length <= SEARCH_QUERY_MAX_CODE_UNITS) return withoutNul
  return withoutNul.slice(0, SEARCH_QUERY_MAX_CODE_UNITS)
}
interface RemoteSearchState {
  query: string
  status: 'idle' | 'loading' | 'ready' | 'error'
  items: readonly SessionSearchResultItem[]
  hasMore: boolean
}

type MatchArgs = Parameters<typeof deriveSearchMatches>
export type QuickPanelProps = Pick<GroupsBrowserProps, 'searchSessions' | 'searchResultLimit' | 't'> & {
  list: SessionListState; workspaces: MatchArgs[1]; config: MatchArgs[2]; foldersDoc: MatchArgs[7]
  archivedSessionIds: MatchArgs[4]; current: SessionId | undefined; absorbed: ReadonlyMap<string, string>
  categoryByWorkspace: ReadonlyMap<string, string>
  startSession(id: MatchArgs[1][number]['workspaceId']): void
  onClose(): void; open(id: SessionId): void; shortcutHint: string
}

export function QuickPanel({ categoryByWorkspace, startSession, list, workspaces, config, foldersDoc, archivedSessionIds, current, absorbed,
  onClose, open, searchSessions, searchResultLimit, shortcutHint, t }: QuickPanelProps) {
  const [scope, setScope] = useState<'all' | 'workspaces' | 'sessions'>('all')
  const [query, setQuery] = useState('')
  const term = sanitizeSearchQuery(query).trim()
  const normalizedQuery = scope === 'workspaces' ? '' : term
  const [remoteSearch, setRemoteSearch] = useState<RemoteSearchState>({
    query: '', status: 'idle', items: [], hasMore: false,
  })
  const searchInput = useRef<HTMLInputElement | null>(null)
  const [active, setActive] = useState(0)
  const activeRow = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const previous = document.activeElement
    searchInput.current?.focus()
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true }) }
  }, [])
  // Search debounce + abort, same posture as the official browser.
  useEffect(() => {
    if (normalizedQuery === '') {
      setRemoteSearch({ query: '', status: 'idle', items: [], hasMore: false })
      return
    }
    const controller = new AbortController()
    setRemoteSearch({ query: normalizedQuery, status: 'loading', items: [], hasMore: false })
    const timer = window.setTimeout(() => {
      searchSessions(normalizedQuery, controller.signal).then((result) => {
        if (controller.signal.aborted) return
        setRemoteSearch({ query: normalizedQuery, status: 'ready', items: result.items, hasMore: result.hasMore })
      }).catch(() => {
        if (controller.signal.aborted) return
        setRemoteSearch({ query: normalizedQuery, status: 'error', items: [], hasMore: false })
      })
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [normalizedQuery, searchSessions])
  const activeRemoteSearch = useMemo<RemoteSearchState>(
    () => (remoteSearch.query === normalizedQuery
      ? remoteSearch
      : { query: normalizedQuery, status: 'loading', items: [], hasMore: false }),
    [remoteSearch, normalizedQuery],
  )
  const searchMatches = useMemo(
    () => (normalizedQuery === ''
      ? undefined
      : deriveSearchMatches(list, workspaces, config, normalizedQuery, archivedSessionIds, activeRemoteSearch, searchResultLimit, foldersDoc)),
    [list, workspaces, config, normalizedQuery, archivedSessionIds, activeRemoteSearch, searchResultLimit, foldersDoc],
  )
  const sessions = useMemo(() => allSessions(list, new Set(archivedSessionIds), current).filter(s => !s.blank),
    [list, archivedSessionIds, current])
  const targets = useMemo(() => {
    const owner = new Map<SessionId, string>()
    for (const w of workspaces) for (const id of w.sessionIds) owner.set(id, absorbed.get(w.workspaceId) ?? w.workspaceId)
    const result = new Map<string, typeof sessions[number]>()
    for (const s of sessions) {
      const id = owner.get(s.id)
      if (id && !result.has(id)) result.set(id, s)
    }
    return result
  }, [sessions, workspaces, absorbed])
  const matches = useMemo(() => scope === 'sessions' ? [] : filterWorkspaces(
    workspaces.filter(w => !absorbed.has(w.workspaceId)), term, w => categoryByWorkspace.get(w.workspaceId), workspaces.length),
    [scope, workspaces, absorbed, term, categoryByWorkspace])
  const ids = scope === 'workspaces' ? [] : searchMatches ? [...searchMatches.matchedIds] : sessions.map(s => s.id)
  const count = matches.length + ids.length
  const labels = useMemo(() => {
    const titles = new Map<string, string>(workspaces.map(w => [w.workspaceId, w.title]))
    const bySession = new Map<SessionId, string>()
    for (const w of workspaces) {
      const owner = absorbed.get(w.workspaceId)
      const label = owner ? [titles.get(owner), w.title].filter(Boolean).join(' / ') : w.title
      for (const id of w.sessionIds) bySession.set(id, label)
    }
    return bySession
  }, [workspaces, absorbed])
  const index = Math.min(active, count - 1)
  const workspace = matches[index]
  const activeId = ids[index - matches.length]
  const switchTo = (w: MatchArgs[1][number], fresh: boolean) => {
    const target = targets.get(w.workspaceId)
    onClose()
    if (target && !fresh) open(target.id)
    else startSession(w.workspaceId)
  }
  useEffect(() => { activeRow.current?.scrollIntoView?.({ block: 'nearest' }) }, [activeId, workspace?.workspaceId, index])
  const choose = (id: SessionId) => { onClose(); open(id) }
  const pending = !!normalizedQuery && activeRemoteSearch.status === 'loading'
  const failed = !!normalizedQuery && activeRemoteSearch.status === 'error'
  const now = Date.now()
  return createPortal(
    <div className="wgQuickOverlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div id="wg-quick-switch" className="wgQuickCard" role="dialog" aria-modal="true" aria-label={t('quick.combined')}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose() }
          if (e.key === 'Tab') {
            e.preventDefault()
            const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('input,button:not([tabindex="-1"])'))
            const pos = controls.indexOf(e.target as HTMLElement)
            controls[(pos + (e.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus()
          }
        }}>
        <div className="wgQuickHeader">
          <span className="wgQuickTitle">{t('quick.combined')}</span>
          <button type="button" className="wgIconButton" aria-label={t('close')} onClick={onClose}>×</button>
        </div>
        <div className="wgQuickTabs">
          {(['all', 'workspaces', 'sessions'] as const).map(key => (
            <button key={key} type="button" aria-pressed={scope === key}
              className={`wgQuickTab${scope === key ? ' wgQuickTabActive' : ''}`}
              onClick={() => { setScope(key); setActive(0); searchInput.current?.focus() }}>
              {t(key === 'all' ? 'quick.all' : key === 'workspaces' ? 'quick.tab.workspaces' : 'quick.tab.sessions')}
            </button>
          ))}
        </div>
        <div className="wgQuickSearchWrap">
          <input ref={searchInput} className="wgQuickSearch" role="combobox" aria-expanded="true" aria-controls="wg-search-results"
            aria-label={t('search')} placeholder={t('search.prompt')} maxLength={SEARCH_QUERY_MAX_CODE_UNITS}
            aria-activedescendant={count ? `wg-hit-${index}` : undefined} value={query}
            onChange={e => { setQuery(sanitizeSearchQuery(e.target.value)); setActive(0) }}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing || e.keyCode === 229 || !count) return
              if (e.key === 'Enter' && workspace) { e.preventDefault(); switchTo(workspace, e.shiftKey); return }
              if (e.key === 'Enter' && activeId) { e.preventDefault(); choose(activeId) }
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault(); setActive((index + (e.key === 'ArrowDown' ? 1 : -1) + count) % count)
              }
            }} />
        </div>
        <div className="wgSearchSummary" role="status">{pending ? t('search.pending') : failed ? t('search.unavailable') : t('search.results.aria')} · {count}</div>
        <div className="wgQuickList" id="wg-search-results" role="listbox" aria-label={t('search.results.aria')}>
          {matches.map((w, i) => {
            const target = targets.get(w.workspaceId)
            const category = categoryByWorkspace.get(w.workspaceId)
            return <button key={`ws-${w.workspaceId}`} id={`wg-hit-${i}`} type="button" role="option" tabIndex={-1}
              aria-selected={i === index} ref={i === index ? activeRow : undefined}
              className={`wgQuickRow${i === index ? ' wgQuickRowActive' : ''}${current && w.sessionIds.includes(current) ? ' wgQuickRowCurrent' : ''}`}
              onMouseDown={e => e.preventDefault()} onClick={e => switchTo(w, e.shiftKey)}>
              <span className="wgQuickRowMain"><span className="wgQuickRowTitle">{w.title}</span>
                <span className="wgQuickTime">{t('quick.tab.workspaces')}{category && ' · ' + category}</span></span>
              <span className="wgQuickRowSub"><span className="wgQuickRowPath" title={w.path}>{w.path}</span>
                <span className="wgQuickTime">{target ? (target.running ? '● ' : '') + target.displayTitle : t('quick.action.newSession')}</span></span>
            </button>
          })}
          {ids.map((id, offset) => {
            const i = offset + matches.length
            const session = list.byId[id]
            if (!session) return null
            const snippet = searchMatches?.snippetsBySession.get(id)
            return <button key={id} id={`wg-hit-${i}`} type="button" role="option" tabIndex={-1} aria-selected={i === index}
              ref={i === index ? activeRow : undefined}
              className={`wgQuickRow${i === index ? ' wgQuickRowActive' : ''}${id === current ? ' wgQuickRowCurrent' : ''}`}
              onMouseDown={e => e.preventDefault()} onClick={() => choose(id)}>
              <span className="wgQuickRowMain"><span className="wgQuickRowTitle">{session.running && '● '}{session.displayTitle}</span>
                <span className="wgQuickTime">{relativeTimeLabel(session.updatedAt, now)}</span></span>
              {snippet && <span className="wgSearchPreview">{snippet}</span>}
              <span className="wgQuickRowSub"><span className="wgQuickRowPath">{labels.get(id) || workspaceLabel(session.cwd)}</span></span>
            </button>
          })}
          {!pending && !failed && !count && <div className="wgQuickEmpty">{t('search.noMatches')}</div>}
        </div>
        <div className="wgQuickHint">{searchMatches?.hasMore && <>{t('search.hasMore')} · </>}{shortcutHint && shortcutHint + ' · '}{t(workspace ? 'quick.keys' : 'search.keys')}</div>
      </div>
    </div>, document.body,
  )
}
