/** Single-segment names match DSH createDirectory(path, name). */
export function validateFolderName(raw: string): string {
  const name = raw.trim()
  if (!name || name === '.' || name === '..' || /[\\/\u0000-\u001f]/u.test(name)) {
    throw new Error('Enter a single folder name, not an absolute path or nested path')
  }
  return name
}

