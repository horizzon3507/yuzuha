import { AttachmentBuilder, Message, MessageAttachmentFlags } from '@fluxerjs/core';
import type { Client, MessageAttachment, MessageEmbed, MessageEmbedMedia } from '@fluxerjs/core';
import { Routes } from '@fluxerjs/types';
import type { ReceivedEmbed, ReceivedEmbedMedia } from '../../../domain/messages.js';
import { limitOf } from '../../../ports/resources/common.js';
import type { AttachmentSpec, BinaryAttachmentSpec } from '../../../ports/resources/common.js';
import { YuzuhaError } from '../../../errors.js';
import type { BulkFetchRawChannel, MessageInfo, MessageSearchInput, MessageSearchPage, MessagesResources, PurgeResult } from '../../../ports/resources/messages.js';
import { preloadChannels } from '../../../domain/resource-batches.js';
import { messageSearchInput, pinnedMessagesInput, purgeInput, reactionUsersInput } from '../../../domain/message-query.js';
import { toUserInfo } from './users.js';
import { toThreadInfo } from './threads.js';

function receivedMedia(media: MessageEmbedMedia | null): ReceivedEmbedMedia | null {
  return media && { url: media.url, proxyURL: media.proxyUrl, contentType: media.contentType,
    width: media.width, height: media.height, description: media.description };
}

function receivedEmbed(embed: MessageEmbed): ReceivedEmbed {
  return {
    type: embed.type, url: embed.url, title: embed.title, color: embed.color,
    timestamp: embed.timestamp ? embed.timestamp.toISOString() : null, description: embed.description,
    author: embed.author && { name: embed.author.name, url: embed.author.url, iconURL: embed.author.iconUrl },
    image: receivedMedia(embed.image), thumbnail: receivedMedia(embed.thumbnail),
    footer: embed.footer && { text: embed.footer.text, iconURL: embed.footer.iconUrl },
    fields: embed.fields.map(field => ({ name: field.name, value: field.value, inline: field.inline })),
    provider: embed.provider && { name: embed.provider.name, url: embed.provider.url, iconURL: embed.provider.iconUrl },
    video: receivedMedia(embed.video), audio: receivedMedia(embed.audio), nsfw: embed.nsfw,
    children: embed.children.map(receivedEmbed), html: embed.html, htmlWidth: embed.htmlWidth, htmlHeight: embed.htmlHeight,
  };
}

export function toMessageInfo(message: Message): MessageInfo {
  const sticker = (item: Message['stickers'][number]) => ({ id: item.id, name: item.name, description: item.description,
    tags: [...item.tags], animated: item.animated, url: item.url, createdTimestamp: item.createdTimestamp,
    createdAt: item.createdAt.toISOString() });
  const attachment = (item: MessageAttachment) => ({
    id: item.id, name: item.filename, url: item.url ?? '', size: item.size, contentType: item.contentType,
    description: item.description, spoiler: (item.flags & MessageAttachmentFlags.IS_SPOILER) !== 0,
  });
  return {
    guildID: message.guildId ?? null,
    author: toUserInfo(message.author), partial: message.partial ?? false,
    flags: message.flags?.bitfield.toString() ?? '0', type: message.type ?? 0, tts: message.tts ?? false,
    nonce: message.nonce ?? null, webhookId: message.webhookId ?? null,
    editedAt: message.editedAt?.toISOString() ?? null, mentionEveryone: message.mentionEveryone ?? false,
    mentionRoles: [...message.mentionRoles ?? []], mentions: (message.mentions ?? []).map(toUserInfo),
    nsfwEmojis: [...message.nsfwEmojis ?? []], messageReference: message.messageReference ? { ...message.messageReference } : null,
    stickers: (message.stickers ?? []).map(sticker),
    reactions: [...message.reactions?.cache.values() ?? []].map(item => ({ messageID: item.messageId,
      channelID: item.channelId, guildID: item.guildId, count: item.count, me: item.me,
      emoji: { ...item.emoji }, emojiIdentifier: item.emojiIdentifier })),
    call: message.call ? { participants: [...message.call.participants], endedAt: message.call.endedAt?.toISOString() ?? null } : null,
    thread: message.thread ? toThreadInfo(message.thread) : null,
    referencedMessage: message.referencedMessage ? { id: message.referencedMessage.id, channelID: message.referencedMessage.channelId,
      authorID: message.referencedMessage.author.id, content: message.referencedMessage.content } : null,
    messageSnapshots: (message.messageSnapshots ?? []).map(item => ({ content: item.content,
      createdAt: item.createdAt.toISOString(), editedAt: item.editedAt?.toISOString() ?? null,
      mentionUserIds: [...item.mentionUserIds], mentionRoles: [...item.mentionRoles], type: item.type,
      embeds: item.embeds.map(receivedEmbed), attachments: item.attachments.map(attachment), stickers: item.stickers.map(sticker) })),
    id: message.id, channelID: message.channelId, authorID: message.author.id,
    authorName: message.author.username, content: message.content,
    createdTimestamp: message.createdAt.getTime(), pinned: message.pinned,
    attachments: [...message.attachments.values()].map(attachment),
    embeds: message.embeds.map(receivedEmbed),
  };
}

function order(messages: MessageInfo[]): MessageInfo[] {
  return [...messages].sort((a, b) => b.createdTimestamp - a.createdTimestamp);
}

import { isNotFound, isTransientError, isUndeliveredSend, withRetry } from '../../../services/retry.js';
import type { Reliability } from '../../../services/retry.js';

/** Falha da própria rota em lote (ex.: 404/405/501), distinta de erros de permissão ou parciais. */
function isRouteLevelError(error: unknown): boolean {
  const candidate = error as { status?: unknown; code?: unknown } | null | undefined;
  return candidate?.status === 404 || candidate?.status === 405 || candidate?.status === 501
    || candidate?.code === 'NOT_FOUND' || candidate?.code === 'METHOD_NOT_ALLOWED';
}

export function createMessagesResources(client: Client, reliability: Reliability = {}): MessagesResources {
  const textChannel = async (channelID: string) => {
    const channel = await client.channels.fetch(channelID, { force: true });
    if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
    return channel;
  };
  const deleteEach = async (channelID: string, ids: readonly string[]): Promise<string[]> => {
    const deleted: string[] = [];
    for (const id of ids) {
      try {
        await client.rest.delete(Routes.channelMessage(channelID, id), { auth: true });
        deleted.push(id);
      } catch (error) {
        if (isNotFound(error)) continue;
        throw error;
      }
    }
    return deleted;
  };
  const send = async (channelID: string, files: (AttachmentSpec | BinaryAttachmentSpec)[], content?: string): Promise<string> => {
    if (files.length < 1 || files.length > 10 || files.reduce((size, file) => size + ('data' in file ? file.data.byteLength : 0), 0) > 10_000_000) {
      throw new YuzuhaError('ATTACHMENTS', 'Envie de 1 a 10 anexos, com até 10 MB de bytes no total.');
    }
    const builders = files.map(file => {
      if (!file.name.trim() || file.name.length > 255) throw new YuzuhaError('ATTACHMENT_NAME', 'Nome de anexo deve ter de 1 a 255 caracteres.');
      const builder = new AttachmentBuilder('data' in file ? Buffer.from(file.data) : file.url,
        { name: file.name, description: file.description });
      if (file.spoiler) builder.setSpoiler();
      return builder;
    });
    return (await client.channels.send(channelID, { content, files: builders,
      attachments: builders.map((builder, id) => builder.toJSON(id)),
      allowedMentions: { parse: [], repliedUser: false },
    })).id;
  };
  const search = async (rawInput: MessageSearchInput): Promise<MessageSearchPage> => {
    const input = messageSearchInput(rawInput);
    const result = await client.searchMessages({ content: input.content,
      contextGuildId: input.guildID, contextChannelId: input.channelID,
      channelIds: input.channelIDs ?? (input.channelID ? [input.channelID] : undefined),
      authorIds: input.authorIDs ?? (input.authorID ? [input.authorID] : undefined),
      hitsPerPage: limitOf(input.limit, 25, 100), cursor: input.cursor,
      ...(input.contents === undefined ? {} : { contents: input.contents }),
      ...(input.exactPhrases === undefined ? {} : { exactPhrases: input.exactPhrases }),
      ...(input.excludeChannelIDs === undefined ? {} : { excludeChannelIds: input.excludeChannelIDs }),
      ...(input.excludeAuthorIDs === undefined ? {} : { excludeAuthorIds: input.excludeAuthorIDs }),
      ...(input.authorType === undefined ? {} : { authorType: input.authorType }),
      ...(input.excludeAuthorType === undefined ? {} : { excludeAuthorType: input.excludeAuthorType }),
      ...(input.mentions === undefined ? {} : { mentions: input.mentions }),
      ...(input.excludeMentions === undefined ? {} : { excludeMentions: input.excludeMentions }),
      ...(input.mentionEveryone === undefined ? {} : { mentionEveryone: input.mentionEveryone }),
      ...(input.pinned === undefined ? {} : { pinned: input.pinned }),
      ...(input.includeNsfw === undefined ? {} : { includeNsfw: input.includeNsfw }),
      ...(input.has === undefined ? {} : { has: input.has }),
      ...(input.excludeHas === undefined ? {} : { excludeHas: input.excludeHas }),
      ...(input.minID === undefined ? {} : { minId: input.minID }),
      ...(input.maxID === undefined ? {} : { maxId: input.maxID }),
      ...(input.sortBy === undefined ? {} : { sortBy: input.sortBy }),
      ...(input.sortOrder === undefined ? {} : { sortOrder: input.sortOrder }),
      ...(input.page === undefined ? {} : { page: input.page }) });
    if ('indexing' in result) return { indexing: true, messages: [], total: 0, cursor: null };
    return { indexing: false, messages: result.messages.map(data => toMessageInfo(new Message(client, data))),
      total: result.total, cursor: result.cursor ?? null };
  };
  return {
    async preload(channelIDs) {
      const ids = preloadChannels(channelIDs);
      const result = await client.preloadMessages(ids);
      return Object.fromEntries(ids.map(id => [id, result[id] ? toMessageInfo(new Message(client, result[id])) : null]));
    },
    async cached(channelID, messageID) {
      const channel = client.channels.get(channelID);
      const message = channel?.isTextBased() ? channel.messages.get(messageID) : undefined;
      return message ? toMessageInfo(message) : null;
    },
    async fetch(channelID: string, messageID: string): Promise<MessageInfo> {
      return toMessageInfo(await client.channels.fetchMessage(channelID, messageID));
    },
    async list(channelID, limit, cursor = {}): Promise<MessageInfo[]> {
      if (Object.values(cursor).filter(value => value !== undefined).length > 1) {
        throw new YuzuhaError('MESSAGE_CURSOR', 'Use apenas um cursor: before, after ou around.');
      }
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
      const messages = await channel.messages.fetch({ limit: limitOf(limit, 20, 100), ...cursor });
      return order([...messages.values()].map(toMessageInfo));
    },
    async pin(channelID: string, messageID: string): Promise<void> {
      await (await client.channels.fetchMessage(channelID, messageID)).pin();
    },
    async unpin(channelID: string, messageID: string): Promise<void> {
      await (await client.channels.fetchMessage(channelID, messageID)).unpin();
    },
    async pinned(channelID: string, limit?: number): Promise<MessageInfo[]> {
      if (limit !== undefined) limit = pinnedMessagesInput({ limit }).limit;
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
      const messages = limit === undefined
        ? await channel.fetchPinnedMessages()
        : await channel.fetchPinnedMessagesPage({ limit }).then(page => page.messages);
      return order(messages.map(toMessageInfo));
    },
    async pinnedPage(channelID, input) {
      const options = pinnedMessagesInput(input);
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
      const page = await channel.fetchPinnedMessagesPage(options);
      return { messages: page.messages.map(toMessageInfo), pinnedAt: [...page.pinnedAt], hasMore: page.hasMore,
        nextBefore: page.hasMore ? page.pinnedAt.at(-1) ?? null : null };
    },
    sendFiles: send,
    async dm(userID, content): Promise<string> {
      const user = await client.users.fetch(userID);
      return (await user.send({ content, allowedMentions: { parse: [], repliedUser: false } })).id;
    },
    async forward(channelID, sourceChannelID, messageID): Promise<string> {
      return (await client.channels.send(channelID, {
        forward: { channelId: sourceChannelID, messageId: messageID },
        allowedMentions: { parse: [], repliedUser: false },
      })).id;
    },
    search,
    searchAll: search,
    async bulkFetch(requests, input): Promise<MessageInfo[] | BulkFetchRawChannel[]> {
      const options = requests.map(request => ({ channelId: request.channelID, limit: request.limit,
        ...(request.before === undefined ? {} : { before: request.before }),
        ...(request.after === undefined ? {} : { after: request.after }),
        ...(request.around === undefined ? {} : { around: request.around }) }));
      if (input?.hydrate === false) {
        const raw = await client.bulkFetchMessages(options, { hydrate: false });
        return raw.channels.map(channel => ({ channelID: channel.channel_id, messages: channel.messages }));
      }
      const result = await client.bulkFetchMessages(options);
      return result.channels.flatMap(channel => [...channel.messages.values()].map(toMessageInfo));
    },
    sendBytes: send,
    sendAttachments: send,
    async removeReaction(channelID, messageID, emoji, userID): Promise<void> {
      await (await client.channels.fetchMessage(channelID, messageID)).removeReaction(emoji, userID);
    },
    async clearReactions(channelID, messageID, emoji): Promise<void> {
      const message = await client.channels.fetchMessage(channelID, messageID);
      if (emoji === undefined) await message.removeAllReactions();
      else await message.removeReactionEmoji(emoji);
    },
    async reactionUsers(channelID, messageID, emoji, limit = 100, after): Promise<string[]> {
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
        throw new YuzuhaError('MESSAGE_LIMIT', 'Limite deve ser um inteiro entre 1 e 100.');
      }
      const message = await client.channels.fetchMessage(channelID, messageID);
      return (await message.fetchReactionUsers(emoji, { limit, after })).map(user => user.id);
    },
    async reactionUsersPage(channelID, messageID, emoji, limit, after) {
      const input = reactionUsersInput({ limit, after });
      if (!emoji.trim()) throw new YuzuhaError('MESSAGE_ARGUMENT', 'Emoji é obrigatório.');
      const message = await client.channels.fetchMessage(channelID, messageID);
      const page = await message.fetchReactionUsersPage(emoji, input);
      return { users: page.users.map(user => user.id), hasMore: page.hasMore, nextAfter: page.nextAfter };
    },
    async deleteAttachment(channelID, messageID, attachmentID): Promise<void> {
      await withRetry(async attempt => {
        await (await client.channels.fetchMessage(channelID, messageID)).deleteAttachment(attachmentID).catch(error => {
          if (attempt > 0 && isNotFound(error)) return;
          throw error;
        });
      }, reliability);
    },
    async crosspost(channelID, messageID) {
      const message = await client.channels.fetchMessage(channelID, messageID);
      return toMessageInfo(await message.crosspost());
    },
    async crosspostSource(channelID, messageID) {
      const message = await client.channels.fetchMessage(channelID, messageID);
      const source = await message.fetchCrosspostSource();
      return { guildID: source.guild.id, name: source.guild.name, icon: source.guild.icon ?? null };
    },
    async sendTo(channelID, content): Promise<string> {
      return withRetry(() => client.channels.send(channelID, { content, allowedMentions: { parse: [], repliedUser: false } }).then(m => m.id),
        reliability, isUndeliveredSend);
    },
    async bulkDelete(channelID, messageIDs, options): Promise<string[]> {
      if (options?.fallback !== undefined && options.fallback !== 'each') {
        throw new YuzuhaError('BULK_DELETE_OPTIONS', 'fallback aceita somente each.');
      }
      const channel = await withRetry(() => textChannel(channelID), reliability);
      if (options?.fallback !== 'each') {
        return withRetry(() => channel.bulkDelete(messageIDs), reliability);
      }
      if (typeof channel.bulkDelete !== 'function') return deleteEach(channelID, messageIDs);
      try {
        return await withRetry(() => channel.bulkDelete(messageIDs), reliability);
      } catch (error) {
        if (!isRouteLevelError(error)) throw error;
        // A fase por mensagem não é retentada: repeti-la perderia os IDs já apagados.
        return deleteEach(channelID, messageIDs);
      }
    },
    async purge(channelID, rawInput): Promise<PurgeResult> {
      const input = purgeInput(rawInput);
      const include = new Set(input.include ?? []);
      const channel = await textChannel(channelID);
      const candidates: string[] = [];
      let scanned = 0, before: string | undefined;
      while (scanned < input.limit) {
        const wanted = Math.min(100, input.limit - scanned);
        const page = await withRetry(() => channel.messages.fetch({ limit: wanted, ...(before === undefined ? {} : { before }) }), reliability);
        if (page.size === 0) break;
        scanned += page.size;
        for (const message of page.values()) {
          if (before === undefined || BigInt(message.id) < BigInt(before)) before = message.id;
          if (include.has(message.id)) continue;
          if (input.authorID !== undefined && message.author.id !== input.authorID) continue;
          candidates.push(message.id);
        }
        if (page.size < wanted) break;
      }
      const batch = [...new Set([...include, ...candidates])];
      const deletedIDs: string[] = [];
      let via: PurgeResult['via'] = 'bulk';
      let bulkUnavailable = typeof channel.bulkDelete !== 'function';
      for (let index = 0; index < batch.length; index += 100) {
        const chunk = batch.slice(index, index + 100);
        if (!bulkUnavailable) {
          try {
            deletedIDs.push(...await withRetry(() => channel.bulkDelete(chunk), reliability));
            continue;
          } catch (error) {
            if (!isRouteLevelError(error)) throw error;
            bulkUnavailable = true;
          }
        }
        via = 'each';
        deletedIDs.push(...await deleteEach(channelID, chunk));
      }
      const deleted = deletedIDs.length - deletedIDs.filter(id => include.has(id)).length;
      return { deleted, deletedIDs, via };
    },
    async bulkDeleteOwn(channelID): Promise<void> {
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
      await channel.bulkDeleteMyMessages();
    },
    async acknowledgePins(channelID): Promise<void> {
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
      await channel.acknowledgePins();
    },
    async clearReadState(channelID): Promise<void> {
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isTextBased()) throw new YuzuhaError('CHANNEL_TEXT', 'Canal sem suporte a mensagens.');
      await channel.clearReadState();
    },
    async purgeDM(channelID): Promise<number> {
      const channel = await client.channels.fetch(channelID, { force: true });
      if (!channel.isDM()) throw new YuzuhaError('CHANNEL_DM', 'Esta operação exige um canal de DM.');
      if (Number(channel.type) !== 999) throw new YuzuhaError('CHANNEL_NOTES', 'purgeDM só funciona no canal de anotações pessoais.');
      return channel.purgeMessages();
    },
  };
}
