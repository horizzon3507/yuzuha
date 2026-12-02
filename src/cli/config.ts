import { readFile, stat } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseEnv } from 'node:util';
import { importModule } from '../framework/module-loader.js';
import { Yuzuha } from '../bot.js';
import { functions } from '../functions.js';
import { bootstrapState, markBootstrapCommandsLoaded } from '../bootstrap.js';
import { normalizeYuzuhaConfig } from '../framework/config.js';
import type { YuzuhaConfig } from '../config.js';
import { ConfigError } from '../errors.js';

export async function exists(path: string): Promise<boolean> {
  try { await stat(path); return true; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
}

export async function findConfig(input?: string): Promise<string> {
  if (input) return resolve(input);
  for (const file of ['yuzuha.config.ts', 'yuzuha.config.js', 'yuzuha.config.mjs', 'src/index.ts', 'src/index.js', 'src/index.mjs']) {
    if (await exists(file)) return resolve(file);
  }
  throw new ConfigError('CONFIG_MISSING', 'Config não encontrada. Execute yuzuha init meu-bot, crie yuzuha.config ou src/index, ou informe o caminho.');
}

export function configBaseDirectory(path: string): string {
  const directory = dirname(path);
  return basename(directory) === 'src' && /^index\.(ts|js|mjs)$/.test(basename(path)) ? dirname(directory) : directory;
}

export async function loadEnvironment(directory: string): Promise<void> {
  const path = join(directory, '.env');
  if (!(await exists(path))) return;
  for (const [key, value] of Object.entries(parseEnv(await readFile(path, 'utf8')))) process.env[key] ??= value;
}

export async function configuredBot(path: string, environment: boolean, loadCommands = true): Promise<{ bot: Yuzuha; commandsPath: string }> {
  const configBase = configBaseDirectory(path);
  if (environment) await loadEnvironment(configBase);
  const module = await importModule(pathToFileURL(path).href);
  const exported = await module.default;
  if (exported instanceof Yuzuha) {
    const state = bootstrapState(exported);
    const commandsPath = resolve(configBase, state?.commands ?? 'commands');
    try {
      if (!exported.engine) exported.useEngine(functions());
      if (loadCommands && state?.commandsLoaded !== true) {
        await exported.load(commandsPath, false);
        markBootstrapCommandsLoaded(exported);
      }
      return { bot: exported, commandsPath };
    } catch (error) {
      await exported.destroy();
      await exported.options.store?.close?.();
      throw error;
    }
  }
  if (!exported || typeof exported !== 'object' || Array.isArray(exported)) throw new ConfigError('CONFIG_INVALID', 'Config deve exportar um objeto de configuração ou uma instância Yuzuha criada por bootstrap.');
  let config: YuzuhaConfig;
  try {
    config = normalizeYuzuhaConfig(exported as YuzuhaConfig);
  } catch (error) {
    await (exported as YuzuhaConfig).store?.close?.();
    throw error;
  }
  if ((config.commands !== undefined && typeof config.commands !== 'string') || (config.setup !== undefined && typeof config.setup !== 'function')) {
    await config.store?.close?.();
    throw new ConfigError('CONFIG_INVALID', 'commands deve ser texto e setup deve ser uma função.');
  }
  let bot: Yuzuha;
  try {
    bot = new Yuzuha({ ...config, engine: config.engine ?? functions() });
  } catch (error) {
    await config.store?.close?.();
    throw error;
  }
  try {
    await config.setup?.(bot);
    const commandsPath = resolve(configBase, config.commands ?? 'commands');
    if (loadCommands) await bot.load(commandsPath, false);
    return { bot, commandsPath };
  } catch (error) {
    await bot.destroy();
    await config.store?.close?.();
    throw error;
  }
}
