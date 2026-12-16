import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { apply } from '../src/index.ts'
import type { GroupsContext, GroupsWebRoute } from '../src/shared/context-types.ts'
import { BACKUP_SUFFIX } from '../src/workspace/upgrade.ts'

let home: string
const routes = new Map<string, GroupsWebRoute>()
const file = (name: string) => join(home, `workspace-groups.${name}.json`)
beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), 'wg-upgrade-'))
  vi.stubEnv('DSH_HOME', home)
  apply({ effect: (start: () => void) => start(), webServer: { register(route: GroupsWebRoute) {
    routes.set(route.path, route)
    return () => routes.delete(route.path)
  } } } as unknown as GroupsContext)
})
afterEach(async () => {
  vi.unstubAllEnvs()
  routes.clear()
  await rm(home, { recursive: true, force: true })
})

async function request(name: string, body?: unknown) {
  const req = Readable.from([JSON.stringify(body) ?? '']) as IncomingMessage
  req.method = body === undefined ? 'GET' : 'PUT'
  let status = 0
  let text = ''
  const res = { writeHead(code: number) { status = code }, end(value: string) { text = value } } as unknown as ServerResponse
  await routes.get(`/workspace-groups/${name}`)!.handler(req, res)
  return { status, text }
}

it('keeps legacy paths, roots and remote members across a new group and subsequent saves', async () => {
  const path = join(home, 'old')
  const old = { folders: [path], root: path, members: [{ path: join(home, 'mirror'), workspaceId: 'child', kind: 'remote', profileId: 'ssh', remotePath: '/srv', recordId: 'r' }] }
  const raw = JSON.stringify({ version: 1, workspaces: { base: old } })
  const dest = file('folders')
  await writeFile(dest, raw)
  const current = JSON.parse((await request('folders')).text)
  expect(current.revision).toBe(0)
  await expect(readFile(dest + BACKUP_SUFFIX)).rejects.toMatchObject({ code: 'ENOENT' })
  current.workspaces.group = { folders: [], members: [{ kind: 'local', workspaceId: 'other', path: join(home, 'new') }] }
  const saved = await request('folders', current)
  expect(saved.status).toBe(200)
  expect((await request('folders', current)).status).toBe(409)
  expect((await request('folders', JSON.parse(saved.text))).status).toBe(200)
  expect(JSON.parse(await readFile(dest, 'utf8'))).toMatchObject({ revision: 2, workspaces: { base: old } })
  expect(await readFile(dest + BACKUP_SUFFIX, 'utf8')).toBe(raw)
})
it('upgrades v1 tabs preserving session IDs and keeps manual assignments and original files', async () => {
  const tabs = { version: 1, order: 2, tabs: [{ sessionId: 'original', order: 1 }] }
  const manual = { categories: ['demo'], assignments: { base: 'demo' }, workspaceOrder: { demo: ['base'] } }
  await writeFile(file('tabs'), JSON.stringify(tabs))
  await writeFile(file('manual'), JSON.stringify(manual))
  const current = JSON.parse((await request('tabs')).text)
  expect(current.tabs).toEqual(tabs.tabs)
  expect((await request('tabs', { ...current, order: 3 })).status).toBe(200)
  expect(JSON.parse(await readFile(file('tabs'), 'utf8'))).toMatchObject({ version: 2, tabs: tabs.tabs })
  expect((await request('manual', manual)).status).toBe(200)
  expect(JSON.parse(await readFile(file('manual'), 'utf8'))).toMatchObject({ ...manual, revision: 1 })
  expect(await readFile(file('tabs') + BACKUP_SUFFIX, 'utf8')).toBe(JSON.stringify(tabs))
  expect(await readFile(file('manual') + BACKUP_SUFFIX, 'utf8')).toBe(JSON.stringify(manual))
})
it('refuses to overwrite corrupt or unsupported sidecars', async () => {
  for (const [name, body] of Object.entries({ manual: { categories: [], assignments: {} }, folders: { version: 1, workspaces: {} }, tabs: { order: 1, tabs: [] } })) {
    const raw = name === 'manual' ? '{' : JSON.stringify({ ...body, version: 99 })
    await writeFile(file(name), raw)
    expect((await request(name, body)).status).toBe(500)
    expect(await readFile(file(name), 'utf8')).toBe(raw)
  }
  expect((await request('folders')).status).toBe(500)
})
