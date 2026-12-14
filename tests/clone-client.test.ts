import { describe, expect, it } from 'vitest'
import { cloneWorkspaceRepository } from '../src/workspace/directories/folder-directory.ts'

interface Call { url: string; body: unknown }

function fakeFetch(handler: (url: string) => Response) {
  const calls: Call[] = []
  const impl = (async (input: unknown, init?: { body?: unknown }) => {
    const url = String(input)
    calls.push({ url, body: init?.body === undefined ? undefined : JSON.parse(String(init.body)) })
    return handler(url)
  }) as unknown as typeof fetch
  return { impl, calls }
}

const json = (value: unknown, status = 200): Response =>
  new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })
const envelope = (value: unknown): Response => json({ ok: true, value })
const noSshPlugin = (url: string): Response | null =>
  url === '/remote-ssh/api/listWorkspaces' ? new Response('not found', { status: 404 }) : null

describe('cloneWorkspaceRepository', () => {
  it('clones a local parent through the host route', async () => {
    const { impl, calls } = fakeFetch((url) => {
      const missing = noSshPlugin(url)
      if (missing) return missing
      if (url.startsWith('/workspace-groups/remote-hint')) return json({ remoteHint: false })
      if (url === '/workspace-groups/clone') return json({ ok: true, path: 'C:\\code\\repo' })
      throw new Error(`unexpected ${url}`)
    })
    await expect(cloneWorkspaceRepository('C:\\code', 'https://example.com/owner/repo.git', null, impl))
      .resolves.toEqual({ path: 'C:\\code\\repo', remote: false })
    expect(calls.at(-1)).toEqual({
      url: '/workspace-groups/clone',
      body: { url: 'https://example.com/owner/repo.git', dir: 'C:\\code' },
    })
  })

  it('surfaces the refusal text of the host route', async () => {
    const { impl } = fakeFetch((url) => {
      const missing = noSshPlugin(url)
      if (missing) return missing
      if (url.startsWith('/workspace-groups/remote-hint')) return json({ remoteHint: false })
      if (url === '/workspace-groups/clone') return new Response('workspace-groups: the target already exists: C:\\code\\repo', { status: 409 })
      throw new Error(`unexpected ${url}`)
    })
    await expect(cloneWorkspaceRepository('C:\\code', 'https://example.com/owner/repo.git', null, impl))
      .rejects.toThrow('the target already exists')
  })

  it('rejects a value that is not a Git remote before any request', async () => {
    const { impl, calls } = fakeFetch(() => { throw new Error('no request expected') })
    await expect(cloneWorkspaceRepository('C:\\code', 'C:\\temp\\repo', null, impl)).rejects.toThrow('Not a valid Git URL')
    expect(calls).toEqual([])
  })

  it('clones a cloud parent on the remote and registers the clone', async () => {
    const { impl, calls } = fakeFetch((url) => {
      if (url === '/remote-ssh/api/listWorkspaces') {
        return envelope({ ok: true, workspaces: [{ id: 'rec-1', mirrorPath: 'C:\\mirror\\proj', remotePath: '/srv/proj', profileId: 'p1', shellWorkspaceId: 'ws-1' }] })
      }
      if (url === '/remote-ssh/api/remoteExec') return envelope({ ok: true, stdout: '' })
      if (url === '/remote-ssh/api/createRemoteWorkspace') {
        return envelope({ ok: true, workspaceId: 'ws-2', mirrorPath: 'C:\\mirror\\repo', workspace: { id: 'rec-2', remotePath: '/srv/proj/repo', profileId: 'p1', title: 'repo' }, reused: false })
      }
      throw new Error(`unexpected ${url}`)
    })
    await expect(cloneWorkspaceRepository('C:\\mirror\\proj', 'git@example.com:owner/repo.git', 'C:\\mirror', impl))
      .resolves.toEqual({ path: 'C:\\mirror\\repo', remote: true })
    expect(calls[1]).toEqual({
      url: '/remote-ssh/api/remoteExec',
      body: { profileId: 'p1', command: "git clone -- 'git@example.com:owner/repo.git' '/srv/proj/repo'" },
    })
    expect(calls[2]).toEqual({
      url: '/remote-ssh/api/createRemoteWorkspace',
      body: { profileId: 'p1', remotePath: '/srv/proj/repo' },
    })
  })

  it('stops at the remote clone when git on the remote fails', async () => {
    const { impl, calls } = fakeFetch((url) => {
      if (url === '/remote-ssh/api/listWorkspaces') {
        return envelope({ ok: true, workspaces: [{ id: 'rec-1', mirrorPath: 'C:\\mirror\\proj', remotePath: '/srv/proj', profileId: 'p1', shellWorkspaceId: 'ws-1' }] })
      }
      if (url === '/remote-ssh/api/remoteExec') return envelope({ ok: false, stderr: 'fatal: destination path already exists' })
      throw new Error(`unexpected ${url}`)
    })
    await expect(cloneWorkspaceRepository('C:\\mirror\\proj', 'https://example.com/owner/repo.git', 'C:\\mirror', impl))
      .rejects.toThrow('destination path already exists')
    expect(calls).toHaveLength(2)
  })
})
