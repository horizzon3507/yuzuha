import { isAbove } from '../domain/moderation.js';
import { hasPermission } from '../domain/permissions.js';
import type { Resources } from '../ports/resources.js';
import type { SoundInput } from '../ports/resources/community.js';
import type { Transport } from '../ports/transport.js';
import { GuardError } from '../shared/errors.js';
import { AuthorizationService, MemberMemo, requireGuild } from './authorization.js';
import type { ActorScope } from './authorization.js';

function invalid(message: string): never { throw new GuardError(message, 'INVALID_ARGUMENT'); }

function topicText(value: string) {
  const text = value.trim();
  if (!text || text.length > 120) invalid('O tópico precisa ter de 1 a 120 caracteres.');
  return text;
}

function soundInput(input: Partial<SoundInput>) {
  const { name, volume, emojiID, emojiName } = input;
  if (name !== undefined && (name.trim().length < 2 || name.trim().length > 32)) invalid('Nome de som inválido.');
  if (volume !== undefined && (!Number.isFinite(volume) || volume < 0 || volume > 1)) invalid('Volume deve estar entre 0 e 1.');
  if (emojiID && emojiName) invalid('Escolha apenas um emoji.');
  return { name: name?.trim(), volume, emojiID, emojiName };
}

export function authorizeCommunity(source: Resources, transport: Transport, scope: ActorScope, memo?: MemberMemo):
  Pick<Resources, 'stages' | 'polls' | 'soundboard'> {
  const { stages, polls, soundboard } = source;
  const auth = new AuthorizationService(transport, scope, memo);
  const guild = (id: string) => {
    if (requireGuild(scope.guildID) !== id) throw new GuardError('Recurso fora do servidor atual.', 'GENERIC');
  };
  const channel = async (id: string, types?: number[]) => {
    const info = await source.channels.get(id);
    guild(info.guildID ?? '');
    if (info.id !== id || (types && !types.includes(info.type))) invalid('Canal incompatível com a operação.');
    return auth.requireBothPermissions('ViewChannel', id);
  };
  const canPlay = async (id: string) => {
    await channel(id, [2, 13]);
    await auth.requireBothPermissions('Speak', id);
    await auth.requireBothPermissions('UseSoundboard', id);
  };
  const moderator = async (id: string, speaking = false) => {
    const actors = await channel(id, [13]);
    const needed = speaking ? ['MuteMembers'] : ['ManageChannels', 'MuteMembers', 'MoveMembers'];
    for (const [index, actor] of actors.entries()) {
      const has = (flag: string) => hasPermission(actor.permissions, flag, actor.owner);
      if (!has('ModerateStage') && !needed.every(has)) throw new GuardError('Falta permissão para moderar o palco.',
        index ? 'PERMISSION_MISSING_BOT' : 'PERMISSION_MISSING_AUTHOR');
    }
    return actors;
  };
  return {
    stages: stages && {
      async get(id) { await channel(id, [13]); return stages.get(id); },
      async list(id) {
        guild(id);
        const visible = [];
        for (const item of await stages.list(id)) {
          if (item.guildID !== id) continue;
          try { await channel(item.channelID, [13]); }
          catch (error) {
            if (error instanceof GuardError && ['PERMISSION_MISSING_AUTHOR', 'PERMISSION_MISSING_BOT'].includes(error.reason)) continue;
            throw error;
          }
          visible.push(item);
        }
        return visible;
      },
      async create(id, topic, notify) {
        const text = topicText(topic);
        await moderator(id);
        if (notify) await auth.requireBothPermissions('MentionEveryone', id);
        return stages.create(id, text, notify);
      },
      async edit(id, topic) { const text = topicText(topic); await moderator(id); return stages.edit(id, text); },
      async end(id, disconnect) {
        await moderator(id);
        if (disconnect) await auth.requireBothPermissions('MoveMembers', id);
        return stages.end(id, disconnect);
      },
      async suppress(id, suppressed, target) {
        const [author, bot] = await moderator(id, true);
        if (target && target !== transport.botID) {
          if (target === scope.authorID) throw new GuardError('Não modere a si mesmo.', 'HIERARCHY');
          const member = await transport.member(scope.guildID, target);
          if (member.owner || (!author.owner && !isAbove(author, member)) || !isAbove(bot, member)) {
            throw new GuardError('O alvo deve estar abaixo do autor e do bot.', 'HIERARCHY');
          }
        }
        return stages.suppress(id, suppressed, target);
      },
      async requestToSpeak(id, raised) {
        await channel(id, [13]);
        await auth.requireBothPermissions('RequestToSpeak', id);
        return stages.requestToSpeak(id, raised);
      },
    },
    polls: polls && {
      async get(id, message, signal) {
        await channel(id);
        await auth.requireBothPermissions('ReadMessageHistory', id);
        return polls.get(id, message, signal);
      },
      async create(id, input, signal) {
        if (typeof input?.question !== 'string' || !Array.isArray(input.answers)
          || (input.visibility !== undefined && ![0, 1, 2].includes(input.visibility))
          || (input.multiple !== undefined && typeof input.multiple !== 'boolean')
          || (input.anonymous !== undefined && typeof input.anonymous !== 'boolean')) invalid('Formato de enquete inválido.');
        const poll = { ...input, answers: [...input.answers] };
        if (!poll.question.trim() || !poll.answers.length || poll.answers.length > 100 || poll.answers.some(v => typeof v !== 'string' || !v.trim())
          || (poll.hours !== undefined && (!Number.isSafeInteger(poll.hours) || poll.hours < 1 || poll.hours > 768))) {
          invalid('Enquete inválida. Confira pergunta, opções e duração.');
        }
        await channel(id);
        await auth.requireBothPermissions('SendMessages', id);
        await auth.requireBothPermissions('SendPolls', id);
        return polls.create(id, poll, signal);
      },
      async voters(id, message, answer, limit = 25, after, signal) {
        if (!Number.isSafeInteger(answer) || answer < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
          invalid('Resposta ou limite inválido.');
        }
        await channel(id);
        await auth.requireBothPermissions('ReadMessageHistory', id);
        return polls.voters(id, message, answer, limit, after, signal);
      },
      async end(id, message, signal) {
        await channel(id);
        await auth.requirePermission('ManageMessages', false, undefined, id);
        return polls.end(id, message, signal);
      },
    },
    soundboard: soundboard && {
      source: soundboard.source && ((id, sound, signal) => {
        requireGuild(scope.guildID);
        return soundboard.source!(id, sound, signal);
      }),
      async list(id) { if (id !== undefined) guild(id); return soundboard.list(id); },
      async get(id, sound) { guild(id); return soundboard.get(id, sound); },
      async create(id, data, input) {
        guild(id);
        const value = soundInput(input);
        if (!value.name || data.length > 699080 || !/^data:audio\/(?:mpeg|ogg);base64,[A-Za-z0-9+/]+={0,2}$/.test(data)
          || Buffer.byteLength(data.slice(data.indexOf(',') + 1), 'base64') > 524288) invalid('Som inválido ou acima de 512 KiB.');
        await auth.requireBothPermissions('CreateExpressions');
        return soundboard.create(id, data, { ...value, name: value.name });
      },
      async edit(id, sound, input) {
        guild(id);
        const value = soundInput(input);
        await auth.requireBothPermissions('ManageExpressions');
        return soundboard.edit(id, sound, value);
      },
      async delete(id, sound) {
        guild(id);
        await auth.requireBothPermissions('ManageExpressions');
        return soundboard.delete(id, sound);
      },
      entrance: soundboard.entrance && (async (id, signal) => {
        await canPlay(id);
        return soundboard.entrance!(id, signal);
      }),
      async send(id, sound, origin) {
        await canPlay(id);
        if (origin && origin !== scope.guildID) await auth.requireBothPermissions('UseExternalSounds', id);
        return soundboard.send(id, sound, origin);
      },
    },
  };
}
