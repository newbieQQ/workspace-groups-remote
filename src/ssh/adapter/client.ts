import type { Context } from '@deepseek-ai/cordis'
import remoteSshFactory from './remote-ssh-factory.generated.mjs'
import { SETTINGS_NS, registerSettingsLocale } from '../settings/i18n.ts'
import { createSettingsSection } from '../settings/index.tsx'
import { SETTINGS_CSS } from '../settings/styles.ts'
import type { RemoteSshApi, RemoteSshClientCompose, SettingsTranslate } from '../settings/contract.ts'
import { clearSettingsSection, publishSettingsSection } from './settings-bridge.ts'

/** Seam handed to the extracted vendored factory (settings face replacement). */
const remoteSshCompose: RemoteSshClientCompose = {
  settingsNamespace: SETTINGS_NS,
  createSettingsSection: (deps) => createSettingsSection({ api: deps.api }),
}

/** Instantiate the vendored remote-ssh client plugin exactly once. */
const remoteSshClient = remoteSshFactory(id => require(id), remoteSshCompose)

/**
 * Same JSON-RPC wrapper the vendored client uses for its Host half, owned by
 * this entry so the config page can build the settings section before the
 * host has declared `settings.section`.
 */
const settingsApi = (async (method: string, args?: unknown) => {
  try {
    const response = await fetch('/remote-ssh/api/' + method, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'XMLHttpRequest' },
      body: JSON.stringify(args || {}),
    })
    const payload: unknown = await response.json()
    const body = payload && typeof payload === 'object' ? payload as { ok?: unknown; value?: unknown; error?: { message?: unknown } } : undefined
    if (body && body.ok) return body.value
    return { ok: false, error: (body && typeof body.error?.message === 'string' ? body.error.message : undefined) || ('HTTP ' + response.status) }
  } catch (error) {
    return { ok: false, error: String(error instanceof Error ? error.message : error) }
  }
}) as RemoteSshApi

/** Install the locale and styles before mounting either feature. */
export function prepareSsh(ctx: Context): void {
  // The settings section declares `locale: SETTINGS_NS`, so the dictionary
  // face must be installed before the vendored half registers that slot entry.
  // (Slot rendering requires an installed locale face; registration also bumps
  // the revision so an already-mounted settings page picks the texts up.)
  ctx.effect(
    () => registerSettingsLocale(ctx.locale),
    'workspace-groups-remote: remote-ssh settings dictionaries',
  )

  // Section styles: injected once, scoped under `.rsui-root` (no global
  // selectors), removed with the fiber. `?inline` is compiled by tsdown.
  ctx.effect(() => {
    if (SETTINGS_CSS.trim() === '') return () => {}
    const style = document.createElement('style')
    style.setAttribute('data-plugin', 'workspace-groups-remote/remote-ssh-settings')
    style.textContent = SETTINGS_CSS
    document.head.appendChild(style)
    return () => { style.remove() }
  }, 'workspace-groups-remote: remote-ssh settings styles')

}

export function mountSsh(ctx: Context): void {

  // The config page's settings tab renders the same section component inside
  // the groups modal. `slots.inject('settings.section', …)` only runs once the
  // host declares that slot (the built-in settings page mounting), so publish
  // an instance built around this entry's own wrapper right away; the
  // factory's own instance takes over when its slot registration runs.
  ctx.effect(() => {
    // The bound translate is typed to this namespace's keys; the settings
    // component contract takes any string key.
    publishSettingsSection(createSettingsSection({ api: settingsApi }), ctx.locale.bind(SETTINGS_NS) as SettingsTranslate)
    return clearSettingsSection
  }, 'workspace-groups-remote: published settings section')

  remoteSshCompose.createSettingsSection = (deps) => {
    const component = createSettingsSection({ api: deps.api })
    publishSettingsSection(component, ctx.locale.bind(SETTINGS_NS) as SettingsTranslate)
    return component
  }

  remoteSshClient.apply(ctx)
}
