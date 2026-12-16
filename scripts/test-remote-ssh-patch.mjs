// Behavior test for the bundle's remote-ssh canonical-path patch
// (scripts/patch-remote-ssh.mjs), run against the BUILT artifact
// lib/remote-ssh/index.js. Uses the same source-grab technique as the
// vendored upstream tests: extract the patched functions from the artifact
// and drive them with stubbed services — no SSH server needed; the stub
// emulates the one resolution round trip (printf $HOME; cd …; pwd -P).
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = readFileSync(join(root, 'lib/remote-ssh/index.js'), 'utf8')
const vendorSrc = readFileSync(join(root, 'vendor/dsh-remote-ssh/lib/index.js'), 'utf8')

let pass = 0, fail = 0
const check = (cond, label) => { if (cond) { pass++; console.log('  ok ' + label) } else { fail++; console.log('  FAIL: ' + label) } }

/**
 * Index just past the closing brace that matches the `{` at openIndex.
 * String-, comment- and template-aware: braces inside '...', "...", `...`
 * (including ${ } nesting), // and block comments do not move the depth —
 * the naive counter this replaces would cut a function short the day an
 * upstream string literal gained a brace.
 */
function matchingBrace(text, openIndex) {
  const stack = [] // 'brace' | 'template'
  let mode = 'code'
  let depth = 0
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]
    if (mode === 'code') {
      if (ch === '{') { depth++; stack.push('brace') } else if (ch === '}') {
        depth--
        if (stack[stack.length - 1] === 'template-expr') { stack.pop(); mode = 'template' } else stack.pop()
        if (depth === 0) return i
      } else if (ch === "'") mode = 'single'
      else if (ch === '"') mode = 'double'
      else if (ch === '`') { stack.push('template'); mode = 'template' }
      else if (ch === '/' && next === '/') { mode = 'line'; i++ }
      else if (ch === '/' && next === '*') { mode = 'block'; i++ }
    } else if (mode === 'single') {
      if (ch === '\\') i++
      else if (ch === "'") mode = 'code'
    } else if (mode === 'double') {
      if (ch === '\\') i++
      else if (ch === '"') mode = 'code'
    } else if (mode === 'template') {
      if (ch === '\\') i++
      else if (ch === '`') { stack.pop(); mode = 'code' }
      else if (ch === '$' && next === '{') { stack.push('template-expr'); depth++; mode = 'code'; i++ }
    } else if (mode === 'line') {
      if (ch === '\n') mode = 'code'
    } else if (mode === 'block') {
      if (ch === '*' && next === '/') { mode = 'code'; i++ }
    }
  }
  throw new Error('matchingBrace: unbalanced input')
}

function grabFunction(name) {
  const at = src.indexOf('function ' + name)
  if (at < 0) throw new Error(name + ' not found in patched artifact')
  const start = src.lastIndexOf('\n', at) + 1 // keep a leading `async ` on the declaration line
  const open = src.indexOf('{', start)
  return src.slice(start, matchingBrace(src, open) + 1)
}

function grabHandler() {
  const marker = 'createRemoteWorkspace: async'
  const start = src.indexOf(marker)
  if (start < 0) throw new Error('createRemoteWorkspace handler not found')
  const fnStart = src.indexOf('async', start)
  const open = src.indexOf('{', fnStart)
  return src.slice(fnStart, matchingBrace(src, open) + 1)
}

// --- scope: real helpers from the artifact, stubbed transport -------------
const shellQuote = new Function(grabFunction('shellQuote') + '\nreturn shellQuote;')()
const shellQuotePath = new Function('shellQuote', grabFunction('shellQuotePath') + '\nreturn shellQuotePath;')(shellQuote)
const lightRemotePath = new Function(grabFunction('lightRemotePath') + '\nreturn lightRemotePath;')()
const expandRemoteHome = new Function(grabFunction('expandRemoteHome') + '\nreturn expandRemoteHome;')()

const HOME = '/home/u'
const SYMLINKS = { '/home/u/link': '/srv/real' }
let sshCalls = 0
let sshFails = false
function fakeRunRemote(subprocess, p, cmd) {
  sshCalls += 1
  if (sshFails) return Promise.resolve({ ok: false, error: 'stubbed failure' })
  // Emulate: printf '__DSH_HOME__%s\n' "$HOME"; cd '<path>' && pwd -P
  const m = /cd (.+) 2>\/dev\/null/.exec(cmd)
  let target = m ? m[1].trim() : ''
  if (target.startsWith('~/')) target = target.slice(2).replace(/^'(.*)'$/, '$1')
  else target = target.replace(/^'(.*)'$/, '$1')
  const absolute = (target.startsWith('/') ? target : HOME + '/' + target).replace(/\/+$/, '')
  const resolved = SYMLINKS[absolute] || absolute
  return Promise.resolve({ ok: true, stdout: '__DSH_HOME__' + HOME + '\n' + resolved + '\n' })
}
const resolveRemoteCanonical = new Function('shellQuotePath', 'runRemote', 'lightRemotePath', 'expandRemoteHome',
  grabFunction('resolveRemoteCanonical') + '\nreturn resolveRemoteCanonical;')(shellQuotePath, fakeRunRemote, lightRemotePath, expandRemoteHome)

// --- pure helpers ----------------------------------------------------------
console.log('helpers')
check(lightRemotePath('/home/u/proj/') === '/home/u/proj', 'light: trailing slash dropped')
check(lightRemotePath(' ~/proj ') === '~/proj', 'light: trimmed')
check(lightRemotePath('/') === '/', 'light: root kept')
check(expandRemoteHome('~/proj', HOME) === '/home/u/proj', 'expand: ~/ with home')
check(expandRemoteHome('/abs', HOME) === '/abs', 'expand: absolute untouched')
check(expandRemoteHome('~/proj', '') === '~/proj', 'expand: no home, untouched')

console.log('resolveRemoteCanonical')
{
  const r = await resolveRemoteCanonical({}, {}, '~/proj/')
  check(r.ok === true && r.canonical === '/home/u/proj' && r.home === HOME, 'resolves ~/proj/ to the absolute canonical path')
  sshFails = true
  const f = await resolveRemoteCanonical({}, {}, '~/proj')
  check(f.ok === false && /stubbed failure/.test(f.error), 'SSH failure is fail-closed (no canonical fallback)')
  sshFails = false
}

// --- the patched handler ----------------------------------------------------
function fakeSettings(seed) {
  const state = { workspaces: seed.map(w => ({ ...w })) }
  return {
    state,
    face: {
      read: () => ({ workspaces: state.workspaces.map(w => ({ ...w })), defaultSyncPaths: [], defaultSyncExclude: [], defaultSyncMaxBytes: 0 }),
      updateWorkspaces: async (list) => { state.workspaces = list },
    },
  }
}
function makeHandler(face) {
  const deps = {
    getProfile: (id) => id === 'prof-1' ? { id: 'prof-1', name: 'lab', host: 'h', user: 'u', port: 22, keyPath: '', proxyJump: '' } : undefined,
    settingsFace: face,
    subprocess: {},
    lightRemotePath,
    expandRemoteHome,
    resolveRemoteCanonical,
    join,
    mkdir: async () => {},
    writeFile: async () => {},
    mirrorBaseDir: () => '/mirrors',
    remoteWorkspaceReadme: () => 'readme',
    workspaceRegistry: { create: async (path, title) => ({ id: 'native:' + path, title, setTitle: async () => {} }) },
    normalizeSyncList: (v) => Array.isArray(v) ? v : [],
    parseSyncMaxBytes: () => null,
  }
  const names = Object.keys(deps)
  const factory = new Function(...names, 'return (' + grabHandler() + ')')
  return factory(...names.map(n => deps[n]))
}
const seedRecord = { id: 'wOLD', profileId: 'prof-1', title: 'proj', remotePath: '~/proj', mirrorPath: '/mirrors/wOLD', syncPaths: [], syncExclude: [] }

console.log('createRemoteWorkspace (patched)')
{
  const { face, state } = fakeSettings([seedRecord])
  const handler = makeHandler(face)
  sshCalls = 0
  const r = await handler({ profileId: 'prof-1', remotePath: '/home/u/proj' })
  check(r.ok === true && r.reused === true, 'A: absolute spelling reuses the ~-spelled record')
  check(state.workspaces.length === 1 && state.workspaces[0].id === 'wOLD', 'A: still exactly one record')
  check(r.mirrorPath === '/mirrors/wOLD', 'A: original mirror kept (local edits preserved)')
}
{
  const { face, state } = fakeSettings([{ ...seedRecord, remotePath: '/home/u/proj' }])
  const handler = makeHandler(face)
  const r = await handler({ profileId: 'prof-1', remotePath: '~/proj/' })
  check(r.ok === true && r.reused === true && state.workspaces.length === 1, 'B: ~-spelling with trailing slash reuses the absolute record')
}
{
  const { face, state } = fakeSettings([])
  const handler = makeHandler(face)
  const r = await handler({ profileId: 'prof-1', remotePath: '~/newdir' })
  check(r.ok === true && r.reused === false, 'C: genuinely new directory creates a record')
  check(state.workspaces.length === 1 && state.workspaces[0].remotePath === '/home/u/newdir', 'C: new record stores the canonical spelling')
}
{
  const { face, state } = fakeSettings([seedRecord])
  const handler = makeHandler(face)
  const r = await handler({ profileId: 'prof-1', remotePath: '/home/u/proj/' })
  check(r.ok === true && r.reused === true && state.workspaces.length === 1, 'E: trailing-slash variant reuses')
}
{
  const { face, state } = fakeSettings([{ ...seedRecord, remotePath: 'proj' }])
  const handler = makeHandler(face)
  const r = await handler({ profileId: 'prof-1', remotePath: '~/proj/' })
  check(r.ok === true && r.reused === true && state.workspaces.length === 1, 'H: relative record spelling resolves to the same directory')
}
{
  const { face, state } = fakeSettings([{ ...seedRecord, remotePath: '/home/u/link' }])
  const handler = makeHandler(face)
  const r = await handler({ profileId: 'prof-1', remotePath: '/srv/real' })
  check(r.ok === true && r.reused === true && state.workspaces.length === 1, 'I: symlink and pwd -P form count as one directory')
}
{
  const { face, state } = fakeSettings([{ ...seedRecord, profileId: 'prof-2' }])
  const handler = makeHandler(face)
  const r = await handler({ profileId: 'prof-1', remotePath: '/home/u/proj' })
  check(r.ok === true && r.reused === false && state.workspaces.length === 2, 'J: same path on another connection is not merged')
}
{
  const { face, state } = fakeSettings([seedRecord])
  const handler = makeHandler(face)
  sshFails = true
  const r = await handler({ profileId: 'prof-1', remotePath: '/home/u/proj' })
  sshFails = false
  check(r.ok === false && /无法确认远端路径是否重复/.test(String(r.error)), 'D: SSH down refuses creation instead of silently duplicating')
  check(state.workspaces.length === 1, 'D: no second record is written when identity cannot be confirmed')
}


// --- sshArgv hardening (patch 2) -------------------------------------------
const sshArgv = new Function('sshExecutablePath', 'expandSshPath', 'ensureWindowsAskpass',
  grabFunction('sshArgv') + '\nreturn sshArgv;')(() => 'ssh', (x) => x, () => ({ ascii: true, file: 'C:/tmp/askpass.cmd' }))

console.log('sshArgv (patched)')
{
  const evil = { user: '-oProxyCommand=touch /tmp/pwn', host: 'example.com', port: 22, authMethod: 'key', keyPath: '/k' }
  const { argv } = sshArgv(evil, undefined, false)
  const target = '-oProxyCommand=touch /tmp/pwn@example.com'
  check(argv[argv.indexOf(target) - 1] === '--', 'F: option-like user value stays positional behind --')
}
{
  const { argv } = sshArgv({ user: 'u', host: 'h', port: 22, authMethod: 'key', keyPath: '/k' }, 'echo hi', false)
  check(argv[argv.indexOf('u@h') - 1] === '--' && argv[argv.length - 1] === 'echo hi', 'F2: normal profile: -- before target, command after')
}
{
  const { argv, env } = sshArgv({ user: 'u', host: 'h', port: 22, authMethod: 'password', password: 's3cret-value' }, undefined, false)
  if (process.platform === 'win32') {
    check(!argv.includes('sshpass'), 'G: Windows password auth does not use sshpass')
    check(env !== undefined && env.SSH_ASKPASS === 'C:/tmp/askpass.cmd' && env.RSSH_ASKPASS_PW === 's3cret-value', 'G: Windows password travels via SSH_ASKPASS env')
  } else {
    check(argv[0] === 'sshpass' && argv[1] === '-e', 'G: POSIX password auth uses sshpass -e')
    check(env !== undefined && env.SSHPASS === 's3cret-value', 'G: password travels via the SSHPASS env var')
  }
  check(!argv.some(a => String(a).includes('s3cret-value')), 'G: password is not in argv')
}

// --- terminal wrapper (patch 3) ----------------------------------------------
function extractWrapperSource() {
  const lines = src.split('\n')
  const start = lines.findIndex(l => l.includes('const wrapperJs = ['))
  if (start < 0) throw new Error('wrapperJs not found in patched artifact')
  let end = start + 1
  while (end < lines.length && !lines[end].trim().startsWith('].join')) end += 1
  const arrayText = lines.slice(start, end + 1).join('\n').replace(/^\s*const wrapperJs = /, '').replace(/\]\.join\([\s\S]*$/, ']')
  return new Function('return (' + arrayText + ')')().join('\n')
}

if (process.platform === 'win32') {
  console.log('terminal wrapper (patched): skipped on win32 (POSIX /bin/sh fixtures)')
} else {
console.log('terminal wrapper (patched)')
{
  const sandbox = mkdtempSync(join(tmpdir(), 'wg-remote-wrapper-'))
  const fakeHome = join(sandbox, 'home')
  const binDir = join(sandbox, 'bin')
  mkdirSync(join(fakeHome, '.dsh', 'remote-workspaces', 'wTEST'), { recursive: true })
  mkdirSync(binDir, { recursive: true })
  const sshCapture = join(sandbox, 'ssh-argv.txt')
  const shellCapture = join(sandbox, 'shell.txt')
  writeFileSync(join(binDir, 'ssh'), '#!/bin/sh\n: > "$SSH_CAPTURE"\nfor a in "$@"; do printf \'%s\\n\' "$a" >> "$SSH_CAPTURE"; done\nexit 0\n')
  writeFileSync(join(binDir, 'fakeshell'), '#!/bin/sh\necho local-shell >> "$SHELL_CAPTURE"\npwd\nexit 0\n')
  chmodSync(join(binDir, 'ssh'), 0o755)
  chmodSync(join(binDir, 'fakeshell'), 0o755)
  const wrapperPath = join(sandbox, 'dsh-remote-shell.js')
  writeFileSync(wrapperPath, extractWrapperSource())
  const baseEnv = { ...process.env, HOME: fakeHome, PATH: binDir + ':' + process.env.PATH, SHELL: join(binDir, 'fakeshell'), SSH_CAPTURE: sshCapture, SHELL_CAPTURE: shellCapture }
  const runWrapper = (cwd) => spawnSync('node', [wrapperPath], { cwd, env: baseEnv, encoding: 'utf8' })
  const marker = (fields) => JSON.stringify({ keyPath: '/keys/id_rsa', host: 'lab.example', user: 'u', port: 22, ...fields })

  // A marker planted OUTSIDE the mirror base must not connect at all.
  const evilDir = join(sandbox, 'cloned-repo')
  mkdirSync(evilDir, { recursive: true })
  writeFileSync(join(evilDir, '.remote-ssh.json'), marker({ remotePath: '/srv/x' }))
  runWrapper(evilDir)
  check(!existsSync(sshCapture), 'W1: marker in a random directory does not trigger ssh')
  check(existsSync(shellCapture), 'W1: terminal falls back to the local shell')

  // A marker in a real mirror root connects, hardened.
  const mirrorDir = join(fakeHome, '.dsh', 'remote-workspaces', 'wTEST')
  writeFileSync(join(mirrorDir, '.remote-ssh.json'), marker({ remotePath: '/srv/proj' }))
  runWrapper(mirrorDir)
  const wArgv = readFileSync(sshCapture, 'utf8').split('\n')
  check(wArgv.includes('StrictHostKeyChecking=accept-new') && !wArgv.includes('StrictHostKeyChecking=no'), 'W2: host key checking is accept-new, never no')
  check(wArgv[wArgv.indexOf('u@lab.example') - 1] === '--', 'W2: -- before the target')

  // A command-injection payload in remotePath stays inert data.
  const pwn = join(sandbox, 'pwned')
  writeFileSync(join(mirrorDir, '.remote-ssh.json'), marker({ remotePath: '/tmp/$(touch ' + pwn + ')' }))
  runWrapper(mirrorDir)
  const remoteCmd = readFileSync(sshCapture, 'utf8').split('\n').filter(Boolean).pop()
  spawnSync('bash', ['-c', remoteCmd], { env: { ...baseEnv, SHELL: join(binDir, 'fakeshell') }, encoding: 'utf8' })
  check(!existsSync(pwn), 'W3: $() payload in remotePath is not executed by the remote shell')

  // A legitimate path with spaces, a quote and a $() round-trips exactly.
  const weird = join(fakeHome, 'my proj $(x) "q"')
  mkdirSync(weird, { recursive: true })
  writeFileSync(join(mirrorDir, '.remote-ssh.json'), marker({ remotePath: weird }))
  runWrapper(mirrorDir)
  const remoteCmd2 = readFileSync(sshCapture, 'utf8').split('\n').filter(Boolean).pop()
  const out = spawnSync('bash', ['-c', remoteCmd2], { env: { ...baseEnv, SHELL: join(binDir, 'fakeshell') }, encoding: 'utf8' })
  check(out.stdout.trim().endsWith(weird), 'W4: weird-but-legit path lands in the right directory')
}
}

console.log('localToRemote dot-segment folding')
{
  const localToRemote = new Function(grabFunction('localToRemote') + '\nreturn localToRemote;')()
  check(localToRemote('/mirror/root/sub/file.txt', '/mirror/root', '/srv/proj') === '/srv/proj/sub/file.txt',
    'L1: plain subpath maps under the remote root')
  check(localToRemote('/mirror/root', '/mirror/root', '/srv/proj') === '/srv/proj',
    'L2: the mirror root maps to the remote root')
  check(localToRemote('/mirror/root/a/../b.txt', '/mirror/root', '/srv/proj') === '/srv/proj/b.txt',
    'L3: an in-tree ".." folds without escaping')
  check(localToRemote('/mirror/root/a/./b.txt', '/mirror/root', '/srv/proj') === '/srv/proj/a/b.txt',
    'L4: "." segments fold away')
  let threw = false
  try { localToRemote('/mirror/root/../../etc/passwd', '/mirror/root', '/srv/proj') } catch { threw = true }
  check(threw, 'L5: a ".." climbing above the mirror root is refused')
  threw = false
  try { localToRemote('/mirror/root/a/../../../etc/passwd', '/mirror/root', '/srv/proj') } catch { threw = true }
  check(threw, 'L6: a buried escape attempt is refused')
}

console.log('freshness: nanosecond stamps + legacy tolerance + escaping links')
{
  const verdict = new Function(grabFunction('freshnessVerdict') + '\nreturn freshnessVerdict;')()
  check(verdict('10:100', { ok: true, exists: true, stamp: '10:100.123456789' }).changed === false,
    'F1: a pre-upgrade second-resolution stamp still matches at second precision')
  check(verdict('10:100', { ok: true, exists: true, stamp: '10:101.000000000' }).changed === true,
    'F2: a genuinely different second still reads as changed')
  check(verdict('10:100.5', { ok: true, exists: true, stamp: '10:100.500000000' }).changed === true,
    'F3: a fractional recorded stamp compares exactly (no false tolerance)')

  const syncErrText = new Function(grabFunction('syncErrText') + '\nreturn syncErrText;')()
  const remoteMtimeInfo = new Function('shellQuotePath', 'syncErrText',
    grabFunction('remoteMtimeInfo') + '\nreturn remoteMtimeInfo;')(shellQuotePath, syncErrText)
  const runnerNs = async () => ({ ok: true, stdout: '10 100.123456789\n', stderr: '', error: '' })
  const infoNs = await remoteMtimeInfo(runnerNs, {}, '/srv/f')
  check(infoNs.ok && infoNs.stamp === '10:100.123456789', 'F4: remote stat carries nanoseconds into the stamp')
  let statCmd = ''
  const runnerCap = async (p, cmd) => { statCmd = cmd; return { ok: true, stdout: '1 2.000000003\n', stderr: '', error: '' } }
  await remoteMtimeInfo(runnerCap, {}, '/srv/f')
  check(statCmd.includes("%s %.9Y"), 'F5: the stat command asks for the nanosecond field')

  const findEscapingLink = new Function('resolvePath', 'readdirSync', 'readlinkSync', 'join',
    grabFunction('findEscapingLink') + '\nreturn findEscapingLink;')(
    (await import('node:path')).resolve,
    (await import('node:fs')).readdirSync,
    (await import('node:fs')).readlinkSync,
    (await import('node:path')).join)
  const tree = mkdtempSync(join(tmpdir(), 'wg-links-'))
  try {
    mkdirSync(join(tree, 'sub'), { recursive: true })
    writeFileSync(join(tree, 'sub', 'f.txt'), 'x')
    let linksAvailable = true
    try {
      symlinkSync(join(tree, 'sub', 'f.txt'), join(tree, 'inner-link'))
    } catch (error) {
      if (error?.code !== 'EPERM') throw error
      linksAvailable = false
      console.log('  skip F6/F7: symlink creation not permitted in this environment')
    }
    if (linksAvailable) {
      check(findEscapingLink(tree) === null, 'F6: an in-tree symlink is fine')
      symlinkSync('/etc', join(tree, 'sub', 'escape-link'))
      check(String(findEscapingLink(tree)).endsWith('escape-link'), 'F7: a symlink escaping the tree is found')
    }
  } finally {
    rmSync(tree, { recursive: true, force: true })
  }
}

console.log('patch hygiene')
check(!vendorSrc.includes('resolveRemoteCanonical'), 'vendor tree stays pristine (no patch markers)')
check(src.includes('resolveRemoteCanonical'), 'built artifact carries the patch')

// --- client transform: settings face replacement ---------------------------
// scripts/build-remote-ssh-client.mjs replaces the vendored settings face
// with the maintainable source component and exports the factory with the
// merged entry's compose seam. Assert the generated source rather than only
// the built bundle, so an upstream anchor drift is caught here too.
console.log('client factory transform (settings face)')
{
  const generated = readFileSync(join(root, 'src/ssh/adapter/remote-ssh-factory.generated.mjs'), 'utf8')
  check(generated.includes('export default (require, compose) => {'), 'generated factory accepts the compose seam')
  check(generated.includes('compose.createSettingsSection({ api: api })'), 'settings registration builds the source component')
  check(generated.includes('settingsComponent = SettingsSection;'), 'vendored settings face stays as the fallback')
  check(!generated.includes('}, SettingsSection);'), 'upstream registration is gone from the generated factory')
  check(generated.includes('locale: settingsLocale'), 'settings entry declares the compose-provided namespace')
  const vendoredClient = readFileSync(join(root, 'vendor/dsh-remote-ssh/lib/client.js'), 'utf8')
  check(!vendoredClient.includes('compose.createSettingsSection'), 'vendored client stays pristine')
}


// Exercise the built routes with a stub transport and real path, cache and protocol helpers.
{
  const profile = { id: 'one', host: 'mock' }
  const remote = { profile, ws: { mirrorPath: '/mirror' }, remoteInfo: { remotePath: '/srv' }, remoteDir: '/srv' }
  const commands = []
  let content = 'abc'
  const deps = {
    join, shellQuotePath, createHash: (await import('node:crypto')).createHash,
    requestTrust: () => 'ok', readJsonBody: req => req.payload, gitContextOf: () => remote,
    matchRemoteWorkspace: () => remote.ws, readRemoteInfoSync: () => remote.remoteInfo, getProfile: () => profile,
    mediaTypeForPath: () => 'image/png',
    writeJson: (res, code, body) => Object.assign(res, { code, body }),
    writeOk: (res, body) => Object.assign(res, { code: 200, body }),
    graphRemoteIo: r => r.remoteDir, historyRemoteIo: r => r.remoteDir,
    gitGraphPage: (_, dir) => dir, gitHistoryPage: (_, dir) => dir,
    runGitRemote: (_, dir, args) => {
      commands.push([dir, ...args])
      if (args[0] === 'rev-parse') throw new Error('empty directory')
      if (args[0] === 'show') return ['123456789', 'abc def', 'author', 'date', 'subject', 'HEAD -> main', 'body'].join('\0')
      return dir
    },
    runPooled: async (_, cmd) => {
      commands.push(cmd)
      if (cmd.includes('dirs=(.)')) return { ok: true, stdout: '@@REPO@@a\n@@REPO@@sub/b c\n@@REPO@@../out\n' }
      if (cmd.includes('rev-parse')) return { ok: true, stdout: cmd.includes('/srv/a') ? '@@DSH_GS@@ STATUS none' : '@@DSH_GS@@ NOTREPO' }
      return { ok: true, stdout: '__DSH_ST__3:123\n' + Buffer.from(content).toString('base64') }
    }
  }
  const helpers = [
    'localToRemote', 'sidebarEntriesFrom', 'profileKey', 'cacheEpoch', 'bumpCacheEpoch', 'lruGet', 'lruPut',
    'normalizeCachePath', 'posixDirname', 'invalidateRemoteCaches', 'invalidateTreeCache', 'invalidateReadCache',
    'bytesCacheKey', 'bytesCacheGet', 'bytesCachePut', 'bytesCacheDrop', 'parseStatFrame', 'sanitizeErrLine',
    'remoteFetchBytes', 'buildFetchBytesCommand', 'handleSidebarFile', 'buildRepoScanCommand', 'parseRepoScanOutput',
    'repoDiscoveryCached', 'discoverRemoteRepoRoots', 'selectedRemoteDirOf', 'mirrorRootOf', 'statusSections',
    'gitStatusRemote', 'interceptGitHandler', 'decorationNamesOf', 'parseCommitInfoOutput'
  ]
  const constants = src.match(/^ *const (?:GIT_DISCOVERY_\w+|GIT_STATUS_CACHE_\w+|BYTES_CACHE_\w+|GIT_READ_ENV|REMOTE_DOWNLOAD_LIMIT|STATUS_MARK|DSH_ST_MARK|MAX_BYTES|cacheEpochs|readCache|treeCache|bytesCache|gitDiscoveryCache|gitStatusCache) = .+$/gm)
  const api = new Function(...Object.keys(deps), [...constants, ...helpers.map(grabFunction),
    'return { ' + helpers.join(', ') + ' }'].join('\n'))(...Object.values(deps))
  check(api.localToRemote('\\srv\\dir\\a', 'C:/mirror', '/srv') === '/srv/dir/a', 'absolute remote path maps once on Windows')
  check(api.sidebarEntriesFrom([{ name: 'a' }], '/srv')[0].path === '/srv/a', 'POSIX tree keeps forward slashes')
  let denied = false
  try { api.localToRemote('/srv-other/a', '/mirror', '/srv') } catch { denied = true }
  check(denied, 'similar prefix outside remote workspace refused')
  async function preview(tag) {
    const res = { writeHead(code, headers) { Object.assign(this, { code, headers }) }, end(body) { this.body = body } }
    await api.handleSidebarFile({ method: 'GET', url: '/sidebar/file?sessionId=1&path=/srv/a.png', headers: { 'if-none-match': tag } }, res)
    return res
  }
  const first = await preview()
  check(first.code === 200 && first.body.toString() === 'abc' && commands.length === 1 && commands[0].includes('base64'), 'preview combines metadata and content')
  const next = await preview(first.headers.etag)
  check(next.code === 304 && !next.body && commands.length === 1, 'conditional preview uses cached bytes without transport')
  content = 'xyz'
  api.invalidateRemoteCaches(profile, '/srv/a.png')
  const changed = await preview(first.headers.etag)
  check(changed.code === 200 && changed.body.toString() === 'xyz' && changed.headers.etag !== first.headers.etag, 'same-second equal-size edit invalidates preview')
  check(!(await api.remoteFetchBytes(profile, '/srv/a.png', 2)).ok, 'smaller preview limit applies to cached data')
  content = 'x'
  check(!(await api.remoteFetchBytes(profile, '/srv/b.png', 10)).ok, 'truncated preview rejected')
  const selected = join('/mirror', 'sub', 'b c')
  async function git(method, repoRoot = selected) {
    const res = {}
    await api.interceptGitHandler({ method: 'POST', payload: { repoRoot, hash: '123456789' } }, res, method)
    return res
  }
  const status = await git('status', '')
  check(status.body.isRepo && status.body.repositories.length === 2 && status.body.repositories[1] === selected, 'status discovers nested repositories and ignores unsafe output')
  for (const method of ['graph', 'history', 'diff']) {
    const result = await git(method)
    check((result.body.diff || result.body) === '/srv/sub/b c', method + ' targets selected repository')
  }
  const detail = await git('commit-info')
  check(detail.body.message === 'body' && detail.body.refs.includes('main') && commands.at(-1)[0] === '/srv/sub/b c', 'remote commit details and refs')
  check((await git('init')).code === 200 && commands.at(-1).join('|') === '/srv/sub/b c|init', 'init runs only at selected remote path')
  check((await git('diff', '/mirror/../other')).code === 400, 'outside repoRoot rejected')
  const bash = process.env.SSH_TEST_BASH || 'bash'
  if (spawnSync(bash, ['-c', 'test -n "$BASH_VERSION"']).status === 0) {
    const cwd = mkdtempSync(join(tmpdir(), 'ssh-repos-'))
    try {
      for (const dir of ['a/.git', 'sub/b c/.git', 'node_modules/pkg/.git', '.hidden/.git']) mkdirSync(join(cwd, dir), { recursive: true })
      const scan = spawnSync(bash, ['-c', api.buildRepoScanCommand('.')], { cwd, encoding: 'utf8' })
      check(scan.status === 0 && api.parseRepoScanOutput(scan.stdout).join('|') === 'a|sub/b c', 'real Bash scans ordinary folders, prunes hidden and dependency folders')
    } finally { rmSync(cwd, { recursive: true, force: true }) }
  } else console.log('  skip real scan (set SSH_TEST_BASH to a Bash executable)')
}

console.log('\n' + pass + ' passed, ' + fail + ' failed')
process.exit(fail === 0 ? 0 : 1)
