/** One directory operation for local DSH and optional remote-ssh workspaces.
 * Never send remote writes through the sidebar route: without its SSH interceptor
 * that route can create a LOCAL directory instead. Use the SSH-owned API instead.
 */
import { validateFolderName } from './name.ts'
export { validateFolderName }
import { joinSubpath } from '../folders/folders.ts'
import { object } from '../../shared/json.ts'
import { makeRemoteChild, remoteFolderWorkspace, type RemoteDirEntry } from '../../ssh/adapter/directories.ts'
export { remoteFolderWorkspace, listRemoteDirectory, remoteDirParent, remoteDirJoin, listRemoteProfiles, createRemoteFolder, deleteRemoteWorkspaceRecord, type RemoteFolderWorkspace, type RemoteDirEntry, type RemoteDirListing, type RemoteProfileSummary, type CreatedRemoteFolder } from '../../ssh/adapter/directories.ts'

/** One local directory and its child directories, as the inline folder browser needs them. */
export interface LocalDirListing {
  /** Absolute path that was listed. */
  path: string
  /** Parent directory, or null at a filesystem root. */
  parent: string | null
  /** Direct child directories. */
  entries: readonly RemoteDirEntry[]
  /** True when the folder holds more directories than the listing returned. */
  truncated: boolean
}

/**
 * List the child directories of one local folder through the plugin's own host
 * route (`GET /workspace-groups/list-dir`). Empty `path` lists the home directory.
 * @param path - absolute folder path.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export async function listLocalDirectory(path: string, fetchImpl: typeof fetch = fetch): Promise<LocalDirListing> {
  const response = await fetchImpl(`/workspace-groups/list-dir?path=${encodeURIComponent(path.trim())}`, {
    cache: 'no-store', signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error((await response.text()).trim() || `Cannot list folder: HTTP ${response.status}`)
  const body = object(await response.json())
  if (body?.ok !== true || typeof body.path !== 'string') throw new Error('Invalid directory listing response')
  const rows = Array.isArray(body.entries) ? body.entries : []
  const entries: RemoteDirEntry[] = []
  for (const raw of rows) {
    const row = object(raw)
    if (row === undefined || typeof row.name !== 'string' || row.name === '') continue
    // The host listing carries names and types only; a directory has no size.
    entries.push({ name: row.name, type: row.type === 'file' ? 'file' : 'directory', size: 0 })
  }
  return {
    path: body.path,
    parent: typeof body.parent === 'string' ? body.parent : null,
    entries,
    truncated: body.truncated === true,
  }
}

export async function createWorkspaceDirectory(
  parent: string, rawName: string, remoteBase: string | null,
  createLocal: (path: string, name: string) => Promise<string>, fetchImpl: typeof fetch = fetch,
): Promise<{ path: string; remote: boolean }> {
  const name = validateFolderName(rawName)
  const path = joinSubpath(parent, name)
  if (path === null) throw new Error('Invalid folder name')
  const remote = await remoteFolderWorkspace(parent, remoteBase, fetchImpl)
  if (!remote) return { path: await createLocal(parent, name), remote: false }
  await makeRemoteChild(parent, remote, name, fetchImpl)
  return { path, remote: true }
}

export { cloneWorkspaceRepository } from '../clone/client.ts'
