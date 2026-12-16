import { object } from '../../shared/json.ts'
import { remoteFolderWorkspace, cloneRemoteChild } from '../../ssh/adapter/directories.ts'
import { joinSubpath } from '../folders/folders.ts'
import { validateFolderName } from '../directories/name.ts'

/** https://, ssh:// or scp-style Git remote that carries an owner/repo path. */
export const GIT_URL_SHAPE = /^(?:https?:\/\/|ssh:\/\/|git@)[^\s]+\/[^\s]+$/i

/** Last path segment of a Git remote, without the `.git` suffix. */
export function gitRepoName(url: string): string {
  const base = url.trim().split(/[?#]/u)[0] ?? ''
  return base.replace(/\/+$/u, '').replace(/\.git$/iu, '').split(/[/:]/u).pop() ?? ''
}

/** Longest a clone request waits: the host kills `git clone` after 10 minutes. */
const CLONE_TIMEOUT_MS = 10 * 60 * 1000 + 30_000

/**
 * Clone `url` into a new `<parent>/<repo name>` directory and return the path
 * the workspace gets. A local parent goes through the plugin's own host route
 * (`git clone` without a shell); a cloud parent is cloned on the remote through
 * the SSH plugin and registered there, so the clone is a real remote workspace.
 * @param parent - folder the user picked (local directory or cloud mirror root).
 * @param url - Git remote to clone.
 * @param remoteBase - remote mirror base from the folders snapshot.
 * @param fetchImpl - fetch implementation (tests inject one).
 */
export async function cloneWorkspaceRepository(
  parent: string, url: string, remoteBase: string | null, fetchImpl: typeof fetch = fetch,
): Promise<{ path: string; remote: boolean }> {
  const remoteUrl = url.trim()
  if (!GIT_URL_SHAPE.test(remoteUrl)) throw new Error('Not a valid Git URL')
  const name = validateFolderName(gitRepoName(remoteUrl))
  if (joinSubpath(parent, name) === null) throw new Error('Invalid folder name')
  const remote = await remoteFolderWorkspace(parent, remoteBase, fetchImpl)
  if (!remote) {
    const response = await fetchImpl('/workspace-groups/clone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: remoteUrl, dir: parent }),
      cache: 'no-store',
      signal: AbortSignal.timeout(CLONE_TIMEOUT_MS),
    })
    if (!response.ok) throw new Error((await response.text()).trim() || `Clone failed: HTTP ${response.status}`)
    const body = object(await response.json())
    if (body?.ok !== true || typeof body.path !== 'string' || body.path === '') throw new Error('Invalid clone response')
    return { path: body.path, remote: false }
  }
  return cloneRemoteChild(parent, remote, name, remoteUrl, fetchImpl)
}
