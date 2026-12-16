import { resolve } from 'node:path'
import { expect, it, vi } from 'vitest'
import { folderPlan, prepareGroup, sameGroup, sameTarget } from '../src/workspace/config/folder-group.ts'
import { validateFoldersDocument } from '../src/workspace/folders/host-folders.ts'

const local = { path: '/dev' }
const cloud = { path: '/srv/my projects', profileId: 'ssh' }
const repo = 'git@github.com:team/api.git'
const fake = (commands: string[]): typeof fetch => async (url, init) => {
  const body = JSON.parse(String(init?.body ?? '{}'))
  const rpc = (extra: object) => Response.json({ ok: true, value: { ok: true, ...extra } })
  if (String(url).includes('/remote-hint?')) return Response.json({ remoteHint: false })
  switch (String(url).split('/').pop()) {
    case 'listWorkspaces': return rpc({ workspaces: [] })
    case 'clone': return Response.json({ ok: true, path: '/dev/api' })
    case 'remoteExec': commands.push(body.command); return rpc({})
    case 'createRemoteWorkspace': return rpc({ workspaceId: 'remote', mirrorPath: resolve('mirror/api'), workspace: { id: 'record' } })
    default: throw new Error(String(url))
  }
}
it('parses one input and scopes duplicates to the connection', () => {
  expect(folderPlan(repo, cloud).target).toBe('/srv/my projects/api')
  expect(sameTarget(folderPlan('Api', { path: 'C:/DEV' }), folderPlan(repo, { path: 'c:/dev' }))).toBe(true)
  expect(sameTarget(folderPlan(repo, cloud), folderPlan(repo, { ...cloud, profileId: 'b' }))).toBe(false)
  for (const bad of ['..', 'a/b', 'https://', 'git@host:team/..']) expect(() => folderPlan(bad, local)).toThrow()
})
it('validates the mixed group against the host schema and resumes a failed registration', async () => {
  const plans = [folderPlan('client', local), folderPlan(repo, cloud)]
  const mkdir = vi.fn(async () => '/dev/client')
  const register = vi.fn(async () => ({ workspaceId: 'base' })).mockRejectedValueOnce(new Error('offline'))
  const commands: string[] = []
  const go = () => prepareGroup({ name: 'Combined', plans, root: 1 }, '/mirror', mkdir, register, fake(commands))
  await expect(go()).rejects.toThrow('offline')
  const result = await go()
  expect(await go()).toEqual(result)
  expect(mkdir).toHaveBeenCalledTimes(1)
  expect(commands).toHaveLength(1)
  expect(commands[0]).toContain("git clone -- 'git@github.com:team/api.git' '/srv/my projects/api'")
  expect(result.sessionRoot.workspaceId).toBe('remote')
  const doc = validateFoldersDocument({ version: 1, workspaces: { [result.owner.workspaceId]: result.entry } })
  expect(sameGroup(doc.workspaces.base!, result.entry)).toBe(true)
  expect(sameGroup(doc.workspaces.base!, { ...result.entry, root: '/changed' })).toBe(false)
  expect(doc.workspaces.base?.root).toBe(resolve('mirror/api'))
  expect(doc.workspaces.base?.members?.[0]?.remotePath).toBe('/srv/my projects/api')
})
it('creates a remote base and clones a local member without registering a parent', async () => {
  const commands: string[] = []
  const register = vi.fn(async () => ({ workspaceId: 'local' }))
  const plans = [folderPlan('api', cloud), folderPlan(repo, local)]
  const result = await prepareGroup({ name: 'Pair', plans, root: 0 }, '/mirror', vi.fn(), register, fake(commands))
  expect(commands).toEqual(["mkdir -- '/srv/my projects/api'"])
  expect(register).toHaveBeenCalledExactlyOnceWith({ path: '/dev/api' })
  expect(result.entry.root).toBeUndefined()
  expect(result.sessionRoot).toEqual(result.owner)
})
