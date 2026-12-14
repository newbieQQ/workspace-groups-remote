/** `C:\…` or `C:/…` — a drive-rooted Windows path. */
export const WINDOWS_DRIVE = /^[A-Za-z]:[\\/]/u

/** `\\server\share` — a Windows UNC path. */
export const WINDOWS_UNC = /^\\\\/u

/** True for both Windows path spellings accepted by the write validator. */
export function isWindowsStyle(path: string): boolean {
  return WINDOWS_DRIVE.test(path) || WINDOWS_UNC.test(path)
}

/**
 * One path with trailing separators removed, spelling preserved (no case
 * folding) — the form to STORE. A drive/UNC/root prefix keeps its separator.
 * @param path - raw path.
 */
export function withoutTrailingSeparator(path: string): string {
  if (isWindowsStyle(path)) {
    let value = path.replaceAll('/', '\\')
    while (value.length > 3 && value.endsWith('\\')) value = value.slice(0, -1)
    return value
  }
  let value = path
  while (value.length > 1 && value.endsWith('/')) value = value.slice(0, -1)
  return value
}

/**
 * Comparison form of one path: trimmed, separator-normalized and, for Windows
 * spellings, lower-cased (drive letters and file names are case-insensitive
 * there). Trailing separators are dropped except for a drive/UNC/root prefix.
 * @param path - raw path as stored or picked.
 * @returns the canonical comparison form.
 */
export function canonicalPath(path: string): string {
  const trimmed = path.trim()
  const value = withoutTrailingSeparator(trimmed)
  return isWindowsStyle(trimmed) ? value.toLowerCase() : value
}

/**
 * Path equality: case-insensitive for Windows-style paths, tolerant of
 * trailing separators, exact for POSIX paths.
 * @param a - first path.
 * @param b - second path.
 */
export function samePath(a: string, b: string): boolean {
  return canonicalPath(a) === canonicalPath(b)
}

/**
 * True when `path` is `base` itself or lives somewhere below it, with the same
 * separator and case rules as {@link samePath}.
 * @param path - candidate path.
 * @param base - containing directory.
 */
export function isUnderBase(path: string, base: string): boolean {
  const root = canonicalPath(base)
  const target = canonicalPath(path)
  if (root === '' || target === '') return false
  if (target === root) return true
  const separator = isWindowsStyle(root) ? '\\' : '/'
  const prefix = root.endsWith(separator) ? root : `${root}${separator}`
  return target.startsWith(prefix)
}
