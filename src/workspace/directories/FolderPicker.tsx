/**
 * Inline folder chooser for the config page's "add workspace" view.
 *
 * Laid out flat under the form instead of opening a dialog: a local / cloud
 * switch, a path bar, and the child folders of the folder being browsed. Local
 * folders come from the plugin's own read-only host route; cloud folders are
 * browsed through the SSH plugin and registered as remote workspaces when
 * picked — what the host's directory flow used to do in its dialog.
 */
import { useEffect, useRef, useState } from 'react'
import { Button, IconFolderCloseMedium } from '@deepseek-ai/dsh-client-ui-primitives'
import { commonParentFolders, joinSubpath, samePath } from '../folders/folders.ts'
import type { GroupsBrowserProps } from '../ui/contract.ts'
import {
  createRemoteFolder,
  listLocalDirectory,
  listRemoteDirectory,
  listRemoteProfiles,
  remoteDirJoin,
  remoteDirParent,
  type RemoteDirEntry,
  type RemoteProfileSummary,
} from './folder-directory.ts'

type Translate = GroupsBrowserProps['t']

const errorText = (reason: unknown): string => reason instanceof Error ? reason.message : String(reason)

export interface FolderPickerProps {
  /** Currently chosen folder ('' when none). */
  value: string
  /** Called with the chosen absolute path (a local directory or a cloud mirror root). */
  onChange: (path: string) => void
  /** With a Git URL the folder is the clone parent, so a folder that is already a workspace is allowed. */
  asParent: boolean
  /** Stage a parent without registering an SSH workspace. */
  onParent?: (path: string, profileId?: string, label?: string) => void
  /** Paths of the registered workspaces (duplicate check and "already a workspace" marks). */
  workspacePaths: readonly string[]
  /** Where the local browser starts ('' = the home directory). */
  startPath: string
  /** Disable every control while a create is in flight. */
  disabled: boolean
  /** Dictionary accessor (workspaceGroups namespace). */
  t: Translate
}

export function FolderPicker({ value, onChange, onParent, asParent, workspacePaths, startPath, disabled, t }: FolderPickerProps) {
  const [mode, setMode] = useState<'local' | 'cloud'>('local')

  const [localInput, setLocalInput] = useState('')
  const [localPath, setLocalPath] = useState('')
  const [localParent, setLocalParent] = useState<string | null>(null)
  const [localEntries, setLocalEntries] = useState<readonly RemoteDirEntry[]>([])
  const [localTruncated, setLocalTruncated] = useState(false)
  const [localBusy, setLocalBusy] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const [profilesState, setProfilesState] = useState<'idle' | 'loading' | 'ready' | 'missing'>('idle')
  const [profiles, setProfiles] = useState<readonly RemoteProfileSummary[]>([])
  const [profileId, setProfileId] = useState('')
  const [remoteInput, setRemoteInput] = useState('')
  const [remotePath, setRemotePath] = useState('')
  const [remoteEntries, setRemoteEntries] = useState<readonly RemoteDirEntry[]>([])
  const [remoteBusy, setRemoteBusy] = useState(false)
  const [remoteError, setRemoteError] = useState<string | null>(null)
  const [registering, setRegistering] = useState(false)

  // A newer listing wins: an older response that arrives late is dropped.
  const localSeq = useRef(0)
  const remoteSeq = useRef(0)

  const loadLocal = async (path: string): Promise<void> => {
    onParent?.('')
    const seq = ++localSeq.current
    setLocalBusy(true)
    setLocalError(null)
    try {
      const listing = await listLocalDirectory(path)
      if (seq !== localSeq.current) return
      setLocalPath(listing.path)
      setLocalInput(listing.path)
      setLocalParent(listing.parent)
      setLocalEntries(listing.entries)
      setLocalTruncated(listing.truncated)
    } catch (reason) {
      if (seq !== localSeq.current) return
      setLocalError(errorText(reason))
    } finally {
      if (seq === localSeq.current) setLocalBusy(false)
    }
  }

  const loadRemote = async (nextProfileId: string, path: string): Promise<void> => {
    if (nextProfileId === '') return
    onParent?.('')
    setRemotePath('')
    setRemoteEntries([])
    const seq = ++remoteSeq.current
    setRemoteBusy(true)
    setRemoteError(null)
    try {
      const listing = await listRemoteDirectory(nextProfileId, path)
      if (seq !== remoteSeq.current) return
      setRemotePath(listing.resolved)
      setRemoteInput(listing.resolved)
      setRemoteEntries(listing.entries.filter(entry => entry.type === 'directory'))
    } catch (reason) {
      if (seq !== remoteSeq.current) return
      setRemoteError(errorText(reason))
    } finally {
      if (seq === remoteSeq.current) setRemoteBusy(false)
    }
  }

  const loadProfiles = async (): Promise<void> => {
    setProfilesState('loading')
    setRemoteError(null)
    try {
      const list = await listRemoteProfiles()
      if (list === null) {
        setProfilesState('missing')
        return
      }
      setProfiles(list)
      setProfilesState('ready')
      const first = list[0]
      if (first !== undefined) {
        setProfileId(first.id)
        await loadRemote(first.id, '')
      }
    } catch (reason) {
      setProfiles([])
      setProfilesState('ready')
      setRemoteError(errorText(reason))
    }
  }

  useEffect(() => {
    void loadLocal(startPath)
    // The browser opens once; later startPath changes must not reset browsing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const switchMode = (next: 'local' | 'cloud'): void => {
    if (next !== mode) onParent?.('')
    setMode(next)
    if (next === 'cloud' && profilesState === 'idle') void loadProfiles()
  }

  const quickFolders = commonParentFolders(workspacePaths)
  const isRegistered = (path: string): boolean => workspacePaths.some(existing => samePath(existing, path))
  const localTaken = !asParent && localPath !== '' && isRegistered(localPath)

  const chooseLocal = (): void => {
    if (disabled || localPath === '' || localTaken) return
    if (onParent) return onParent(localPath)
    onChange(localPath)
  }

  const chooseRemote = async (): Promise<void> => {
    if (disabled || registering || profileId === '' || remotePath === '') return
    if (onParent) return onParent(remotePath, profileId, profiles.find(item => item.id === profileId)?.name)
    setRegistering(true)
    setRemoteError(null)
    try {
      const created = await createRemoteFolder(profileId, remotePath)
      onChange(created.path)
    } catch (reason) {
      setRemoteError(errorText(reason))
    } finally {
      setRegistering(false)
    }
  }

  const remoteUp = remoteDirParent(remotePath)

  return (
    <div className="wgFolderPicker">
      <div className="wgConfigTabs wgFolderModes" role="tablist" aria-label={t('config.ws.folder')}>
        <button
          type="button"
          role="tab"
          aria-pressed={mode === 'local'}
          className={`wgConfigTab${mode === 'local' ? ' wgConfigTabActive' : ''}`}
          onClick={() => { switchMode('local') }}
        >
          {t('config.ws.folderLocal')}
        </button>
        <button
          type="button"
          role="tab"
          aria-pressed={mode === 'cloud'}
          className={`wgConfigTab${mode === 'cloud' ? ' wgConfigTabActive' : ''}`}
          onClick={() => { switchMode('cloud') }}
        >
          {t('config.ws.folderCloud')}
        </button>
      </div>

      {mode === 'local' ? (
        <>
          {quickFolders.length > 0 && (
            <div className="wgFolderChips">
              <span className="wgFolderChipLabel">{t('config.ws.folderQuick')}</span>
              {quickFolders.map(folder => (
                <button
                  key={folder}
                  type="button"
                  className="wgFolderChip"
                  title={folder}
                  disabled={disabled || localBusy}
                  onClick={() => { void loadLocal(folder) }}
                >
                  {folder}
                </button>
              ))}
              <button
                type="button"
                className="wgFolderChip"
                disabled={disabled || localBusy}
                onClick={() => { void loadLocal('') }}
              >
                {t('config.ws.folderHome')}
              </button>
            </div>
          )}
          <div className="wgFolderBar">
            <input
              className="wgRenameInput wgConfigMono"
              value={localInput}
              aria-label={t('config.ws.folder')}
              placeholder={t('config.ws.folderPathPlaceholder')}
              onChange={(e) => { onParent?.(''); setLocalInput(e.target.value) }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                void loadLocal(localInput)
              }}
            />
            <Button variant="outline" disabled={disabled || localBusy} onClick={() => { void loadLocal(localInput) }}>
              {t('config.ws.folderGo')}
            </Button>
            <Button
              variant="outline"
              disabled={disabled || localBusy || localParent === null}
              onClick={() => { if (localParent !== null) void loadLocal(localParent) }}
            >
              {t('config.ws.folderUp')}
            </Button>
          </div>
          <div className="wgFolderList" role="listbox" aria-label={t('config.ws.folderChildren')}>
            {localBusy && <div className="wgFolderState">{t('config.ws.folderLoading')}</div>}
            {!localBusy && localError === null && localPath !== '' && localEntries.length === 0 && (
              <div className="wgFolderState">{t('config.ws.folderNoChildren')}</div>
            )}
            {!localBusy && localError === null && localEntries.map(entry => {
              const child = joinSubpath(localPath, entry.name)
              return (
                <button
                  key={entry.name}
                  type="button"
                  className="wgFolderRow"
                  role="option"
                  aria-selected={child !== null && samePath(child, value)}
                  onClick={() => { if (child !== null) void loadLocal(child) }}
                >
                  <IconFolderCloseMedium />
                  <span className="wgFolderRowName">{entry.name}</span>
                  {child !== null && !asParent && isRegistered(child) && (
                    <span className="wgFolderTag">{t('config.ws.folderRegistered')}</span>
                  )}
                </button>
              )
            })}
          </div>
          {localError !== null && <div className="wgAddError" role="alert">{localError}</div>}
          {localTruncated && (
            <div className="wgFolderState">{t('config.ws.folderTruncated').replace('{n}', String(localEntries.length))}</div>
          )}
          <div className="wgFolderFoot">
            <span className="wgFolderChosen" title={localPath}>{localPath}</span>
            <Button variant="primary" disabled={disabled || localBusy || localPath === '' || localTaken || (!!onParent && localInput !== localPath)} onClick={chooseLocal}>
              {t('config.ws.folderUse')}
            </Button>
          </div>
          {localTaken && <div className="wgAddError" role="alert">{t('config.ws.pathDuplicate')}</div>}
        </>
      ) : (
        <>
          {profilesState === 'loading' && <div className="wgFolderState">{t('config.ws.folderLoading')}</div>}
          {profilesState === 'missing' && <div className="wgFolderState">{t('config.ws.folderNoSshPlugin')}</div>}
          {profilesState === 'ready' && profiles.length === 0 && remoteError === null && (
            <div className="wgFolderState">{t('config.ws.folderNoProfiles')}</div>
          )}
          {profilesState === 'ready' && profiles.length > 0 && (
            <>
              <div className="wgFolderChips" role="group" aria-label={t('config.ws.folderConnection')}>
                {profiles.map(profile => (
                  <button
                    key={profile.id}
                    type="button"
                    className={`wgFolderChip${profile.id === profileId ? ' wgFolderChipActive' : ''}`}
                    title={`${profile.user}@${profile.host}`}
                    aria-pressed={profile.id === profileId}
                    disabled={disabled || remoteBusy}
                    onClick={() => { setProfileId(profile.id); void loadRemote(profile.id, '') }}
                  >
                    {profile.name}
                  </button>
                ))}
              </div>
              <div className="wgFolderBar">
                <input
                  className="wgRenameInput wgConfigMono"
                  value={remoteInput}
                  aria-label={t('config.ws.folder')}
                  placeholder={t('config.ws.folderPathPlaceholder')}
                  onChange={(e) => { onParent?.(''); setRemoteInput(e.target.value) }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return
                    e.preventDefault()
                    void loadRemote(profileId, remoteInput)
                  }}
                />
                <Button variant="outline" disabled={disabled || remoteBusy} onClick={() => { void loadRemote(profileId, remoteInput) }}>
                  {t('config.ws.folderGo')}
                </Button>
                <Button
                  variant="outline"
                  disabled={disabled || remoteBusy || remoteUp === null}
                  onClick={() => { if (remoteUp !== null) void loadRemote(profileId, remoteUp) }}
                >
                  {t('config.ws.folderUp')}
                </Button>
              </div>
              <div className="wgFolderList" role="listbox" aria-label={t('config.ws.folderChildren')}>
                {remoteBusy && <div className="wgFolderState">{t('config.ws.folderLoading')}</div>}
                {!remoteBusy && remoteError === null && remotePath !== '' && remoteEntries.length === 0 && (
                  <div className="wgFolderState">{t('config.ws.folderNoChildren')}</div>
                )}
                {!remoteBusy && remoteError === null && remoteEntries.map(entry => (
                  <button
                    key={entry.name}
                    type="button"
                    className="wgFolderRow"
                    role="option"
                    aria-selected={false}
                    onClick={() => { void loadRemote(profileId, remoteDirJoin(remotePath, entry.name)) }}
                  >
                    <IconFolderCloseMedium />
                    <span className="wgFolderRowName">{entry.name}</span>
                  </button>
                ))}
              </div>
              {!onParent && <div className="wgFolderState">{t('config.ws.folderRemoteHint')}</div>}
              <div className="wgFolderFoot">
                <span className="wgFolderChosen" title={remotePath}>{remotePath}</span>
                <Button
                  variant="primary"
                  disabled={disabled || remoteBusy || registering || remotePath === '' || (!!onParent && remoteInput !== remotePath)}
                  onClick={() => { void chooseRemote() }}
                >
                  {registering ? t('config.ws.folderRegistering') : t('config.ws.folderUse')}
                </Button>
              </div>
            </>
          )}
          {remoteError !== null && <div className="wgAddError" role="alert">{remoteError}</div>}
        </>
      )}

      {!onParent && <div className="wgFolderPicked">
        <span className="wgFolderChosen" title={value}>
          {value === '' ? t('config.ws.folderEmpty') : t('config.ws.folderPicked').replace('{path}', value)}
        </span>
        {value !== '' && (
          <button type="button" className="wgSmallAction" disabled={disabled} onClick={() => { onChange('') }}>
            {t('config.ws.folderClear')}
          </button>
        )}
      </div>}
    </div>
  )
}
