/** Manage existing workspace folders using the same source list and picker as creation. */
import { useEffect, useRef, useState } from 'react'
import {
  Button,
  IconFolderCloseMedium,
  IconFolderOpenOutlineRegular,
  IconTrashOutlineRegular,
  Modal,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { WorkspaceView } from '@deepseek-ai/dsh-api-workspace-controller/client'
import { effectiveFolders, memberOf, rootOf, samePath, type WorkspaceFolderEntry } from './folders.ts'
import type { GroupsBrowserProps } from '../ui/contract.ts'
import { folderLabel } from '../sidebar/tree.ts'
import { FolderPicker } from '../directories/FolderPicker.tsx'
import { subfolderOf } from '../../ssh/adapter/remote-paths.ts'

export function FoldersDialog({ workspace, entry, t, busy, canOpen, remote, ownerRemotePath, ownerProfileId, workspacePaths, startPath, knownWorkspaceIds, initialRemovePath, onClose, onBuildFarm, onAddFolder, onAddRemote, onAddSubpath, onSetRoot, onRemove, onOpenFolder }: {
  workspace: WorkspaceView
  entry: WorkspaceFolderEntry | undefined
  t: GroupsBrowserProps['t']
  busy: boolean
  canOpen: boolean
  /** Remote (mirror-backed) workspace: extra folders can also be typed subpaths. */
  remote: boolean
  /** Remote root of a cloud owner, so a browsed subdirectory joins as a subfolder. */
  ownerRemotePath: string | null
  ownerProfileId?: string
  workspacePaths: readonly string[]
  startPath: string
  /** Live workspace ids, so a member whose workspace is gone can say so. */
  knownWorkspaceIds: readonly string[]
  /** Sidebar removal opens this same confirmation instead of bypassing it. */
  initialRemovePath?: string | null
  onClose: () => void
  /**
   * Gather this project's folders into one link directory and register it as a
   * workspace, so a single session can read and write all of them.
   */
  onBuildFarm: () => void
  /** Pick any directory (local or an already-mirrored cloud folder). */
  onAddFolder: (path: string) => Promise<boolean>
  /** Register one cloud folder: returns true once it is stored. */
  onAddRemote: (profileId: string, remotePath: string) => Promise<boolean>
  onAddSubpath: (relative: string) => Promise<boolean>
  onSetRoot: (path: string) => void
  onRemove: (path: string, deleteRecord: boolean) => void
  onOpenFolder: (path: string) => void
}) {
  const folders = effectiveFolders(workspace.path, entry)
  const root = rootOf(workspace.path, entry)
  // All members keep their workspace when detached, including local members.
  const [confirmRemovePath, setConfirmRemovePath] = useState<string | null>(initialRemovePath ?? null)
  const [confirmFarm, setConfirmFarm] = useState(false)
  const farmConfirmation = useRef(false)
  useEffect(() => { setConfirmRemovePath(initialRemovePath ?? null) }, [initialRemovePath])
  const [adding, setAdding] = useState(false)
  const [choice, setChoice] = useState<{ path: string; profile?: string | undefined; label?: string | undefined }>()
  const [subpath, setSubpath] = useState('')
  const [independent, setIndependent] = useState(false)
  const knownIds = new Set(knownWorkspaceIds)
  const relative = choice?.profile && choice.profile === ownerProfileId && remote ? subfolderOf(ownerRemotePath, choice.path) : null
  const reset = () => { setAdding(false); setChoice(undefined); setSubpath(''); setIndependent(false) }
  const attach = async () => {
    if (busy || !choice || relative === '') return
    const ok = !choice.profile ? await onAddFolder(choice.path)
      : relative !== null && !independent ? await onAddSubpath(relative)
      : await onAddRemote(choice.profile, choice.path)
    if (ok) reset()
  }
  const extraFolders = folders.length > 1
  // A cloud project's directory is a generated mirror id, so the header names the
  // place a human recognises: the remote root, when we managed to read it.
  const ownerPath = remote ? (ownerRemotePath ?? workspace.path) : workspace.path
  return (
    <Modal
      open className="wgConfigDialog" contentClassName="wgConfigContent"
      onClose={onClose}
      closeLabel={t('close')}
      title={t('folder.title')}
      footer={(
        <Button variant="primary" onClick={onClose}>{t('folder.done')}</Button>
      )}
    >
      <div className="wgConfigView wgManageFolders">
        <section className="wgConfigField">
          <div className="wgConfigLabel"><span>{t('config.ws.sources')}</span><span className="wgConfigLabelHint" title={workspace.title}>{workspace.title}</span></div>
          <div className="wgSourceList" role="list" aria-label={t('folder.listAria')}>
            {folders.map((path, index) => {
              const isBase = index === 0
              const isRoot = samePath(path, root)
              const member = memberOf(entry, path)
              // A cloud member's directory is a generated mirror id, so the dialog
              // names it by its remote path/title, exactly like the sidebar row does.
              // The base folder is named by the workspace title for the same reason.
              const label = isBase
                ? workspace.title
                : member?.kind === 'remote'
                  ? (member.title ?? folderLabel(member.remotePath ?? path))
                  : folderLabel(path)
              const displayPath = member === undefined
                ? (isBase ? ownerPath : path)
                : (member.remotePath ?? member.path)
              // A member whose own workspace disappeared (deleted outside this
              // overlay, or an SSH record the plugin dropped) keeps its row so the
              // user can still remove it, but says that it cannot run sessions.
              const memberGone = member !== undefined && !knownIds.has(member.workspaceId)
              const canDeleteRecord = member?.kind === 'remote' && member.recordId !== undefined && member.recordId !== ''
              return (
                <div key={path}>
                <div className="wgSourceRow" role="listitem">
                  <IconFolderCloseMedium />
                  <div className="wgSourceName"><strong title={label}>{label}</strong>
                    <small title={displayPath}>{isBase ? t('folder.base') + ' · ' : ''}{t((member ? member.kind === 'remote' : remote) ? 'folder.cloudTag' : 'folder.localTag')} · {displayPath}</small>
                    {memberGone && <small className="wgAddError" role="alert">{t('folder.memberMissing')}</small>}
                  </div>
                  <button type="button" className="wgSmallAction" aria-pressed={isRoot} disabled={busy || isRoot} onClick={() => onSetRoot(path)}>{t(isRoot ? 'folder.rootBadge' : 'folder.setRoot')}</button>
                  <span className="wgManageActions">
                    {canOpen && (
                      <button
                        type="button"
                        className="wgIconButton"
                        aria-label={`${t('workspace.openInFolder')} ${label}`}
                        onClick={() => { onOpenFolder(path) }}
                      >
                        <IconFolderOpenOutlineRegular size={16} />
                      </button>
                    )}
                    {!isBase && (
                      <button
                        type="button"
                        className="wgIconButton"
                        aria-label={`${t('folder.remove')} ${label}`}
                        onClick={() => {
                          // Detaching exposes the backing workspace as its own row.
                          if (member !== undefined) setConfirmRemovePath(path)
                          else onRemove(path, false)
                        }}
                      >
                        <IconTrashOutlineRegular />
                      </button>
                    )}
                  </span>
                </div>
                {confirmRemovePath === path && (
                  <div className="wgFolderConfirm" role="alert">
                    <span className="wgFolderConfirmText">{t(memberGone ? 'folder.removeMissingPrompt' : 'folder.removeMemberPrompt')}</span>
                    {canDeleteRecord && <span className="wgFolderConfirmText">{t('folder.removeRemotePrompt')}</span>}
                    <span className="wgFolderConfirmActions">
                      {canDeleteRecord && <button
                        type="button"
                        className="wgFolderConfirmButton"
                        data-tone="danger"
                        onClick={() => { setConfirmRemovePath(null); onRemove(path, true) }}
                      >
                        {t('folder.removeRemoteDelete')}
                      </button>}
                      <button
                        type="button"
                        className="wgFolderConfirmButton"
                        onClick={() => { setConfirmRemovePath(null); onRemove(path, false) }}
                      >
                        {t('folder.removeRemoteOnly')}
                      </button>
                      <button
                        type="button"
                        className="wgFolderConfirmButton"
                        onClick={() => { setConfirmRemovePath(null) }}
                      >
                        {t('cancel')}
                      </button>
                    </span>
                  </div>
                )}
                </div>
              )
            })}
            <button type="button" className="wgSourceAdd" aria-expanded={adding} disabled={busy} onClick={() => adding ? reset() : setAdding(true)}>＋ {t('folder.add')}</button>
          </div>
        </section>
        {adding && <section className="wgConfigField wgSourceForm">
          <FolderPicker asParent value={choice?.path ?? ''} onChange={path => setChoice({ path })}
            onParent={(path, profile, label) => { setChoice(path ? { path, profile, label } : undefined); setIndependent(false) }}
            workspacePaths={workspacePaths} startPath={startPath} disabled={busy} t={t} />
          {relative === '' && <span role="alert" className="wgAddError">{t('folder.alreadyRoot')}</span>}
          {relative && <label className="wgConfigHint"><input type="checkbox" checked={independent} onChange={e => setIndependent(e.target.checked)} /> {t('folder.addKindWorkspace')}</label>}
          {choice?.profile && <span className="wgConfigHint">{t(relative !== null && !independent ? 'folder.cloudNoteSubfolder' : 'folder.cloudNote')}</span>}
          <div className="wgConfigFoot">
            <span className="wgConfigHint">{choice && [choice.label, choice.path].filter(Boolean).join(' · ')}</span><span className="wgConfigSpacer" />
            <Button variant="outline" disabled={busy} onClick={reset}>{t('cancel')}</Button>
            <Button variant="primary" disabled={busy || !choice || relative === ''} onClick={() => void attach()}>{t('folder.add')}</Button>
          </div>
          {remote && <details><summary>{t('folder.addKindSubfolder')}</summary>
            <div className="wgConfigFoot"><input className="wgRenameInput" aria-label={t('folder.subpathLabel')} placeholder={t('folder.subpathPlaceholder')} value={subpath} disabled={busy} onChange={e => setSubpath(e.target.value)} />
              <Button variant="outline" disabled={busy || !subpath.trim()} onClick={async () => { if (await onAddSubpath(subpath.trim())) reset() }}>{t('folder.createAndAdd')}</Button></div>
          </details>}
        </section>}
        {extraFolders && (
          <section className="wgConfigField">
            <div className="wgConfigLabel">{t('folder.mergeTitle')}</div>
            {/* A session's file scope is its workspace directory, so folders in
                different places are unreachable from one session. A farm puts
                them side by side as links; nothing is copied or moved. */}
            <button type="button" className="wgSourceAdd wgManageFarm" disabled={busy} onClick={() => { farmConfirmation.current = true; setConfirmFarm(true) }}>
              <span className="wgFolderPickPlus" aria-hidden>⇄</span>
              <span>{t('folder.mergeAction')}</span>
            </button>
            <p className="wgConfigHint">{t('folder.mergeHint')}</p>
            {confirmFarm && (
              <div className="wgFolderConfirm" role="alert">
                <span className="wgFolderConfirmText">{t('folder.mergeConfirm')}</span>
                <span className="wgFolderConfirmActions">
                  <button type="button" className="wgFolderConfirmButton" disabled={busy}
                    onClick={() => {
                      if (!farmConfirmation.current || busy) return
                      farmConfirmation.current = false
                      setConfirmFarm(false)
                      onBuildFarm()
                    }}>
                    {t('folder.mergeAction')}
                  </button>
                  <button type="button" className="wgFolderConfirmButton" disabled={busy}
                    onClick={() => { farmConfirmation.current = false; setConfirmFarm(false) }}>{t('cancel')}</button>
                </span>
              </div>
            )}
          </section>
        )}
      </div>
    </Modal>
  )
}
