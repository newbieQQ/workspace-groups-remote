import { EventEmitter } from 'node:events'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CloneError, repoNameFromUrl, resolveCloneTarget, runGitClone } from '../src/workspace/clone/host-clone.ts'

interface FakeChild extends EventEmitter {
  stdout: EventEmitter
  stderr: EventEmitter
  kill: () => boolean
}

function fakeChild(): FakeChild {
  const child = new EventEmitter() as FakeChild
  child.stdout = new EventEmitter()
  child.stderr = new EventEmitter()
  child.kill = vi.fn(() => true)
  return child
}

function fakeSpawn(play: (child: FakeChild) => void) {
  const calls: { command: string; args: readonly string[]; options: Record<string, any> }[] = []
  const impl = ((command: string, args: readonly string[], options: Record<string, any>) => {
    calls.push({ command, args, options })
    const child = fakeChild()
    queueMicrotask(() => { play(child) })
    return child
  }) as unknown as typeof import('node:child_process').spawn
  return { impl, calls }
}

afterEach(() => { vi.useRealTimers() })

describe('repository name', () => {
  it('takes the last segment without the .git suffix', () => {
    expect(repoNameFromUrl('https://example.com/owner/repo.git')).toBe('repo')
    expect(repoNameFromUrl('https://example.com/owner/repo/')).toBe('repo')
    expect(repoNameFromUrl('git@example.com:owner/repo.git')).toBe('repo')
    expect(repoNameFromUrl('ssh://git@example.com:22/owner/repo')).toBe('repo')
    expect(repoNameFromUrl('https://example.com/owner/repo.git?ref=main')).toBe('repo')
  })
})

describe('clone target validation', () => {
  it('accepts an existing parent and points at the new directory', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wg-clone-'))
    const target = await resolveCloneTarget({ url: 'https://example.com/owner/repo.git', dir })
    expect(target).toEqual({ url: 'https://example.com/owner/repo.git', dir, target: join(dir, 'repo') })
  })

  it('rejects a URL that is not a Git remote', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wg-clone-'))
    await expect(resolveCloneTarget({ url: 'C:\\temp\\repo', dir })).rejects.toMatchObject({ status: 400 })
    await expect(resolveCloneTarget({ url: 'ext::sh -c whoami', dir })).rejects.toMatchObject({ status: 400 })
    await expect(resolveCloneTarget({ url: '', dir })).rejects.toMatchObject({ status: 400 })
  })

  it('rejects a missing, relative or non-directory parent', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wg-clone-'))
    const file = join(dir, 'file.txt')
    await writeFile(file, 'x')
    const url = 'https://example.com/owner/repo.git'
    await expect(resolveCloneTarget({ url, dir: 'relative' })).rejects.toMatchObject({ status: 400 })
    await expect(resolveCloneTarget({ url, dir: join(dir, 'missing') })).rejects.toMatchObject({ status: 400 })
    await expect(resolveCloneTarget({ url, dir: file })).rejects.toMatchObject({ status: 400 })
    await expect(resolveCloneTarget(null)).rejects.toBeInstanceOf(CloneError)
  })

  it('refuses an existing target instead of writing into it', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wg-clone-'))
    await mkdir(join(dir, 'repo'))
    await expect(resolveCloneTarget({ url: 'https://example.com/owner/repo.git', dir }))
      .rejects.toMatchObject({ status: 409 })
  })
})

describe('git clone process', () => {
  const url = 'https://example.com/owner/repo.git'
  const dir = 'C:\\code'
  const target = 'C:\\code\\repo'

  it('runs git without a shell and resolves on exit 0', async () => {
    const { impl, calls } = fakeSpawn(child => { child.emit('close', 0) })
    await expect(runGitClone(url, dir, target, impl)).resolves.toBeUndefined()
    expect(calls).toHaveLength(1)
    expect(calls[0]!.command).toBe('git')
    expect(calls[0]!.args).toEqual(['clone', '--', url, target])
    expect(calls[0]!.options.cwd).toBe(dir)
    expect(calls[0]!.options.shell).toBeUndefined()
    expect(calls[0]!.options.env.GIT_TERMINAL_PROMPT).toBe('0')
  })

  it('reports the git output when the clone fails', async () => {
    const { impl } = fakeSpawn(child => {
      child.stderr.emit('data', Buffer.from('fatal: repository not found'))
      child.emit('close', 128)
    })
    await expect(runGitClone(url, dir, target, impl)).rejects.toThrow('fatal: repository not found')
  })

  it('reports a git that cannot be started', async () => {
    const { impl } = fakeSpawn(child => { child.emit('error', new Error('spawn git ENOENT')) })
    await expect(runGitClone(url, dir, target, impl)).rejects.toMatchObject({ status: 500 })
  })

  it('kills a clone that outlives the timeout', async () => {
    vi.useFakeTimers()
    const { impl } = fakeSpawn(() => { /* never exits */ })
    const running = runGitClone(url, dir, target, impl, 1000)
    const assertion = expect(running).rejects.toMatchObject({ status: 504 })
    await vi.advanceTimersByTimeAsync(1000)
    await assertion
  })
})
