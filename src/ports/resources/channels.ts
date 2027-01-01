import type { ThreadDefaultsInput } from './threads.js';
export interface ChannelInfo {
  stageLive?: boolean;
  stageCounts?: { listenerCount: number; speakerCount: number; requestCount: number; videoEnabled: boolean | null } | null;
  createdTimestamp?: number;
  partial?: boolean;
  createdAt?: string;
  icon?: string | null;
  lastPinTimestamp?: string | null;
  lastMessageId?: string | null;
  nsfwOverride?: boolean | null;
  bitrate?: number | null;
  userLimit?: number | null;
  voiceConnectionLimit?: number | null;
  rtcRegion?: string | null;
  rtcP2p?: boolean | null;
  defaultAutoArchiveDuration?: number | null;
  defaultThreadRateLimitPerUser?: number | null;
  defaultForumLayout?: number | null;
  nicks?: Record<string, string>;
  permissionOverwrites?: { id: string; type: number; allow: string; deny: string }[];
  id: string;
  name: string;
  type: number;
  guildID: string | null;
  parentID: string | null;
  position: number;
  topic: string | null;
  slowmode: number;
  nsfw: boolean;
  url?: string | null;
  recipientIDs?: string[];
  ownerID?: string | null;
  contentWarningLevel?: number | null;
  contentWarningText?: string | null;
}

export interface ChannelCreateInput {
  url?: string;
  contentWarningLevel?: number | null;
  contentWarningText?: string | null;
  name: string;
  type?: number;
  parentID?: string;
  topic?: string;
  slowmode?: number;
  nsfw?: boolean;
  reason?: string;
}

export interface ChannelEditInput {
  url?: string | null;
  contentWarningLevel?: number | null;
  contentWarningText?: string | null;
  name?: string;
  parentID?: string | null;
  topic?: string;
  slowmode?: number;
  nsfw?: boolean;
  reason?: string;
}

export interface ChannelOverwriteInput {
  allow?: string[];
  deny?: string[];
  neutral?: string[];
  type?: 'role' | 'member';
  reason?: string;
}

export interface ChannelLockResult {
  channelID: string;
  targetID: string;
  permission: string;
  locked: boolean;
}

export interface ForumTagInput {
  name: string;
  moderated?: boolean;
  emojiID?: string | null;
  emojiName?: string | null;
}
export type ForumTagChange =
  | { action: 'create'; tag: ForumTagInput }
  | { action: 'edit'; id: string; tag: ForumTagInput }
  | { action: 'delete'; id: string };
export interface ForumTagInfo extends Required<ForumTagInput> { id: string }

export interface ChannelsResources {
  sharedPrivateIDs?(userID: string, signal?: AbortSignal): Promise<string[]>;
  pinPrivate?(id: string, pinned: boolean, signal?: AbortSignal): Promise<void>;
  changeForumTag?(channelID: string, change: ForumTagChange, signal?: AbortSignal): Promise<ForumTagInfo[]>;
  get(channelID: string): Promise<ChannelInfo>;
  addRecipient(channelID: string, userID: string): Promise<void>;
  removeRecipient(channelID: string, userID: string, options?: { silent?: boolean }): Promise<void>;
  list(guildID: string, limit?: number): Promise<ChannelInfo[]>;
  create(guildID: string, input: ChannelCreateInput): Promise<ChannelInfo>;
  edit(channelID: string, input: ChannelEditInput): Promise<ChannelInfo>;
  delete(channelID: string, reason?: string): Promise<void>;
  setSlowmode(channelID: string, seconds: number, reason?: string): Promise<void>;
  slowmode(channelID: string): Promise<number>;
  sendTyping(channelID: string): Promise<void>;
  rtcRegions(channelID: string): Promise<RtcRegionInfo[]>;
  overwrite(channelID: string, targetID: string, input: ChannelOverwriteInput, options?: { merge?: boolean }): Promise<void>;
  lock(channelID: string, options?: { permission?: string; targetID?: string; reason?: string }): Promise<ChannelLockResult>;
  unlock(channelID: string, options?: { permission?: string; targetID?: string; reason?: string }): Promise<ChannelLockResult>;
  permissionsFor(guildID: string, channelID: string, userID: string): Promise<string>;
  editThreadDefaults(channelID: string, input: ThreadDefaultsInput): Promise<void>;
  setDefaultForumLayout(channelID: string, layout: 'default' | 'list' | 'grid' | null, reason?: string): Promise<void>;
  move(channelID: string, position: number): Promise<void>;
  setCategory(channelID: string, parentID: string | null, reason?: string): Promise<ChannelInfo>;
  setChannelPositions(guildID: string, updates: { id: string; position: number }[]): Promise<void>;
  deleteOverwrite(channelID: string, targetID: string, reason?: string): Promise<void>;
  follow?(channelID: string, webhookChannelID: string): Promise<unknown>;
  followerStats?(channelID: string): Promise<unknown>;
}

export interface RtcRegionInfo { id: string; name: string; emoji: string }
