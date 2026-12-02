import { Yuzuha } from './bot.js';
import { ConfigError } from './errors.js';
import { normalizeYuzuhaConfig } from './framework/config.js';
import type { YuzuhaConfig } from './framework/config.js';
import type { YuzuhaOptions } from './framework/options.js';

interface BootstrapState {
  readonly commands?: string;
  commandsLoaded: boolean;
}

const bootstrapStates = new WeakMap<Yuzuha, BootstrapState>();

class BootstrappedYuzuha extends Yuzuha {
  constructor(
    options: YuzuhaOptions = {},
    private readonly state: BootstrapState,
    private readonly commands?: string,
  ) {
    super(options);
  }

  protected override async prepareLogin(): Promise<void> {
    if (this.commands !== undefined && !this.state.commandsLoaded) {
      await this.load(this.commands, false);
      this.state.commandsLoaded = true;
    }
  }
}

export function bootstrapState(bot: Yuzuha): BootstrapState | undefined {
  return bootstrapStates.get(bot);
}

export function markBootstrapCommandsLoaded(bot: Yuzuha): void {
  const state = bootstrapStates.get(bot);
  if (state) state.commandsLoaded = true;
}

export async function bootstrap(config: YuzuhaConfig = {}): Promise<Yuzuha> {
  let normalized: YuzuhaConfig;
  try {
    normalized = normalizeYuzuhaConfig(config);
  } catch (error) {
    await config.store?.close?.();
    throw error;
  }
  if ((normalized.commands !== undefined && typeof normalized.commands !== 'string') || (normalized.setup !== undefined && typeof normalized.setup !== 'function')) {
    await normalized.store?.close?.();
    throw new ConfigError('CONFIG_INVALID', 'commands deve ser texto e setup deve ser uma função.');
  }
  const state: BootstrapState = {
    ...(normalized.commands !== undefined ? { commands: normalized.commands } : {}),
    commandsLoaded: false,
  };
  let bot: Yuzuha;
  try {
    bot = new BootstrappedYuzuha(normalized, state, normalized.commands);
  } catch (error) {
    await normalized.store?.close?.();
    throw error;
  }
  bootstrapStates.set(bot, state);
  try {
    await normalized.setup?.(bot);
    return bot;
  } catch (error) {
    await bot.destroy();
    await normalized.store?.close?.();
    throw error;
  }
}
