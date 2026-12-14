/**
 * Bridge between the merged client entry and the workspace configuration page.
 *
 * The vendored remote-ssh factory builds the maintainable settings section
 * (`src/client/rssh-settings`) inside its own `settings.section` slot
 * registration. The configuration page's third view renders that same section
 * inline, so the entry publishes the component instance (and the namespace's
 * translate function) here and the page reads it back. Module-level singleton:
 * both halves ship in one client bundle, so they share this module instance.
 *
 * Type-only imports: the bridge adds no runtime dependency on the settings
 * half.
 */
import type { SettingsSectionComponent, SettingsTranslate } from './rssh-settings/contract.ts'

/** What the configuration page needs to render the settings view. */
export interface PublishedSettingsSection {
  /** The section component built around the vendored client's `api`. */
  component: SettingsSectionComponent
  /** Translate function bound to the settings namespace (undefined = identity). */
  t: SettingsTranslate | undefined
}

let published: PublishedSettingsSection | null = null

/** Remember the section instance the vendored factory just built. */
export function publishSettingsSection(component: SettingsSectionComponent, t?: SettingsTranslate | undefined): void {
  published = { component, t }
}

/** Forget the published section (fiber dispose). */
export function clearSettingsSection(): void {
  published = null
}

/** The published section, or `null` while the settings half has not registered. */
export function readSettingsSection(): PublishedSettingsSection | null {
  return published
}
