import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
mkdirSync('wiki/api', { recursive: true })
for (const [, key] of readFileSync('wiki/Home.md', 'utf8').matchAll(/^\| .*? \| `([\w/-]+)` \|/gm)) {
  const folder = `lib/types/${key}`
  const lines = [`# ${key}`, '', `[调用说明](../../src/${key}/README.md) · [模块目录](../Home.md)`, '', '由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。', '']
  const files = readdirSync(folder).filter(f => f.endsWith('.d.ts')).sort()
  if (!files.length) throw Error(`Missing declarations for ${key}`)
  for (const file of files) {
    const text = readFileSync(`${folder}/${file}`, 'utf8').replaceAll('\r\n', '\n').trim()
    lines.push(`## ${file.slice(0,-5)}`, '', '````ts', text, '````', '')
  }
  writeFileSync(`wiki/api/${key.replaceAll('/', '-')}.md`, lines.join('\n'))
}
