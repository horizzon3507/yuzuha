import { AttachmentBuilder, Message, MessageAttachmentFlags, Routes, Webhook, type Client } from '@fluxerjs/core';
import {
  normalizeWebhookEditInput,
  normalizeWebhookMessageEditInput,
  normalizeWebhookMessageOptions,
  normalizeWebhookSendInput,
  validateWebhookID,
  validateWebhookMessageID,
  validateWebhookToken,
} from '../../../domain/webhooks.js';
import type { WebhookFileInput } from '../../../domain/webhooks.js';
import { GuardError, PartialModerationError, ScriptError, StopExecution, YuzuhaError } from '../../../errors.js';
import { FluxerAPI, type Schemas } from '../../../api.js';
import type { WebhookInfo, WebhooksResources } from '../../../ports/resources/webhooks.js';
import { allowedMentions, embedBuilder, wireAllowedMentions } from '../payload.js';
import { toMessageInfo } from './messages.js';
import { toUserInfo } from './users.js';

const FILE_FETCH_TIMEOUT_MS = 30_000;
const MAX_TOTAL_BYTES = 10_000_000;

function webhookFromToken(client: Client, webhookID: string, token: string): Webhook {
  return new Webhook(client, {
    id: webhookID,
    guild_id: '',
    channel_id: '',
    name: 'Webhook',
    avatar: null,
    token,
    user: {
      id: webhookID,
      username: 'webhook',
      discriminator: '0',
      global_name: null,
      avatar: null,
      avatar_color: null,
      flags: 0,
    },
  } as never);
}

function toWebhookInfo(webhook: Webhook): WebhookInfo {
  return { id: webhook.id, name: webhook.name, channelID: webhook.channelId, guildID: webhook.guildId, token: webhook.token,
    avatar: webhook.avatar, avatarURL: webhook.avatarURL?.() ?? null, createdTimestamp: webhook.createdTimestamp,
    createdAt: webhook.createdAt?.toISOString(), type: webhook.type,
    user: webhook.user ? toUserInfo(webhook.user) : undefined };
}

function reasonHeaders(reason: string | undefined): { headers?: Record<string, string> } {
  if (reason === undefined || reason === '') return {};
  return { headers: { 'X-Audit-Log-Reason': encodeURIComponent(reason) } };
}

async function webhookChannel(client: Client, channelID: string, message: string) {
  const channel = await client.channels.fetch(channelID);
  if (!channel.isGuild() || typeof (channel as { createWebhook?: unknown }).createWebhook !== 'function') {
    throw new YuzuhaError('WEBHOOK_CHANNEL', message);
  }
  return channel;
}

function buildAttachmentBuilders(files: readonly WebhookFileInput[]): AttachmentBuilder[] {
  return files.map(file => {
    const builder = new AttachmentBuilder(
      'data' in file ? Buffer.from(file.data) : file.url,
      { name: file.name, ...(file.description === undefined ? {} : { description: file.description }) },
    );
    if (file.spoiler) builder.setSpoiler();
    return builder;
  });
}

function attachmentWireMeta(builders: readonly AttachmentBuilder[]): Record<string, unknown>[] {
  return builders.map((builder, id) => ({
    ...builder.toJSON(id),
    ...(builder.spoiler ? { flags: MessageAttachmentFlags.IS_SPOILER } : {}),
  }));
}

async function resolveUploadFiles(builders: readonly AttachmentBuilder[]): Promise<{ name: string; data: Uint8Array; filename: string }[]> {
  let totalBytes = 0;
  const resolved: { name: string; data: Uint8Array; filename: string }[] = [];
  for (const builder of builders) {
    if (builder.url !== null) {
      let response: Response;
      try {
        response = await fetch(builder.url, { signal: AbortSignal.timeout(FILE_FETCH_TIMEOUT_MS) });
      } catch (cause) {
        throw new YuzuhaError('ATTACHMENT_URL', `Falha ao baixar anexo: ${builder.url}.`, { cause });
      }
      if (!response.ok) {
        throw new YuzuhaError('ATTACHMENT_URL', `Falha ao baixar anexo (${response.status}): ${builder.url}.`);
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      totalBytes += bytes.byteLength;
      if (totalBytes > MAX_TOTAL_BYTES) {
        throw new YuzuhaError('ATTACHMENTS', 'Envie de 1 a 10 anexos, com até 10 MB de bytes no total.');
      }
      resolved.push({ name: builder.filename, data: bytes, filename: builder.filename });
      continue;
    }
    const raw = builder.attachment;
    const bytes = raw instanceof Uint8Array
      ? raw
      : raw instanceof ArrayBuffer
        ? new Uint8Array(raw)
        : raw instanceof Blob
          ? new Uint8Array(await raw.arrayBuffer())
          : new Uint8Array(0);
    totalBytes += bytes.byteLength;
    if (totalBytes > MAX_TOTAL_BYTES) {
      throw new YuzuhaError('ATTACHMENTS', 'Envie de 1 a 10 anexos, com até 10 MB de bytes no total.');
    }
    resolved.push({ name: builder.filename, data: bytes, filename: builder.filename });
  }
  return resolved;
}

// SDK errors can include the token-bearing request path. Keep it outside script diagnostics.
async function webhookRequest<T>(request: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  try { return await request(); }
  catch (error) {
    signal?.throwIfAborted();
    if (error instanceof GuardError || error instanceof PartialModerationError || error instanceof ScriptError || error instanceof StopExecution) throw error;
    if (error instanceof TypeError) throw new GuardError('Formato de webhook inválido.', 'INVALID_ARGUMENT');
    throw new YuzuhaError('WEBHOOK_REQUEST', 'Falha na integração de webhook.');
  }
}

export function createWebhooksResources(client: Client): WebhooksResources {
  const api = new FluxerAPI(client, { validation: 'strict' });
  const endpoint = async (id: string, token?: string) => ({
    webhook_id: validateWebhookID(id),
    token: validateWebhookToken(token ?? (await Webhook.fetch(client, id)).token),
  });
  return {
    async profile(id, signal, token) {
      const path = await endpoint(id, token);
      const data = await webhookRequest(() => api.request('get_webhook_with_token', { path, signal }), signal);
      return { id: data.id, guildID: data.guild_id, channelID: data.channel_id,
        name: data.name, avatar: data.avatar, type: data.type, token: null };
    },
    async callback(id, { service, body, event, delivery }, signal, token) {
      const path = await endpoint(id, token);
      await webhookRequest(async () => {
        switch (service) {
          case 'github':
            return api.request('execute_github_webhook', { path, signal, body: body as Schemas['GitHubWebhook'],
              header: { 'x-github-event': event, 'x-github-delivery': delivery } });
          case 'instatus': return api.request('execute_instatus_webhook', { path, signal, body });
          case 'libredesk': return api.request('execute_libredesk_webhook', { path, signal, body: body as Schemas['LibredeskWebhook'] });
          case 'slack': await api.request('execute_slack_webhook', { path, signal, body }); return;
          default: throw new GuardError('Integração de webhook desconhecida.', 'INVALID_ARGUMENT');
        }
      }, signal);
    },
    fetch: async webhookID => toWebhookInfo(await Webhook.fetch(client, validateWebhookID(webhookID))),
    create: async (channelID, name, reason) => {
      if (!name.trim()) throw new YuzuhaError('WEBHOOK_NAME', 'Informe o nome do webhook.');
      const channel = await webhookChannel(client, channelID, 'Webhook só pode ser criado em canal de servidor.');
      if (!reason) return toWebhookInfo(await channel.createWebhook({ name }));
      const data = await client.rest.post(Routes.channelWebhooks(channel.id), {
        body: { name },
        auth: true,
        ...reasonHeaders(reason),
      });
      return toWebhookInfo(new Webhook(client, data as never));
    },
    async listGuild(guildID) {
      return (await (await client.guilds.resolve(guildID)).fetchWebhooks()).map(toWebhookInfo);
    },
    list: async channelID => {
      const channel = await webhookChannel(client, channelID, 'Webhooks só existem em canais de servidor.');
      return (await channel.fetchWebhooks()).map(toWebhookInfo);
    },
    send: async (webhookID, token, rawInput) => {
      const id = validateWebhookID(webhookID);
      const tok = validateWebhookToken(token);
      const input = normalizeWebhookSendInput(rawInput);
      const embeds = input.embeds?.map(embedBuilder);
      const builders = input.files ? buildAttachmentBuilders(input.files) : undefined;

      if (input.threadID === undefined) {
        const message = await webhookFromToken(client, id, tok).send({
          ...(input.content === undefined ? {} : { content: input.content }),
          ...(input.username === undefined ? {} : { username: input.username }),
          ...(input.avatarURL === undefined ? {} : { avatarUrl: input.avatarURL }),
          ...(embeds === undefined ? {} : { embeds }),
          ...(builders === undefined ? {} : { files: builders, attachments: builders.map((b, idx) => b.toJSON(idx)) }),
          allowedMentions: allowedMentions(input.allowedMentions),
        }, true);
        return message?.id ?? null;
      }

      const body: Record<string, unknown> = {
        allowed_mentions: wireAllowedMentions(input.allowedMentions),
      };
      if (input.content !== undefined) body['content'] = input.content;
      if (input.username !== undefined) body['username'] = input.username;
      if (input.avatarURL !== undefined) body['avatar_url'] = input.avatarURL;
      if (embeds !== undefined) body['embeds'] = embeds.map(item => item.toJSON());
      const uploadFiles = builders ? await resolveUploadFiles(builders) : undefined;
      if (builders !== undefined) body['attachments'] = attachmentWireMeta(builders);

      const route = `${Routes.webhookExecute(id, tok)}?wait=true&thread_id=${encodeURIComponent(input.threadID)}`;
      const data = await client.rest.post(route, {
        body,
        ...(uploadFiles?.length ? { files: uploadFiles } : {}),
        auth: false,
      });
      return data ? new Message(client, data as never).id : null;
    },
    edit: async (webhookID, token, rawInput, reason) => {
      const id = validateWebhookID(webhookID);
      if (token !== null) validateWebhookToken(token);
      const patch = normalizeWebhookEditInput(rawInput);

      if (!reason && patch.channelID === undefined) {
        const webhook = token ? webhookFromToken(client, id, token) : await Webhook.fetch(client, id);
        await webhook.edit({
          ...(patch.name === undefined ? {} : { name: patch.name }),
          ...(patch.avatar === undefined ? {} : { avatar: patch.avatar }),
        });
        return;
      }

      const body: Record<string, unknown> = {};
      if (patch.name !== undefined) body['name'] = patch.name;
      if (patch.avatar !== undefined) body['avatar'] = patch.avatar;
      if (patch.channelID !== undefined) body['channel_id'] = patch.channelID;

      if (token && patch.channelID === undefined) {
        await client.rest.patch(Routes.webhookExecute(id, token), {
          body,
          auth: false,
          ...reasonHeaders(reason),
        });
        return;
      }

      await client.rest.patch(Routes.webhook(id), {
        body,
        auth: true,
        ...reasonHeaders(reason),
      });
    },
    delete: async (webhookID, token) => {
      const id = validateWebhookID(webhookID);
      const webhook = token ? webhookFromToken(client, id, token) : await Webhook.fetch(client, id);
      await webhook.delete();
    },
    fetchMessage: async (webhookID, token, messageID, rawOptions) => {
      const id = validateWebhookID(webhookID);
      const tok = validateWebhookToken(token);
      const msgID = validateWebhookMessageID(messageID);
      const options = normalizeWebhookMessageOptions(rawOptions);
      if (options.threadID === undefined) {
        const message = await webhookFromToken(client, id, tok).fetchMessage(msgID);
        return toMessageInfo(message);
      }
      const route = `${Routes.webhookMessage(id, tok, msgID)}?thread_id=${encodeURIComponent(options.threadID)}`;
      const data = await client.rest.get(route, { auth: false });
      return toMessageInfo(new Message(client, data as never));
    },
    editMessage: async (webhookID, token, messageID, rawInput) => {
      const id = validateWebhookID(webhookID);
      const tok = validateWebhookToken(token);
      const msgID = validateWebhookMessageID(messageID);
      const input = normalizeWebhookMessageEditInput(rawInput);
      const embeds = input.embeds?.map(embedBuilder);

      if (input.files === undefined && input.threadID === undefined) {
        const webhook = webhookFromToken(client, id, tok);
        const message = await webhook.editMessage(msgID, {
          ...(input.content === undefined ? {} : { content: input.content }),
          ...(embeds === undefined ? {} : { embeds }),
          ...(input.content !== undefined || input.allowedMentions !== undefined
            ? { allowedMentions: allowedMentions(input.allowedMentions) }
            : {}),
        });
        return message.id;
      }

      const body: Record<string, unknown> = {};
      if (input.content !== undefined) body['content'] = input.content;
      if (embeds !== undefined) body['embeds'] = embeds.map(item => item.toJSON());
      if (input.content !== undefined || input.allowedMentions !== undefined) {
        body['allowed_mentions'] = wireAllowedMentions(input.allowedMentions);
      }

      let uploadFiles: { name: string; data: Uint8Array; filename: string }[] | undefined;
      if (input.files !== undefined) {
        if (input.files.length === 0) {
          body['attachments'] = [];
        } else {
          const builders = buildAttachmentBuilders(input.files);
          body['attachments'] = attachmentWireMeta(builders);
          uploadFiles = await resolveUploadFiles(builders);
        }
      }

      const base = Routes.webhookMessage(id, tok, msgID);
      const route = input.threadID === undefined ? base : `${base}?thread_id=${encodeURIComponent(input.threadID)}`;
      const data = await client.rest.patch(route, {
        body,
        ...(uploadFiles?.length ? { files: uploadFiles } : {}),
        auth: false,
      });
      return new Message(client, data as never).id;
    },
    deleteMessage: async (webhookID, token, messageID, rawOptions) => {
      const id = validateWebhookID(webhookID);
      const tok = validateWebhookToken(token);
      const msgID = validateWebhookMessageID(messageID);
      const options = normalizeWebhookMessageOptions(rawOptions);
      if (options.threadID === undefined) {
        const webhook = webhookFromToken(client, id, tok);
        await webhook.deleteMessage(msgID);
        return;
      }
      const route = `${Routes.webhookMessage(id, tok, msgID)}?thread_id=${encodeURIComponent(options.threadID)}`;
      await client.rest.delete(route, { auth: false });
    },
  };
}
