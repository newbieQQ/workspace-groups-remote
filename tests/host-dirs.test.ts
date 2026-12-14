import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DirError, listLocalDirectories } from '../src/workspace/directories/host-dirs.ts'

describe('listLocalDirectories', () => {
  it('lists child directories in name order and no files', async () => {
    const root = await mkdtemp(join(tmpdir(), 'wg-dirs-'))
    for (const name of ['beta', 'alpha', 'item10', 'item2']) await mkdir(join(root, name))
    await writeFile(join(root, 'note.txt'), 'x')
    const listing = await listLocalDirectories(root)
    expect(listing.path).toBe(root)
    expect(listing.entries).toEqual([
      { name: 'alpha', type: 'directory' },
      { name: 'beta', type: 'directory' },
      { name: 'item2', type: 'directory' },
      { name: 'item10', type: 'directory' },
    ])
    expect(listing.truncated).toBe(false)
    expect(listing.parent).toBe(dirname(root))
  })

  it('rejects a relative path, a missing folder and a file', async () => {
    const root = await mkdtemp(join(tmpdir(), 'wg-dirs-'))
    const file = join(root, 'note.txt')
    await writeFile(file, 'x')
    await expect(listLocalDirectories('relative')).rejects.toMatchObject({ status: 400 })
    await expect(listLocalDirectories(join(root, 'missing'))).rejects.toMatchObject({ status: 404 })
    await expect(listLocalDirectories(file)).rejects.toMatchObject({ status: 404 })
    await expect(listLocalDirectories('a'.repeat(5000))).rejects.toBeInstanceOf(DirError)
  })

  it('lists the home directory when no path is given', async () => {
    const listing = await listLocalDirectories(null)
    expect(listing.path.length).toBeGreaterThan(0)
    expect(Array.isArray(listing.entries)).toBe(true)
  })
})
