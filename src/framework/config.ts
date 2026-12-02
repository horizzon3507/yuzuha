import { ConfigError } from '../errors.js';
import type { Yuzuha } from './bot.js';
import type {
  CacheSweeperOptions,
  ClientOptions,
  DiscoveryOrigin,
  MemberCacheSweeperOptions,
  MessageCacheSweeperOptions,
  UserCacheSweeperOptions,
  YuzuhaOptions,
  YuzuhaBehaviorOptions,
  YuzuhaNestedOptions,
  YuzuhaRuntimeOptions,
} from './options.js';

export type {
  ClientOptions,
  CacheSweeperOptions,
  MessageCacheSweeperOptions,
  MemberCacheSweeperOptions,
  UserCacheSweeperOptions,
  DiscoveryOrigin,
  YuzuhaRuntimeOptions,
  YuzuhaNestedOptions,
  YuzuhaBehaviorOptions,
};

export interface YuzuhaConfig extends YuzuhaOptions {
  commands?: string;
  setup?: (bot: Yuzuha) => void | Promise<void>;
}

export function normalizeYuzuhaConfig<T extends YuzuhaOptions>(options: T): T {
  const nested = (options as YuzuhaOptions).config;
  if (nested === undefined) return options;
  if (!nested || typeof nested !== 'object' || Array.isArray(nested)) {
    throw new ConfigError('OPTIONS', 'config deve ser um objeto.');
  }
  for (const key of ['client', 'clientOptions', 'discovery'] as const) {
    if (Object.hasOwn(nested, key)) {
      throw new ConfigError('OPTIONS', `config.${key} não é permitido; use o nível raiz.`);
    }
  }
  const { config: _config, ...root } = options as YuzuhaOptions;
  const merged = { ...nested } as Record<string, unknown>;
  for (const [key, value] of Object.entries(root)) {
    if (value !== undefined) merged[key] = value;
  }
  delete merged.config;
  return merged as T;
}

export const defineConfig = <T extends YuzuhaConfig>(config: T): T => config;
