import { fluxerHttpFunctions } from './fluxer-http.js';
import { communityFunctions } from './community.js';
import type { Runtime } from '../runtime/runtime.js';
import type { FunctionDefinition } from '../runtime/types.js';
import { channelFunctions } from './native-channels.js';
import { collectorFunctions } from './native-collectors.js';
import { expressionFunctions } from './native-expressions.js';
import { inviteFunctions } from './native-invites.js';
import { resourceMessageFunctions } from './native-messages.js';
import { roleFunctions } from './native-roles.js';
import { threadFunctions } from './native-threads.js';
import { userFunctions } from './native-users.js';
import { webhookFunctions } from './native-webhooks.js';
import { contextFunctions } from './context.js';
import { embedFunctions } from './embeds.js';
import { payloadFunctions } from './payload.js';
import { flowFunctions } from './flow.js';
import { guardFunctions } from './guards.js';
import { httpFunctions } from './http.js';
import { languageFunctions } from './language/index.js';
import { messageFunctions } from './messages.js';
import { moderationFunctions } from './moderation.js';
import { scheduleFunctions } from './schedule.js';
import { storageFunctions } from './storage.js';
import { valueFunctions } from './values.js';
import { resourceExtras } from './resource-extras.js';
import { eventFunctions } from './events.js';
import { canvasFunctions } from './canvas.js';
import { pureCdnFunctions } from './pure-cdn.js';
import { pureFlagFunctions } from './pure-flags.js';
import { pureUtilFunctions } from './pure-utils.js';
import { pureErrorFunctions } from './pure-errors.js';
import { pureCollectionFunctions } from './pure-collections.js';
import { resourceOperations } from './resource-operations.js';
import { resourceDiagnostics } from './resource-diagnostics.js';
import { entityInfoFunctions } from './entities-info.js';
import { entityGuildFunctions } from './entities-guild.js';
import { entityChannelFunctions } from './entities-channels.js';
import { entityMessageFunctions } from './entities-messages.js';
import { entityMemberFunctions } from './entities-members.js';
import { voiceFunctions } from './voice.js';
import { musicFunctions } from './music.js';

export const builtinFunctions: FunctionDefinition[] = [
  ...contextFunctions, ...flowFunctions, ...guardFunctions, ...valueFunctions,
  ...messageFunctions, ...embedFunctions, ...payloadFunctions, ...moderationFunctions, ...storageFunctions,
  ...userFunctions, ...roleFunctions, ...channelFunctions, ...resourceMessageFunctions,
  ...collectorFunctions, ...webhookFunctions, ...expressionFunctions, ...threadFunctions,
  ...inviteFunctions, ...languageFunctions, ...scheduleFunctions, ...httpFunctions,
  ...resourceExtras,
  ...canvasFunctions,
  ...eventFunctions,
  ...pureCdnFunctions, ...pureFlagFunctions,
  ...pureUtilFunctions, ...pureErrorFunctions, ...pureCollectionFunctions,
  ...resourceOperations,
  ...resourceDiagnostics,
  ...entityInfoFunctions,
  ...entityGuildFunctions,
  ...entityChannelFunctions,
  ...entityMessageFunctions,
  ...entityMemberFunctions,
  ...voiceFunctions,
  ...communityFunctions,
  ...fluxerHttpFunctions,
  ...musicFunctions,
];

export function registerBuiltins(runtime: Runtime): Runtime {
  return runtime.registerAll(builtinFunctions);
}
