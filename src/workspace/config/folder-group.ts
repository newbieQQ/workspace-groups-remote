import { createRemoteFolder, provisionRemoteDirectory, remoteFolderWorkspace } from '../../ssh/adapter/directories.ts'
import { cloneWorkspaceRepository, GIT_URL_SHAPE, gitRepoName } from '../clone/client.ts'
import { validateFolderName } from '../directories/name.ts'
import { addMember, samePath, setRoot, type FolderMember, type WorkspaceFolderEntry } from '../folders/folders.ts'
import { isWindowsStyle } from '../../shared/paths.ts'

export const GROUP_LIMIT = 17 // one base plus the host limit of 16 members
export interface ParentChoice { path: string; profileId?: string | undefined; label?: string | undefined }
export interface FolderPlan { parent: ParentChoice; name: string; target: string; gitUrl?: string }
export interface GroupRequest { name: string; categoryKey?: string | undefined; createCategory?: boolean; plans: readonly FolderPlan[]; root: number }

export function folderPlan(raw: string, parent: ParentChoice): FolderPlan {
  const value = raw.trim()
  const git = /^(?:https?:|ssh:|git@)/i.test(value)
  if (git && !GIT_URL_SHAPE.test(value)) throw new Error('git')
  const name = validateFolderName(git ? gitRepoName(value) : value)
  if (/[<>:"|?*]|[. ]$/u.test(name)) throw new Error('name')
  const separator = !parent.profileId && isWindowsStyle(parent.path) ? '\\' : '/'
  const target = parent.path.replace(/[\\/]+$/u, '') + separator + name
  return { parent, name, target, ...(git ? { gitUrl: value } : {}) }
}

export function sameTarget(a: FolderPlan, b: FolderPlan): boolean {
  return a.parent.profileId === b.parent.profileId && samePath(a.target, b.target)
}

interface Progress { path?: string; member?: FolderMember }
// Retry registration or saving without cloning or creating the same directory twice.
const progress = new WeakMap<FolderPlan, Progress>()
export function registeredId(plan: FolderPlan): string | undefined { return progress.get(plan)?.member?.workspaceId }
export function provisioned(plan: FolderPlan): boolean { return progress.has(plan) }

export async function prepareGroup(
  request: GroupRequest,
  remoteBase: string | null,
  mkdir: (parent: string, name: string) => Promise<string>,
  register: (input: { path: string }) => Promise<{ workspaceId: string }>,
  fetchImpl: typeof fetch = fetch,
) {
  const { plans, root } = request
  if (!plans[root] || plans.length > GROUP_LIMIT || plans.some((p, i) => !p.parent.path || plans.slice(0, i).some(q => sameTarget(p, q)))) throw new Error('Invalid folder group')
  const rows: FolderMember[] = []
  for (const plan of plans) {
    const state = progress.get(plan) ?? {}
    const { parent, name, target, gitUrl } = plan
    try {
      if (!state.member) {
        if (parent.profileId) {
          if (!state.path) {
            await provisionRemoteDirectory(parent.profileId, target, gitUrl, fetchImpl)
            state.path = target
            progress.set(plan, state)
          }
          const created = await createRemoteFolder(parent.profileId, target, undefined, fetchImpl)
          if (created.reused) throw new Error('SSH workspace already registered')
          state.member = { kind: 'remote', path: created.path, workspaceId: created.workspaceId, profileId: created.profileId,
            remotePath: created.remotePath, title: created.title, ...(created.recordId ? { recordId: created.recordId } : {}) }
        } else {
          if (!state.path) {
            if (await remoteFolderWorkspace(parent.path, remoteBase, fetchImpl)) throw new Error('Select the SSH connection in the cloud tab')
            state.path = gitUrl ? (await cloneWorkspaceRepository(parent.path, gitUrl, remoteBase, fetchImpl)).path : await mkdir(parent.path, name)
            progress.set(plan, state)
          }
          const created = await register({ path: state.path })
          state.member = { kind: 'local', path: state.path, workspaceId: created.workspaceId }
        }
      }
      const member = state.member
      if (rows.some(row => row.workspaceId === member.workspaceId || samePath(row.path, member.path))) throw new Error('Duplicate workspace')
      rows.push(member)
    } catch (error) {
      throw new Error(`${target} — ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const entry = rows.slice(1).reduce<WorkspaceFolderEntry>(addMember, { folders: [] })
  return { owner: rows[0]!, sessionRoot: rows[root]!, entry: setRoot(entry, rows[root]!.path) }
}

/** Host normalization can change property order after a successful write. */
export function sameGroup(a: WorkspaceFolderEntry, b: WorkspaceFolderEntry): boolean {
  const members = b.members ?? []
  return a.root === b.root && !a.folders.length && !b.folders.length
    && (a.members?.length ?? 0) === members.length
    && members.every((member, i) => {
      const saved = a.members?.[i]
      return saved?.workspaceId === member.workspaceId && saved.path === member.path && saved.kind === member.kind
        && saved.remotePath === member.remotePath && saved.profileId === member.profileId && saved.recordId === member.recordId
    })
}
