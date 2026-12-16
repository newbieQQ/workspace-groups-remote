import { constants } from 'node:fs'
import { copyFile, lstat, readFile } from 'node:fs/promises'
import { parseTabsDocument } from './tabs/host-tabs.ts'

export const BACKUP_SUFFIX = '.before-folder-groups.bak'

/** Preserve the original bytes once, on first write. A missing file is a fresh install. */
export async function preserveBeforeUpgrade(path: string): Promise<void> {
  const backup = path + BACKUP_SUFFIX
  try {
    await copyFile(path, backup, constants.COPYFILE_EXCL)
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOENT') return
    if (code === 'EEXIST' && (await lstat(backup)).isFile()) return
    throw error
  }
}

/** Old v1 tabs are read as v2. Do not replace a future or broken strip with an empty one. */
export async function prepareTabsWrite(path: string): Promise<void> {
  let text: string
  try {
    text = await readFile(path, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return
    throw error
  }
  const raw = JSON.parse(text)
  const parsed = parseTabsDocument(raw)
  if (!parsed || parsed.tabs.length !== raw.tabs.length) throw new Error('Invalid or unsupported workspace-groups.tabs.json')
  await preserveBeforeUpgrade(path)
}
