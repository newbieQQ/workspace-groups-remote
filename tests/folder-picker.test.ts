import { describe, expect, it } from 'vitest'
import { commonParentFolders, parentPath } from '../src/workspace/folders/folders.ts'
import { listLocalDirectory } from '../src/workspace/directories/folder-directory.ts'

describe('parentPath', () => {
  it('walks up Windows paths to the drive root', () => {
    expect(parentPath('C:\\code\\repo')).toBe('C:\\code')
    expect(parentPath('C:\\code')).toBe('C:\\')
    expect(parentPath('C:\\')).toBeNull()
    expect(parentPath('  C:/code/repo  ')).toBe('C:\\code')
    expect(parentPath('\\\\server\\share\\a')).toBe('\\\\server\\share')
    expect(parentPath('\\\\server\\share')).toBeNull()
  })

  it('walks up POSIX paths to the root', () => {
    expect(parentPath('/srv/proj')).toBe('/srv')
    expect(parentPath('/srv')).toBe('/')
    expect(parentPath('/')).toBeNull()
    expect(parentPath('')).toBeNull()
  })
})

describe('commonParentFolders', () => {
  it('returns the most frequent parents first, without duplicates', () => {
    expect(commonParentFolders(['C:\\code\\a', 'C:\\code\\b', 'C:\\other\\c'])).toEqual(['C:\\code', 'C:\\other'])
    expect(commonParentFolders(['C:\\code\\a'], 1)).toEqual(['C:\\code'])
    expect(commonParentFolders([])).toEqual([])
  })
})

describe('listLocalDirectory', () => {
  it('reads the listing from the host route', async () => {
    const urls: string[] = []
    const impl = (async (input: unknown) => {
      urls.push(String(input))
      return new Response(JSON.stringify({
        ok: true,
        path: 'C:\\code',
        parent: 'C:\\',
        entries: [{ name: 'repo', type: 'directory' }, { name: 'odd' }],
        truncated: false,
      }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }) as unknown as typeof fetch
    await expect(listLocalDirectory(' C:\\code ', impl)).resolves.toEqual({
      path: 'C:\\code',
      parent: 'C:\\',
      entries: [
        { name: 'repo', type: 'directory', size: 0 },
        { name: 'odd', type: 'directory', size: 0 },
      ],
      truncated: false,
    })
    expect(urls).toEqual(['/workspace-groups/list-dir?path=C%3A%5Ccode'])
  })

  it('surfaces the refusal text of the host route', async () => {
    const impl = (async () => new Response('workspace-groups: no such folder: C:\\nope', { status: 404 })) as unknown as typeof fetch
    await expect(listLocalDirectory('C:\\nope', impl)).rejects.toThrow('no such folder')
  })
})
