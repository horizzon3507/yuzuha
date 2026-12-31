import type { AllowedMentionsPolicy, Embed } from '../../domain/messages.js';
import type { WebhookEditInput, WebhookMessageOptions } from '../../domain/webhooks.js';
import type { AttachmentSpec, BinaryAttachmentSpec } from './common.js';
import type { MessageInfo } from './messages.js';

export type { WebhookEditInput, WebhookMessageOptions } from '../../domain/webhooks.js';

export interface WebhookInfo {
  avatar?: string | null;
  avatarURL?: string | null;
  createdTimestamp?: number;
  createdAt?: string;
  type?: number;
  user?: import('./users.js').UserInfo;
  id: string;
  name: string;
  channelID: string;
  guildID: string;
  token: string | null;
}

export interface WebhookSendInput {
  content?: string;
  username?: string;
  avatarURL?: string;
  embeds?: Embed[];
  files?: (AttachmentSpec | BinaryAttachmentSpec)[];
  allowedMentions?: AllowedMentionsPolicy;
  threadID?: string;
}

export interface WebhookMessageEditInput {
  content?: string | null;
  embeds?: Embed[];
  files?: (AttachmentSpec | BinaryAttachmentSpec)[];
  allowedMentions?: AllowedMentionsPolicy;
  threadID?: string;
}

export interface WebhookCallback {
  service: 'github' | 'slack' | 'instatus' | 'libredesk';
  body: Record<string, unknown>;
  event?: string;
  delivery?: string;
}

export interface WebhooksResources {
  profile?(id: string, signal?: AbortSignal, token?: string): Promise<WebhookInfo>;
  callback?(id: string, input: WebhookCallback, signal?: AbortSignal, token?: string): Promise<void>;
  fetch(webhookID: string): Promise<WebhookInfo>;
  create(channelID: string, name: string, reason?: string): Promise<WebhookInfo>;
  listGuild?(guildID: string): Promise<WebhookInfo[]>;
  list(channelID: string): Promise<WebhookInfo[]>;
  send(webhookID: string, token: string, input: WebhookSendInput): Promise<string | null>;
  edit(webhookID: string, token: string | null, input: string | WebhookEditInput, reason?: string): Promise<void>;
  delete(webhookID: string, token: string | null): Promise<void>;
  fetchMessage(webhookID: string, token: string, messageID: string, options?: WebhookMessageOptions): Promise<MessageInfo>;
  editMessage(webhookID: string, token: string, messageID: string, input: WebhookMessageEditInput): Promise<string>;
  deleteMessage(webhookID: string, token: string, messageID: string, options?: WebhookMessageOptions): Promise<void>;
}
