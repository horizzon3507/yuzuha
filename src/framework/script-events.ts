import type { ClientEvents } from '@fluxerjs/core';
import type { EventData, ScriptEventData, ScriptEventName, VoiceEvent, VoiceEventName } from '../domain/events.js';
import { isGatewayEvent } from '../domain/gateway.js';
import type { GatewayEventName } from '../domain/gateway.js';
import { isVoiceEventName } from '../domain/events.js';
import type { IncomingMessage } from '../domain/messages.js';
import type { HttpPolicy } from '../services/http.js';
import { adaptClientEvent } from './events.js';
import { YuzuhaError } from '../shared/errors.js';

export interface ScriptEventDefinition {
  event: ScriptEventName;
  code: string;
  once?: boolean;
  channelID?: string;
  actorID?: string;
  ignoreBots?: boolean;
  http?: HttpPolicy;
}
export const scriptEventNames = [
  'ready', 'resumed', 'error', 'shardReady', 'shardResumed', 'shardDisconnect', 'shardReconnecting', 'shardError',
  'shardingRequired', 'messageCreate', 'messageUpdate', 'messageDelete', 'messageDeleteBulk', 'messageReactionAdd',
  'messageReactionAddMany', 'messageReactionRemove', 'messageReactionRemoveAll', 'messageReactionRemoveEmoji',
  'guildCreate', 'guildAvailable', 'guildUnavailable', 'guildUpdate', 'guildDelete', 'guildCountsUpdate', 'guildHealthUpdate',
  'guildAuditLogEntryCreate', 'channelCreate', 'channelUpdate', 'channelDelete', 'channelPinsUpdate',
  'channelRecipientAdd', 'channelRecipientRemove', 'channelMemberCountsUpdate', 'threadCreate', 'threadUpdate',
  'threadDelete', 'threadListSync', 'threadMemberUpdate', 'threadMembersUpdate', 'threadMemberListUpdate',
  'forumUnreads', 'guildMemberAdd', 'guildMemberUpdate', 'guildMemberRemove', 'guildMembersChunk', 'guildBanAdd',
  'guildBanRemove', 'guildEmojisUpdate', 'guildStickersUpdate', 'guildRoleCreate', 'guildRoleUpdate',
  'guildRoleDelete', 'voiceStateUpdate', 'voiceStateAck', 'voiceServerUpdate', 'entranceSoundPlay', 'voiceSignal',
  'operatorPassUpdate', 'voiceStatesSync', 'voiceJoinQueued', 'stageInstanceCreate', 'stageInstanceUpdate',
  'stageInstanceDelete', 'stageCountsUpdate', 'stageVoiceStatesSync', 'stageAudienceListUpdate',
  'inviteCreate', 'inviteDelete', 'typingStart', 'userUpdate', 'userConnectionsUpdate', 'presenceUpdate',
  'presenceUpdateBulk', 'webhooksUpdate',
  'messagePollVoteAdd', 'messagePollVoteRemove', 'messagePollVoteAddMany', 'messagePollVoteRemoveMany',
  'guildSoundboardSoundCreate', 'guildSoundboardSoundUpdate', 'guildSoundboardSoundDelete',
  'guildSoundboardSoundsUpdate', 'soundboardSounds', 'voiceChannelEffectSend',
  'voiceStageJoinQueued', 'voiceConnectionMigrate',
  'voiceReady', 'voiceDisconnect', 'voiceError', 'voiceServerLeave', 'voiceSpeakerStart', 'voiceSpeakerStop',
] as const satisfies readonly ScriptEventName[];

/** Falha a compilação se um evento seguro do SDK ficar sem adaptação de script. */
export type MissingScriptEvents = Exclude<ScriptEventName, typeof scriptEventNames[number]>;
const scriptEventsComplete: [MissingScriptEvents] extends [never] ? true : never = true;
void scriptEventsComplete;

export function validateScriptEvent(value: ScriptEventDefinition): void {
  if (!(scriptEventNames as readonly string[]).includes(value.event) || typeof value.code !== 'string'
    || (value.once !== undefined && typeof value.once !== 'boolean')
    || (value.ignoreBots !== undefined && typeof value.ignoreBots !== 'boolean')
    || [value.channelID, value.actorID].some(id => id !== undefined && (typeof id !== 'string' || !/^\d+$/.test(id)))) {
    throw new YuzuhaError('SCRIPT_EVENT', 'Evento de script ou opções inválidos.');
  }
}

export function adaptScriptEvent<K extends ScriptEventName>(name: K, args: unknown[]): { event: EventData<K> & ScriptEventData; message?: IncomingMessage } {
  if (isGatewayEvent(name)) return { event: args[0] as EventData<K> & ScriptEventData };
  if (isVoiceEventName(name)) {
    const value = args[0] as Readonly<VoiceEvent>;
    return { event: { name, guildID: value.guildID, channelID: value.channelID, userID: value.userID,
      userName: null, userBot: false, messageID: null, content: null, oldContent: null, emoji: null,
      ...(value.retryAfterMs !== undefined && { data: Object.freeze({ retryAfterMs: value.retryAfterMs }) }),
      errorCode: value.errorCode, errorMessage: value.errorMessage } };
  }
  return adaptClientEvent(name as Exclude<K, VoiceEventName | GatewayEventName>, args as ClientEvents[Exclude<K, VoiceEventName | GatewayEventName>]) as { event: EventData<K> & ScriptEventData; message?: IncomingMessage };
}
