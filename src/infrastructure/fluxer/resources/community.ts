import type { Client, StageInstance } from '@fluxerjs/core';
import { FluxerAPI } from '../../../api.js';
import type { Schemas } from '../../../api.js';
import type { PollsResources, SoundboardResources, SoundInput, StagesResources } from '../../../ports/resources/community.js';
import { GuardError } from '../../../shared/errors.js';

function stageInfo(stage: StageInstance) {
  return { id: stage.id, guildID: stage.guildId, channelID: stage.channelId, topic: stage.topic,
    privacyLevel: stage.privacyLevel, discoverableDisabled: stage.discoverableDisabled,
    guildScheduledEventID: stage.guildScheduledEventId, createdTimestamp: stage.createdTimestamp,
    createdAt: stage.createdAt.toISOString() };
}

export function createStages(client: Client): StagesResources {
  const stage = async (id: string) => {
    const channel = await client.channels.fetch(id);
    if (!channel.isStage()) throw new GuardError('O canal deve ser um palco.', 'INVALID_ARGUMENT');
    return channel;
  };
  const live = async (id: string) => (await stage(id)).fetchStageInstance();
  return {
    async get(id) { return stageInfo(await live(id)); },
    async list(id) { return Array.from((await client.guilds.fetch(id)).stageInstances.values(), stageInfo); },
    async create(id, topic, notify) {
      return stageInfo(await (await stage(id)).createStageInstance({ topic, sendStartNotification: notify }));
    },
    async edit(id, topic) {
      const instance = await live(id);
      return stageInfo(await instance.setTopic(topic));
    },
    async end(id, disconnectAll) { await (await live(id)).delete({ disconnectAll }); },
    async suppress(id, enabled, user) { await (await stage(id)).setSuppressed(enabled, user); },
    async requestToSpeak(id, raised) { await (await stage(id)).setRequestToSpeak(raised); },
  };
}

export function createPolls(client: Client): PollsResources {
  const api = new FluxerAPI(client);
  return {
    async get(channel_id, message_id, signal) {
      const { poll } = await api.request('get_message', { path: { channel_id, message_id }, signal });
      if (!poll) return null;
      const { results, results_visibility: visibility } = poll;
      const visible = visibility === 0 || results?.is_finalized;
      return {
        question: poll.question.text, expiry: poll.expiry, visibility,
        multiple: poll.allow_multiselect, anonymous: poll.anonymous_voting,
        answers: poll.answers.map(({ answer_id, poll_media }) => ({
          id: answer_id, text: poll_media.text, emojiID: poll_media.emoji?.id ?? null, emojiName: poll_media.emoji?.name ?? null,
        })),
        results: visible && results ? { final: results.is_finalized, total: results.total_votes,
          counts: (results.answer_counts ?? []).map(({ id, count }) => ({ id, count })) } : null,
      };
    },
    async create(channel_id, poll, signal) {
      const response = await api.request('send_message', { path: { channel_id }, signal, body: {
        allowed_mentions: { parse: [] }, poll: { question: { text: poll.question },
          answers: poll.answers.map(text => ({ poll_media: { text } })), duration: poll.hours,
          allow_multiselect: poll.multiple, anonymous_voting: poll.anonymous, results_visibility: poll.visibility },
      } });
      return response.id;
    },
    async voters(channel_id, message_id, answer_id, limit, after, signal) {
      const path = { channel_id, message_id, answer_id };
      const message = await api.request('get_message', { path, signal });
      if (!message.poll || message.poll.anonymous_voting || message.poll.results_visibility !== 0) {
        throw new GuardError('Somente enquetes públicas com resultados visíveis permitem consultar votos.', 'GENERIC');
      }
      const page = await api.request('list_poll_answer_voters', { path, query: { limit, after }, signal });
      return page.users.map(user => user.id);
    },
    async end(channel_id, message_id, signal) {
      await api.request('end_poll', { path: { channel_id, message_id }, signal });
    },
  };
}

function soundInfo(item: Schemas['SoundboardSoundResponse']) {
  return { id: item.sound_id, name: item.name, volume: item.volume, guildID: item.guild_id ?? null,
    emojiID: item.emoji_id, emojiName: item.emoji_name, available: item.available };
}

function soundBody(input: Partial<SoundInput>) {
  return { name: input.name, volume: input.volume, emoji_id: input.emojiID, emoji_name: input.emojiName };
}

export function createSoundboard(client: Client): SoundboardResources {
  const api = new FluxerAPI(client);
  return {
    async source(guild_id, sound_id, signal) {
      const { id, name, icon, features } = await api.request('get_soundboard_sound_guild', { path: { guild_id, sound_id }, signal });
      return { id, name, icon, features: [...features] };
    },
    async list(guild_id) {
      const items = guild_id === undefined ? await api.request('list_default_soundboard_sounds')
        : (await api.request('list_guild_soundboard_sounds', { path: { guild_id } })).items;
      return items.map(soundInfo);
    },
    async get(guild_id, sound_id) {
      return soundInfo(await api.request('get_guild_soundboard_sound', { path: { guild_id, sound_id } }));
    },
    async create(guild_id, sound, input) {
      return soundInfo(await api.request('create_guild_soundboard_sound', { path: { guild_id },
        body: { ...soundBody(input), name: input.name, sound } }));
    },
    async edit(guild_id, sound_id, input) {
      return soundInfo(await api.request('update_guild_soundboard_sound', { path: { guild_id, sound_id }, body: soundBody(input) }));
    },
    async delete(guild_id, sound_id) { await api.request('delete_guild_soundboard_sound', { path: { guild_id, sound_id } }); },
    async entrance(channel_id, signal) {
      await api.request('send_custom_call_sound', { path: { channel_id }, signal });
    },
    async send(channel_id, sound_id, source_guild_id) {
      await api.request('send_soundboard_sound', { path: { channel_id }, body: { sound_id, source_guild_id } });
    },
  };
}
