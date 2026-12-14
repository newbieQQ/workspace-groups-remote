/**
 * `git clone` behind the config page's "clone from a Git repository" field.
 *
 * The browser sends the repository URL and the parent folder the user picked;
 * the host derives the target itself (`<dir>/<repo name>`) and runs `git clone`
 * without a shell, so nothing in the request can turn into a command. An
 * existing target is refused instead of written into.
 */
import { spawn } from 'node:child_process'
import { stat } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'
import { hasRemoteMarkerHint } from '../folders/host-folders.ts'

/** https://, ssh:// or scp-style Git remote that carries an owner/repo path. */
const GIT_SHAPE = /^(?:https?:\/\/|ssh:\/\/|git@)[^\s]+\/[^\s]+$/i

/** Longest URL accepted (a Git remote is far shorter than this). */
const MAX_URL_LENGTH = 2048

/** Longest a clone may run before the host kills it (large repositories). */
export const CLONE_TIMEOUT_MS = 10 * 60 * 1000

/** Cap on captured `git` output; only the tail is kept for the error message. */
const MAX_OUTPUT_CHARS = 16 * 1024

/** A clone refusal that maps to an HTTP status. */
export class CloneError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

/** Last path segment of a Git remote, without the `.git` suffix. */
export function repoNameFromUrl(url: string): string {
  const base = url.trim().split(/[?#]/u)[0] ?? ''
  return base.replace(/\/+$/u, '').replace(/\.git$/iu, '').split(/[/:]/u).pop() ?? ''
}

/** One directory name usable on every platform: no separators, no reserved characters. */
function isSafeFolderName(name: string): boolean {
  return name !== '' && name !== '.' && name !== '..' && !name.startsWith('-')
    && !/[\\/:\u0000-\u001f*?"<>|]/u.test(name)
}

/** A validated clone: what to run and where the repository will land. */
export interface CloneTarget {
  url: string
  dir: string
  target: string
}

/**
 * Validate a `{ url, dir }` request body and resolve the directory the clone
 * will create. Rejects with a `CloneError` (400 for bad input, 409 for a target
 * that exists or a parent that is a remote-ssh mirror).
 * @param raw - parsed request body.
 */
export async function resolveCloneTarget(raw: unknown): Promise<CloneTarget> {
  const source = typeof raw === 'object' && raw !== null && !Array.isArray(raw)
    ? raw as Record<string, unknown>
    : {}
  const url = typeof source.url === 'string' ? source.url.trim() : ''
  const dir = typeof source.dir === 'string' ? source.dir.trim() : ''
  if (url === '' || url.length > MAX_URL_LENGTH || !GIT_SHAPE.test(url)) {
    throw new CloneError(400, 'not a valid Git URL (expected https://, ssh:// or git@host:owner/repo.git)')
  }
  if (dir === '' || !isAbsolute(dir)) throw new CloneError(400, 'the parent folder must be an absolute path')
  let info
  try {
    info = await stat(dir)
  } catch {
    throw new CloneError(400, `the parent folder does not exist: ${dir}`)
  }
  if (!info.isDirectory()) throw new CloneError(400, `the parent folder is not a directory: ${dir}`)
  let remoteHint: boolean
  try {
    remoteHint = await hasRemoteMarkerHint(dir)
  } catch {
    throw new CloneError(500, 'failed to inspect the remote hint; refusing a local clone')
  }
  if (remoteHint) {
    throw new CloneError(409, 'the parent folder is a remote-ssh mirror; clone into the cloud folder from the remote side instead')
  }
  const name = repoNameFromUrl(url)
  if (!isSafeFolderName(name)) throw new CloneError(400, 'cannot derive a folder name from the Git URL')
  const target = join(dir, name)
  if (await stat(target).then(() => true, () => false)) {
    throw new CloneError(409, `the target already exists: ${target}`)
  }
  return { url, dir, target }
}

/**
 * Run `git clone -- <url> <target>` inside `dir` and resolve when it succeeds.
 * No shell is involved; the terminal prompt is disabled so a missing credential
 * fails instead of hanging, and the process is killed after `timeoutMs`.
 * @param url - validated Git remote.
 * @param dir - existing parent directory (the clone's working directory).
 * @param target - directory the clone creates; it must not exist yet.
 * @param spawnImpl - spawn implementation (tests inject one).
 * @param timeoutMs - how long the clone may run.
 */
export function runGitClone(
  url: string,
  dir: string,
  target: string,
  spawnImpl: typeof spawn = spawn,
  timeoutMs: number = CLONE_TIMEOUT_MS,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const child = spawnImpl('git', ['clone', '--', url, target], {
      cwd: dir,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    })
    let output = ''
    const collect = (chunk: unknown): void => {
      output = (output + String(chunk)).slice(-MAX_OUTPUT_CHARS)
    }
    child.stdout?.on('data', collect)
    child.stderr?.on('data', collect)
    let settled = false
    const settle = (finish: () => void): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      finish()
    }
    const timer = setTimeout(() => {
      settle(() => {
        child.kill()
        reject(new CloneError(504, `git clone timed out after ${Math.round(timeoutMs / 1000)}s; ${target} may be incomplete, remove it before retrying`))
      })
    }, timeoutMs)
    child.on('error', (error: Error) => {
      settle(() => { reject(new CloneError(500, `failed to run git: ${error.message}`)) })
    })
    child.on('close', (code: number | null) => {
      settle(() => {
        if (code === 0) resolve()
        else reject(new CloneError(400, `git clone failed (exit ${code ?? 'unknown'}): ${output.trim() || 'no output'}`))
      })
    })
  })
}
