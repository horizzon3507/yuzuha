export interface StageInfo {
  id: string;
  guildID: string;
  channelID: string;
  topic: string;
  privacyLevel: number;
  discoverableDisabled: boolean;
  guildScheduledEventID: string | null;
  createdTimestamp: number;
  createdAt: string;
}

export interface StagesResources {
  get(channelID: string): Promise<StageInfo>;
  list(guildID: string): Promise<StageInfo[]>;
  create(channelID: string, topic: string, notify?: boolean): Promise<StageInfo>;
  edit(channelID: string, topic: string): Promise<StageInfo>;
  end(channelID: string, disconnectAll?: boolean): Promise<void>;
  suppress(channelID: string, suppressed: boolean, userID?: string): Promise<void>;
  requestToSpeak(channelID: string, raised: boolean): Promise<void>;
}

export interface PollInput {
  question: string;
  answers: string[];
  hours?: number;
  multiple?: boolean;
  anonymous?: boolean;
  visibility?: 0 | 1 | 2;
}

export interface PollInfo {
  question: string;
  answers: { id: number; text: string; emojiID: string | null; emojiName: string | null }[];
  expiry: string;
  multiple: boolean;
  anonymous: boolean;
  visibility: 0 | 1 | 2;
  results: { final: boolean; total: number; counts: { id: number; count: number }[] } | null;
}

export interface PollsResources {
  get(channelID: string, messageID: string, signal?: AbortSignal): Promise<PollInfo | null>;
  create(channelID: string, input: PollInput, signal?: AbortSignal): Promise<string>;
  voters(channelID: string, messageID: string, answer: number, limit?: number, after?: string, signal?: AbortSignal): Promise<string[]>;
  end(channelID: string, messageID: string, signal?: AbortSignal): Promise<void>;
}

export interface SoundInfo {
  id: string;
  name: string;
  volume: number;
  guildID: string | null;
  emojiID: string | null;
  emojiName: string | null;
  available: boolean;
}

export interface SoundInput {
  name: string;
  volume?: number;
  emojiID?: string | null;
  emojiName?: string | null;
}

export interface SoundboardResources {
  entrance?(channelID: string, signal?: AbortSignal): Promise<void>;
  source?(guildID: string, id: string, signal?: AbortSignal): Promise<{ id: string; name: string; icon: string | null; features: string[] }>;
  list(guildID?: string): Promise<SoundInfo[]>;
  get(guildID: string, id: string): Promise<SoundInfo>;
  create(guildID: string, sound: string, input: SoundInput): Promise<SoundInfo>;
  edit(guildID: string, id: string, input: Partial<SoundInput>): Promise<SoundInfo>;
  delete(guildID: string, id: string): Promise<void>;
  send(channelID: string, id: string, sourceGuildID?: string): Promise<void>;
}
