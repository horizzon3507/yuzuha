import test from 'node:test';
import { EventEmitter } from 'node:events';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bootstrap, defineConfig, MemoryStore, Yuzuha } from '../src/index.js';
import { configuredBot, findConfig } from '../src/cli/config.js';
import { MockTransport } from '../src/testing.js';
import { runShardedSupervisor } from '../src/cli/sharding.js';

const library = pathToFileURL(fileURLToPath(new URL('../src/index.ts', import.meta.url))).href;

test('Yuzuha aceita config aninhada e preserva precedência explícita do nível raiz', async () => {
  const bot = new Yuzuha({
    store: new MemoryStore(),
    prefix: '!',
    config: {
      name: 'nested',
      prefix: '?',
      owners: ['123'],
      mentionPrefix: true,
    },
  });
  try {
    assert.equal(bot.options.name, 'nested');
    assert.equal(bot.options.prefix, '!');
    assert.deepEqual(bot.options.owners, ['123']);
    assert.equal(bot.options.mentionPrefix, true);
    assert.equal(bot.options.config, undefined);
    const fallback = new Yuzuha({ store: new MemoryStore(), prefix: undefined, config: { prefix: '?' } });
    assert.equal(fallback.options.prefix, '?');
    await fallback.destroy();
  } finally {
    await bot.destroy();
  }

  assert.throws(
    () => new Yuzuha({ config: null as never }),
    error => error instanceof Error && 'code' in error && error.code === 'OPTIONS',
  );
  assert.throws(
    () => new Yuzuha({ config: { clientOptions: {} } as never }),
    /config\.clientOptions não é permitido/,
  );
});

test('defineConfig aceita commands/setup dentro de config sem perder inferência', async () => {
  const config = defineConfig({
    clientOptions: { defaultReplyPing: false },
    config: {
      name: 'organizado',
      prefix: '!',
      owners: ['123'],
      commands: './commands',
      setup() {},
    },
  });
  assert.equal(config.config?.name, 'organizado');
  assert.equal(config.config?.commands, './commands');
  await assert.rejects(
    bootstrap({ config: { commands: 1 as never } }),
    error => error instanceof Error && 'code' in error && error.code === 'CONFIG_INVALID',
  );
});

test('bootstrap executa setup, atrasa carga de comandos e configuredBot reutiliza a instância', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'yuzuha-bootstrap-config-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, 'src'), { recursive: true });
  await mkdir(join(directory, 'commands'), { recursive: true });
  await writeFile(join(directory, 'commands/ping.mjs'), `
import { defineCommand } from ${JSON.stringify(library)};
export default defineCommand({ name: 'ping', run() {} });
`);
  await writeFile(join(directory, 'src/index.mjs'), `
import { bootstrap, MemoryStore } from ${JSON.stringify(library)};
export default bootstrap({
  sharding: true,
  config: {
    name: 'bootstrapped',
    prefix: '!',
    owners: ['123'],
    commands: './commands',
    store: new MemoryStore(),
    setup(bot) { bot.customBootstrapSetup = true; },
  },
});
`);

  const previous = process.cwd();
  try {
    process.chdir(directory);
    assert.equal(await findConfig(), join(await realpath(directory), 'src/index.mjs'));
  } finally {
    process.chdir(previous);
  }

  const loaded = await configuredBot(join(directory, 'src/index.mjs'), false);
  try {
    assert.equal(loaded.bot.options.name, 'bootstrapped');
    assert.equal(loaded.bot.options.sharding, true);
    assert.deepEqual(loaded.bot.options.owners, ['123']);
    assert.equal((loaded.bot as unknown as { customBootstrapSetup?: boolean }).customBootstrapSetup, true);
    assert.equal(loaded.bot.listCommands().length, 1);
    assert.equal(loaded.commandsPath, join(directory, 'commands'));
  } finally {
    await loaded.bot.destroy();
    await loaded.bot.options.store?.close?.();
  }
});


test('bootstrap atrasa comandos para o primeiro login explícito e valida token antes', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'yuzuha-bootstrap-login-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await writeFile(join(directory, 'ping.mjs'), `
import { defineCommand } from ${JSON.stringify(library)};
export default defineCommand({ name: 'ping', run() {} });
`);

  const store = new MemoryStore();
  const bot = await bootstrap({
    transport: new MockTransport(),
    store,
    scheduler: false,
    commands: directory,
  });
  try {
    assert.equal(bot.listCommands().length, 0);
    await assert.rejects(bot.login(''), error => error instanceof Error && 'code' in error && error.code === 'TOKEN_MISSING');
    assert.equal(bot.listCommands().length, 0);
    Reflect.set(bot.client, 'login', async () => bot.client);
    await bot.login('token');
    assert.equal(bot.listCommands().length, 1);
    assert.equal(bot.listCommands()[0]?.name, 'ping');
  } finally {
    await bot.destroy();
  }
});

test('configuredBot aceita objeto legacy e normaliza config aninhada', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'yuzuha-nested-config-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, 'commands'), { recursive: true });
  await writeFile(join(directory, 'commands/ping.mjs'), `
import { defineCommand } from ${JSON.stringify(library)};
export default defineCommand({ name: 'ping', run() {} });
`);
  const configPath = join(directory, 'yuzuha.config.mjs');
  await writeFile(configPath, `
import { MemoryStore } from ${JSON.stringify(library)};
export default {
  store: new MemoryStore(),
  config: {
    name: 'nested-cli',
    prefix: '?',
    commands: './commands',
    setup(bot) { bot.nestedSetup = true; },
  },
};
`);
  const loaded = await configuredBot(configPath, false);
  try {
    assert.equal(loaded.bot.options.name, 'nested-cli');
    assert.equal(loaded.bot.options.prefix, '?');
    assert.equal((loaded.bot as unknown as { nestedSetup?: boolean }).nestedSetup, true);
    assert.equal(loaded.bot.listCommands().length, 1);
  } finally {
    await loaded.bot.destroy();
    await loaded.bot.options.store?.close?.();
  }
});

test('supervisor de sharding descobre src/index e passa esse entrypoint aos processos filhos', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'yuzuha-bootstrap-shards-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, 'src'), { recursive: true });
  const entry = join(directory, 'src/index.mjs');
  await writeFile(entry, 'export default {};');
  await writeFile(join(directory, '.env'), 'FLUXER_BOT_TOKEN=dotenv-token\n');

  let shardArgs: readonly string[] = [];
  let managerToken = '';
  const target = new EventEmitter();
  const previous = process.cwd();
  process.chdir(directory);
  try {
    await runShardedSupervisor({
    input: undefined,
    shards: 2,
    env: {},
    target: target as never,
    waitForShutdown: false,
    createManager: (_file, options) => {
      shardArgs = options.shardArgs;
      managerToken = options.token;
      return {
        shardCount: 2,
        shards: new Map(),
        async spawn() { return new Map(); },
        async destroy() {},
        on() {},
        off() {},
      };
    },
  });
  } finally {
    process.chdir(previous);
  }

  assert.deepEqual(shardArgs, ['run', join(await realpath(directory), 'src/index.mjs')]);
  assert.equal(managerToken, 'dotenv-token');
});
