/**
 * Local directory listing for the config page's inline folder browser.
 *
 * Read-only: one level of directory NAMES under an absolute path (never file
 * contents), so the page can lay folders out flat instead of opening the
 * host's own directory dialog.
 */
import { readdir, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, resolve } from 'node:path'

/** Most entries one listing returns; a huge directory is reported as truncated. */
export const MAX_DIR_ENTRIES = 500

/** A listing refusal that maps to an HTTP status. */
export class DirError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

/** One child directory. */
export interface LocalDirEntry {
  name: string
  type: 'directory'
}

/** What the browser needs to show one folder. */
export interface LocalDirListing {
  /** Absolute, normalized path that was listed. */
  path: string
  /** Parent directory, or null at a filesystem root. */
  parent: string | null
  /** Direct child directories, sorted by name. */
  entries: LocalDirEntry[]
  /** True when more than {@link MAX_DIR_ENTRIES} directories exist. */
  truncated: boolean
}

const errorCode = (error: unknown): string =>
  typeof error === 'object' && error !== null && typeof (error as { code?: unknown }).code === 'string'
    ? (error as { code: string }).code
    : ''

/**
 * List the child directories of `raw` (an absolute path; empty or absent means
 * the home directory). Symlinks that point at directories are listed too.
 * @param raw - the `path` query parameter, or null when it is absent.
 */
export async function listLocalDirectories(raw: unknown): Promise<LocalDirListing> {
  const requested = typeof raw === 'string' ? raw.trim() : ''
  if (requested.length > 4096) throw new DirError(400, 'path is too long')
  if (requested !== '' && !isAbsolute(requested)) throw new DirError(400, 'path must be absolute')
  const target = resolve(requested === '' ? homedir() : requested)
  let info
  try {
    info = await stat(target)
  } catch (error) {
    const code = errorCode(error)
    if (code === 'ENOENT') throw new DirError(404, `no such folder: ${target}`)
    if (code === 'EACCES' || code === 'EPERM') throw new DirError(403, `no permission to read: ${target}`)
    throw new DirError(400, `cannot read folder: ${target}`)
  }
  if (!info.isDirectory()) throw new DirError(404, `not a folder: ${target}`)
  let rows
  try {
    rows = await readdir(target, { withFileTypes: true })
  } catch (error) {
    const code = errorCode(error)
    if (code === 'EACCES' || code === 'EPERM') throw new DirError(403, `no permission to list: ${target}`)
    throw new DirError(500, `cannot list folder: ${target}`)
  }
  const names: string[] = []
  for (const row of rows) {
    if (row.isDirectory()) { names.push(row.name); continue }
    if (!row.isSymbolicLink()) continue
    try {
      if ((await stat(join(target, row.name))).isDirectory()) names.push(row.name)
    } catch {
      // A broken link is not a folder.
    }
  }
  names.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
  const parent = dirname(target)
  return {
    path: target,
    parent: parent === target ? null : parent,
    entries: names.slice(0, MAX_DIR_ENTRIES).map(name => ({ name, type: 'directory' as const })),
    truncated: names.length > MAX_DIR_ENTRIES,
  }
}
