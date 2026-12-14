// One DSH client registration. Preserve locale → workspace → SSH mount order.
import type { Context } from '@deepseek-ai/cordis'
import * as groupsClient from '../workspace/sidebar/groups-client.ts'
import { prepareSsh, mountSsh } from '../ssh/adapter/client.ts'

/** Services required before mounting (union of both client halves). */
export const inject = ['slots', 'sessions', 'workspaces', 'uiWorkspace', 'locale']

export function apply(ctx: Context): void {
  prepareSsh(ctx)
  groupsClient.apply(ctx)
  mountSsh(ctx)
}
