import type { GatewayDispatchEventName } from '@fluxerjs/types';

/** Public bot events documented by Fluxer but missing from ClientEvents in Fluxer.js 3.5.0. */
export const gatewayEvents = {
  GUILD_SOUNDBOARD_SOUND_CREATE: 'guildSoundboardSoundCreate',
  GUILD_SOUNDBOARD_SOUND_UPDATE: 'guildSoundboardSoundUpdate',
  GUILD_SOUNDBOARD_SOUND_DELETE: 'guildSoundboardSoundDelete',
  GUILD_SOUNDBOARD_SOUNDS_UPDATE: 'guildSoundboardSoundsUpdate',
  SOUNDBOARD_SOUNDS: 'soundboardSounds',
  MESSAGE_POLL_VOTE_ADD: 'messagePollVoteAdd',
  MESSAGE_POLL_VOTE_REMOVE: 'messagePollVoteRemove',
  MESSAGE_POLL_VOTE_ADD_MANY: 'messagePollVoteAddMany',
  MESSAGE_POLL_VOTE_REMOVE_MANY: 'messagePollVoteRemoveMany',
  VOICE_CHANNEL_EFFECT_SEND: 'voiceChannelEffectSend',
} as const;

export type GatewayEventName = typeof gatewayEvents[keyof typeof gatewayEvents];
export type DispatchName = GatewayDispatchEventName | keyof typeof gatewayEvents
  | 'RATE_LIMITED' | 'FAVORITE_ITEM_CREATE' | 'FAVORITE_ITEM_UPDATE' | 'FAVORITE_ITEMS_UPDATE'
  | 'FAVORITE_ITEM_DELETE' | 'FAVORITES_STATE_UPDATE' | 'MESSAGE_POLL_OWN_VOTES_UPDATE'
  | 'STREAM_CREATE' | 'STREAM_SERVER_UPDATE' | 'STREAM_UPDATE' | 'STREAM_DELETE';

const names = new Set<string>(Object.values(gatewayEvents));
export function isGatewayEvent(name: string): name is GatewayEventName { return names.has(name); }
