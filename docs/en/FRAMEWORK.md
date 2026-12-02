# JS/TS framework

## Configuration and CLI

```ts
import { bootstrap } from 'yuzuha';

export default bootstrap({
  clientOptions: { defaultReplyPing: false },
  config: {
    name: 'meu-bot',
    prefix: ['!', 'y!'],
    commands: './commands',
  },
});
```

Use the root level for the client and infrastructure (`clientOptions`, `client`,
`discovery`, `transport`, `store`) and `config` for bot behavior (`owners`,
`prefix`, `commands`, caches, concurrency and hooks). Fields repeated at the root
level take precedence over `config`. The legacy format with `defineConfig()` and
flat fields is still accepted.

`bootstrap()` creates the `Yuzuha`, runs `setup(bot)` and prepares loading of
the `commands` directory. It does not install function mode by default; for
scripts, pass `engine: functions()` in `config`. The CLI reuses the exported
instance; without the CLI, call `await bot.login()` explicitly. `name` sets the
default data directory; use a different name for each bot. The loader accepts JS
ESM (`.js`, `.mjs`), CommonJS (`.cjs`) and TS (`.ts`, `.mts`), and ignores
`.d.ts` files. It walks subfolders, but not symbolic links or hidden folders.
The default export can be a command or an array of commands. TS support is built
into Yuzuha: `bot.load` does not require a transpiler installed or registered in
your project.

`yuzuha run` loads the `.env` next to the config — or at the project root when
the entry is `src/index` — without overwriting variables already set in the
environment. `check` does not load `.env` or log in: it imports the modules as
trusted code and runs the config's `setup` to register plugins. It is not a
sandbox.

`yuzuha dev` reloads the command files and validates the full set before
replacing the previous one; on error, the previous commands stay active.
Changes to the configuration, plugins or imported dependencies require
restarting the process. Reloading invalidates the commands' ESM entry modules;
transitive modules follow Node's cache. With CommonJS, restart to make sure the
cache is updated. Commands registered in `setup` or manually are preserved:
`dev` mode uses `bot.reload(directory)` and swaps only the commands from that
source. TS imports share the same transform registry, which preserves the
identity of error classes imported by commands and plugins.

## Using it as a library

```ts
import { Yuzuha } from 'yuzuha';
import { Events } from 'yuzuha/sdk';

const bot = new Yuzuha({
  name: 'meu-bot',
  prefix: '!',
  onError(error, ctx) {
    console.error('Falha no comando', ctx?.command.name, error);
  },
});

bot.once(Events.Ready, () => console.log('Pronto'));
await bot.load('./commands');
await bot.login();
```

`bot.setPresence(input)` and `users.setPresence(input)` accept a full
`PresenceInput` (`status`, `activities[]`, `activity`, `customStatus` as text or
`{ text, emoji? }`, and `afk`), and `users.setPresence(status, activity?)`
remains backward compatible. To rotate presences periodically with
`this.timers`, use `bot.rotatePresence({ entries, intervalMs, random? })`
(`intervalMs >= 5_000`): it accepts `PresenceInput` objects or callbacks
`(bot) => PresenceInput | Promise<PresenceInput>`, returns an idempotent
disposer and stops automatically on `bot.destroy()`.

Use the `onError` callback for trusted diagnostics. Do not log tokens, messages
or personal data in production; Yuzuha's default logger records only the error
code. `onCommand(ctx, outcome)` receives `success`, `guarded` or `error`.
`handle` also returns `ignored` for messages that do not run commands.

### Error replies (`errorReply`)

Configure `errorReply(error, ctx?)` (return type `ErrorReplyResult`) to
customize the reply sent to the user when a command is refused by a guard or
fails during execution:

```ts
import { GuardError, Yuzuha, embed } from 'yuzuha';

const bot = new Yuzuha({
  prefix: '!',
  errorReply(error, ctx) {
    if (error instanceof GuardError) return `Aviso em ${ctx?.command.name ?? 'entrada'}: ${error.message}`;
    return { embeds: [embed({ title: 'Falha inesperada', description: 'Tente novamente em instantes.' })] };
  },
});
```

- A `string` or `Payload` replaces the default reply via `ctx.reply` (or via the transport when `ctx` does not exist yet, as with an unclosed-quote error).
- `null` silences the reply to the user, without affecting `onError` for real failures.
- `undefined` keeps the default reply (`GuardError.message`, `PartialModerationError.message` or a generic message).
- If `errorReply` throws, the framework reports the failure to `onError` and sends the default reply.

### Command lifecycle hooks (`hooks`)

`YuzuhaOptions.hooks` (`YuzuhaHooks`) provides dedicated hook points for
cooldowns, guard refusals and unknown commands:

```ts
import { Yuzuha } from 'yuzuha';

const bot = new Yuzuha({
  prefix: '!',
  hooks: {
    onCooldown(remainingMs, ctx) {
      return `Aguarde ${Math.ceil(remainingMs / 1000)}s para usar ${ctx.command.name}.`;
    },
    onDenied(error, ctx) {
      if (error.reason === 'CHECK_FAILED') return `Check recusado em ${ctx.command.name}: ${error.message}`;
      return undefined; // segue para errorReply -> resposta padrão
    },
    onUnknownCommand(info) {
      return `Comando ${info.prefix}${info.name} não encontrado.`;
    },
  },
});
```

- `onCooldown(remainingMs, ctx, error)`: called when a `GuardError` has
  `reason === 'COOLDOWN'` (`error.remainingMs` is filled in by both the
  declarative cooldown and `ctx.cooldown`).
- `onDenied(error, ctx)`: called for the other `GuardError` reasons when the
  context already exists (`CHECK_FAILED`, `OWNER_ONLY`, `DEV_ONLY`,
  `PERMISSION_MISSING_AUTHOR`, `NOT_IN_GUILD`, etc.). Failures before `ctx`
  exists (e.g. unclosed quotes) go straight to `errorReply`.
- **Precedence**: a `string` or `Payload` from the hook replaces the reply;
  `null` silences it; a missing hook or an `undefined`/`void` return falls
  through to `errorReply` and then to the default message. If the hook throws,
  the failure is sent to `onError` and the reply falls back to the framework
  default.
- `onUnknownCommand(info)`: receives `UnknownCommandContext` (`{ name, input,
  prefix, message, locale, t }`) when the prefix (static or async) matches, the
  root command does not exist and the message is not a duplicate. Returning a
  `string` or `Payload` replies to the message; `handle` still returns
  `'ignored'` without triggering `onCommand`. Async execution is tracked until
  `destroy()`.

### Customizable messages and locales (`messages` and `locale`)

Every user-facing message is part of `MessageCatalog`, which defaults to
`DEFAULT_LOCALE` (`'pt-BR'`) and `DEFAULT_MESSAGES`. Override only the keys you
need in the default locale, or register several locales:

```ts
import { Yuzuha } from 'yuzuha';

const bot = new Yuzuha({
  prefix: '!',
  messages: {
    defaultLocale: 'pt-BR',
    locales: {
      'pt-BR': {
        notInGuild: () => 'Disponível apenas em servidores.',
      },
      en: {
        notInGuild: () => 'This command only works in servers.',
        argRequired: name => `Missing argument: ${name}.`,
        cooldown: remaining => `Please wait ${remaining} before trying again.`,
      },
    },
  },
  async locale(ctx) {
    if ('data' in ctx && ctx.guildID) {
      const configured = await ctx.data.guild.get('locale');
      if (typeof configured === 'string' && configured) return configured;
    }
    return 'pt-BR';
  },
});
```

- `messages` accepts a partial catalog directly (`Partial<MessageCatalog>` or
  templates with `{param}`, e.g. `argRequired: 'Missing {name}.'`) for the
  default locale, or `{ defaultLocale?, locales? }` for multiple locales.
- `locale` accepts a fixed identifier (e.g. `'en-US'`) or a sync or async
  function `(ctx: CommandContext | UnknownCommandContext) => string | Promise<string>`,
  resolved before tokenization and `ctx.prepare()`.
- Keys missing from the active locale cascade to the language's base prefix
  (e.g. `'en-GB'` → `'en'`), then to `defaultLocale` and finally to
  `DEFAULT_MESSAGES` (`'pt-BR'`).
- In commands, context events and `onUnknownCommand`, `ctx.locale` reports the
  resolved locale and `ctx.t(key, ...args)` formats any catalog entry. When
  `new CommandContext(...)` is instantiated directly in tests without an
  external resolver, it uses `'pt-BR'` and `DEFAULT_MESSAGES` synchronously.
- Invalid `messages` or `locale` options throw `ConfigError` with code
  `MESSAGES_OPTIONS`.

`bot.load(dir)` replaces all commands after validating the whole directory.
`bot.load(dir, false)` adds commands and rejects collisions. `bot.reload(dir)`
updates only the given folder and preserves manual commands and commands from
other folders. `bot.command(...)` registers a command. `listCommands()` and
`help()` expose the list and the help text; see the details in [API.md](API.md).
The [native JS/TS guide](NATIVE.md) covers `arg.*` schemas, handlers with
inferred types, events, checks and per-command middleware.

### Owners, development servers and input filtering (`owners`, `devGuilds`, `gate`)

```ts
import { Yuzuha, defineCommand } from 'yuzuha';

const bloqueados = new Set<string>(['usuario-banido']);
let manutencao = false;

const bot = new Yuzuha({
  prefix: '!',
  owners: ['123456789012345678'],
  devGuilds: ['987654321098765432'],
  gate(message) {
    if (manutencao && !bot.isOwner(message.authorID)) return false;
    return !bloqueados.has(message.authorID);
  },
});

bot.command(defineCommand({
  name: 'diagnostico',
  ownerOnly: true,
  devOnly: true,
  async run(ctx) {
    await ctx.reply(`Dono verificado: ${ctx.isOwner()}`);
  },
}));
```

- `owners?: readonly string[]`: a list of non-empty IDs without leading or
  trailing whitespace (validated with `ConfigError` `OPTIONS`). Exposed through
  `bot.isOwner(userID)` and `ctx.isOwner()` (in commands and context events).
- `Command.ownerOnly?: boolean`: inherited from parent groups in subcommands;
  evaluated at the start of `ctx.prepare()`, before member lookups, arguments
  and cooldowns, throwing `GuardError` with `reason === 'OWNER_ONLY'`.
- `devGuilds?: readonly string[]` and `Command.devOnly?: boolean`: `devOnly` is
  also inherited by subcommands and requires `ctx.guildID` to belong to
  `devGuilds` — refusing DMs and servers outside the list (including when
  `devGuilds` is empty or omitted) with `GuardError` and `reason === 'DEV_ONLY'`.
- `gate?: MessageGate` (`(message: IncomingMessage) => boolean | Promise<boolean>`):
  runs before prefix resolution, `rateLimiter.duplicate()` and
  `hooks.onUnknownCommand` on incoming messages (`MessageCreate` and
  `bot.handle`), returning `'ignored'` at minimal cost when it returns `false`.
  Synchronous errors or rejected promises in `gate` are reported to `onError`
  with `{ source: 'hook', event: 'gate' }` and return `'ignored'`. Internal
  tasks fired by the `Scheduler` (`taskExecution = true`) skip `gate` so they do
  not fail during maintenance windows, but they remain subject to the command's
  guards (`ownerOnly`, `devOnly`, `guildOnly`, `permissions`, `checks`).

### Help formatting (`helpRenderer`), mentions (`mentionPrefix`) and bot messages (`allowBots`)

Pass `helpRenderer` (`HelpRenderer`) in the bot options to replace the default text output of `bot.help(query?, prefix?)`, `ctx.help(query?, prefix?)`, `$help` and the reply for groups invoked without a subcommand:

```ts
import { Yuzuha, commandUsage } from 'yuzuha';

const bot = new Yuzuha({
  prefix: '!',
  mentionPrefix: true,
  allowBots: false,
  helpRenderer({ command, commands, prefix, query }) {
    if (!command) {
      return commands.map(cmd => `• ${commandUsage(cmd, prefix)}`).join('\n');
    }
    return `Ajuda de ${prefix}${command.name} (consulta: ${query ?? command.name})`;
  },
});
```

- In the general listing (`bot.help(undefined, prefix)`), `context` contains `{ commands, prefix }`, with `hidden` commands and subcommands already filtered out.
- When `query` resolves to a visible command or subcommand, `context` contains `{ command, commands, prefix, query }` using isolated copies of the definitions. Queries that do not exist, have extra arguments or point to `hidden` commands still return `''`.
- `mentionPrefix: true` accepts `<@botID>` and `<@!botID>` (with or without a space after the mention, e.g. `<@999> ping` or `<@!999>ping`) both in the gateway pre-filter and in static or dynamic routing, including in `hooks.onUnknownCommand`.
- `allowBots: true` allows dispatching commands sent by other bot accounts, but **always** ignores messages whose author is `transport.botID` to prevent self-loops.
- Invalid values in `helpRenderer`, `mentionPrefix` or `allowBots` throw `ConfigError` with code `OPTIONS`.

## Native command

```ts
import { arg, defineCommand } from 'yuzuha';

bot.command(defineCommand({
  name: 'eco',
  description: 'Repete o texto.',
  args: { texto: arg.text().rest().required() },
  async run(ctx) {
    await ctx.reply(ctx.args.get('texto'));
  },
}));
```

`defineCommand` is the main path. Commands with `code` are still valid and
enable function mode automatically; see the [native guide](NATIVE.md).

In 0.1.5, `subcommands` organizes groups such as `!config prefixo ?`; each leaf
declares its own `args` and `flags`. The `arg.*` builders also infer the types
in `ctx.flags`. `bot.help('config prefixo', '!')` shows the leaf's usage and
metadata. The inheritance and parsing rules and complete examples are in
[NATIVE.md](NATIVE.md).

## Context

| Member | Use |
|---|---|
| `ctx.message` | Normalized message; `raw` holds the original SDK message |
| `ctx.authorID`, `ctx.guildID`, `ctx.input`, `ctx.tokens` | Execution data |
| `ctx.locale`, `ctx.t(key, ...args)` | Active locale and typed translator over `MessageCatalog` |
| `ctx.args` | Map of converted declarative arguments |
| `ctx.flags` | Map of converted declared flags |
| `ctx.locals` | Per-execution typed object (`YuzuhaLocals`), extensible via declaration merging |
| `ctx.vars` | Map of the execution's local variables |
| `ctx.reply(textoOuPayload)` | Reply without pings through the adapter |
| `ctx.requireGuild()` | Requires a server and returns its ID |
| `ctx.isOwner()` | Indicates whether `ctx.authorID` belongs to `YuzuhaOptions.owners` |
| `ctx.requirePermission(name, bot?, message?)` | Requires a server permission |
| `ctx.cooldown(durationOrOptions, message?)` | Execution cooldown with optional scope, multiple uses and `bypass` (`void \| Promise<void>`) |
| `ctx.moderate(action, target, reason, options)` | Moderation shared with scripts |
| `ctx.store`, `ctx.transport` | Persistence and transport operations |
| `ctx.variable`, `ctx.setVariable` | Scoped JSON variables |
| `ctx.case(id)` | Looks up a server case; returns `undefined` if missing |
| `ctx.deleteVariable(scope, name)` | Removes a persistent variable |
| `ctx.lastCase` | Last case created in this execution |
| `ctx.mod` | ban/kick/timeout/unban with a case by default |
| `ctx.data.guild/user/global` | Scoped JSON data with atomic updates |
| `ctx.client`, `ctx.nativeMessage` | Client and optional original SDK message |
| `ctx.resources` | Native resources for users, roles, channels, messages, collectors, webhooks, emojis, threads and invites |
| `ctx.scheduler`, `ctx.http` | Persistent schedules and safe HTTP client |
| `ctx.voiceStates` | In-memory voice state tracker (`VoiceStateTracker`) |
| `ctx.send/edit/delete/react` | Message operations through the transport |
| `ctx.get(key)`, `ctx.resolve(key)` | Typed lookup of services registered via `bot.provide` (`SERVICE_MISSING` or `undefined`) |
| `ctx.signal`, `ctx.assert` | Cooperative cancellation and execution refusal |

`moderate` accepts `ban`, `kick`, `timeout` and `unban`, with the options
`record`, `duration` (ms) and `deleteMessageDays`. With `record: true`, it
returns the case. The permissions the guards check are server permissions,
suited to moderation; for channel-specific permissions, use
`GuildMember.permissionsIn` through the original client.

### Typed local state (`ctx.locals` and `options.context`)

Each `CommandContext` (and `EventContext`) exposes an isolated `ctx.locals`
object typed by `YuzuhaLocals`. In TypeScript projects, extend `YuzuhaLocals`
via declaration merging and use `YuzuhaOptions.context` to fill in values
before the command is prepared:

```ts
import { Yuzuha, defineCommand } from 'yuzuha';

declare module 'yuzuha' {
  interface YuzuhaLocals {
    idioma: 'pt-BR' | 'en-US';
    requestID: string;
  }
}

const bot = new Yuzuha({
  prefix: '!',
  async context(ctx) {
    ctx.locals.requestID = ctx.executionID;
    ctx.locals.idioma = ctx.guildID ? 'pt-BR' : 'en-US';
  },
});

bot.command(defineCommand({
  name: 'status',
  async run(ctx) {
    await ctx.reply(`[${ctx.locals.idioma}] ${ctx.locals.requestID}`);
  },
}));
```

`options.context(ctx)` accepts a synchronous return or `Promise<void>` and runs
during dispatch **before** `ctx.prepare()`, custom argument types, `checks`,
`hooks` (`onDenied`, `onCooldown`), `errorReply` and `middleware` — and also
before `contextEvent` and `scriptEvent` handlers. Non-function values in
`options.context` throw `ConfigError('OPTIONS', 'context deve ser uma função.')`.

## Plugins and custom functions (function mode)

```ts
import { defineConfig } from 'yuzuha';

export default defineConfig({
  name: 'meu-bot',
  setup(bot) {
    bot.plugin({
      name: 'saudacoes',
      functions: [{
        name: 'saudar',
        category: 'personalizado',
        description: 'Monta uma saudação.',
        usage: '$saudar[nome]',
        minArgs: 1,
        maxArgs: 1,
        async execute(call) {
          return `Olá, ${await call.text(0)}!`;
        },
      }],
    });
  },
});
```

Usage: `$reply[$saudar[$username]]`. `call.arg(i)` preserves the type,
`call.text(i)` converts to text and `call.all()` evaluates the arguments in
order. Arguments are lazy and memoized, including promises. `call.ctx` exposes
the context and `call.wait(promise)` waits for I/O without consuming the
script's time budget.

Plugins can include `commands`, `events`, `scriptEvents` and `middleware`, as
well as `dependsOn`, `setup(bot)` and `teardown(bot)`. Installation validates
the batch and its dependencies before applying any effect; the plugin's own
functions are already available when its scripts compile. Plugin, function and
command names cannot collide in their respective registries. You can also call
`bot.engine.registerAll(...)` directly. Register functions before loading the
commands that use them.

### Plugin lifecycle and service injection (`createServiceKey`)

To share external clients, caches or adapters between plugins, commands and events without mutable globals, create typed keys with `createServiceKey<T>(description)` and register the instances with `bot.provide(key, value)`:

```ts
import { Yuzuha, createServiceKey, defineCommand } from 'yuzuha';
import type { AsyncYuzuhaPlugin } from 'yuzuha';

interface BancoDados {
  consultar(chave: string): Promise<string>;
  fechar(): Promise<void>;
}

const BancoKey = createServiceKey<BancoDados>('banco-principal');

const pluginBanco: AsyncYuzuhaPlugin = {
  name: 'banco',
  async setup(bot) {
    const cliente = await conectarBanco();
    bot.provide(BancoKey, cliente);
  },
  async teardown(bot) {
    await bot.get(BancoKey).fechar();
  },
};

const bot = new Yuzuha({ prefix: '!' });
await bot.plugin(pluginBanco);

bot.plugin({
  name: 'auditoria',
  dependsOn: ['banco'],
  commands: [defineCommand({
    name: 'consulta',
    async run(ctx) {
      const valor = await ctx.get(BancoKey).consultar(ctx.authorID);
      await ctx.reply(valor);
    },
  })],
});
```

- **Keys and lookup**: `createServiceKey(description)` requires a non-empty description (`SERVICE_KEY`) and creates a unique `Symbol`. `bot.provide` rejects duplicates with `SERVICE_DUPLICATE`; `bot.hasService(key)` checks presence; `bot.get(key)` and `ctx.get(key)` throw `SERVICE_MISSING` if missing; `bot.resolve(key)` and `ctx.resolve(key)` return `undefined` when not registered (also available in `EventContext`).
- **Sync and async overloads**: plugins without `setup` or with a synchronous `setup` return `this` directly (`bot.plugin(a).plugin(b)`). When `setup` returns `Promise<void>` (`AsyncYuzuhaPlugin`), `bot.plugin(plugin)` returns `Promise<this>`. If `setup` throws or rejects, every command, function, middleware, event and service provided while installing that plugin is rolled back atomically.
- **Dependencies and uninstalling (`unplugin`)**: `dependsOn` requires every listed name to be installed already (`PLUGIN_DEPENDENCY`). `await bot.unplugin(name)` throws `PLUGIN_NOT_FOUND` if missing, or `PLUGIN_DEPENDENCY` while another active plugin depends on `name`; otherwise it awaits `teardown?.(bot)` and removes that plugin's commands, middleware, event listeners, script functions (when the engine implements `unregisterAll`) and services.
- **Reverse shutdown (`LIFO`)**: on `bot.destroy()`, the `teardown` hooks of active plugins run in reverse installation order after commands/events have drained, reporting failures to `onError` without stopping the shutdown of the remaining plugins and resources.

## Middleware

```ts
bot.use(async (ctx, next) => {
  const start = performance.now();
  await next();
  console.log(ctx.command.name, Math.round(performance.now() - start));
});
```

Declarative guards and arguments are prepared before the middleware. Calling
`next` runs the next middleware or the command; omitting `next` stops the chain.
Each middleware may call `next` only once and must await its promise.
The command's checks run after preparation, followed by the global middleware
and then the command's middleware. A check that returns `false` or a string
refuses the execution.

## Self-hosted Fluxer instances

```ts
import { defineCommand, defineConfig, Yuzuha } from 'yuzuha';

export default defineConfig({
  name: 'instancia-local',
  prefix: '!',
  discovery: { api: 'https://minha-instancia.example', version: '1' },
  clientOptions: { shardCount: 'auto' },
});

// Uso programático direto (resolução no login ou antecipada):
const bot = await Yuzuha.fromDiscovery('https://minha-instancia.example', {
  name: 'instancia-local',
  prefix: '!',
});
bot.command(defineCommand({
  name: 'ping',
  async run(ctx) { await ctx.reply('Pong!'); },
}));
await bot.login(process.env.FLUXER_BOT_TOKEN);
```

`discovery` accepts an HTTP(S) URL or `{ api, version? }` in `YuzuhaOptions` and
`defineConfig` (mutually exclusive with `client` and `clientOptions.instance`;
invalid input throws `ConfigError` with code `DISCOVERY_OPTIONS`). With
`new Yuzuha({ discovery })`, discovery (`Client.fromDiscovery`) only happens in
`bot.login()`: it forwards the `AbortSignal`, rebinds events and `voiceStates`,
recreates the default `FluxerTransport`/`FluxerResources` and adopts
`endpoints.media` for the CDN when `cdn.mediaBase` has not been pinned. You can
also inject a `client` created by `Client.fromDiscovery` manually.

Use a token issued by the instance. Endpoints, REST, gateway and cache remain
the SDK's responsibility, and Yuzuha only connects when you call `login`.
`destroy(options?)` removes the listener, refuses new messages, waits for active
commands and shuts down the client. An external call waits for the entire
shutdown; a call made from inside one of the bot's own commands, middleware or
hooks only requests shutdown and returns, so the handler can finish. A pending
login receives a cancellation signal.

With `{ timeoutMs }` (an integer between `1` and `600_000`; invalid values
reject with `SHUTDOWN_OPTIONS`), shutdown caps the draining of commands, events
and the scheduler: if the deadline passes before they finish, the bot emits the
`shutdown.timeout` event (`pending`) at `warn` level and proceeds to close
music, voice, timers, the client and the store. To shut down the process in
response to system signals:

```ts
const dispose = bot.handleSignals({
  signals: ['SIGINT', 'SIGTERM'],
  timeoutMs: 10_000,
  onExit: code => { process.exitCode = code; },
});
```

`handleSignals` returns an idempotent disposer and is disconnected automatically
when `bot.destroy()` runs. The bot closes a store it created itself, but not a
store you provided. See ownership and closing in [STORAGE.md](STORAGE.md).

### Member cache

By default, `FluxerTransport.member` fetches the server, roles and member via
REST on every resolution. To reduce repeated calls across commands, enable
`memberCache: { ttlMs, max? }` in the `Yuzuha` options:

```ts
const bot = new Yuzuha({
  name: 'meu-bot',
  memberCache: { ttlMs: 30_000, max: 5_000 },
});
```

`ttlMs` accepts integers between `1` and `3_600_000`; `max` accepts integers
between `1` and `1_000_000` (default `10_000`). Expired or least recently used
(LRU) entries are removed automatically, and gateway events
(`GuildMemberUpdate`, `GuildMemberRemove`, `GuildRoleCreate`, `GuildRoleUpdate`,
`GuildRoleDelete`, `GuildDelete`, `ChannelUpdate` and `ChannelDelete`)
invalidate the affected scope. `destroy()` removes the attached listeners and
clears the cache.

### Periodic cache sweepers (`cacheSweepers`)

Configure `cacheSweepers` in `YuzuhaOptions` or `defineConfig` to periodically
clear the SDK's local caches (`messages`, `members` and `users`) using
`this.timers`:

```ts
const bot = new Yuzuha({
  name: 'meu-bot',
  cacheSweepers: {
    messages: { intervalMs: 60_000, maxAgeMs: 300_000, keep: msg => msg.pinned },
    members: { intervalMs: 300_000, keep: member => member.id === bot.transport.botID },
    users: { intervalMs: 600_000, keep: user => !user.bot },
  },
});
```

- `intervalMs`: a safe integer between `100` and `86_400_000` per bucket;
  `false` disables the bucket or all sweepers. Invalid options throw
  `ConfigError` with code `CACHE_SWEEPER_OPTIONS`.
- The timers start automatically on `bot.login()` (or manually via
  `bot.startCacheSweepers()`, which returns an idempotent disposer) and are
  cancelled and drained by `bot.stopCacheSweepers()` and `bot.destroy()`.
- Operational failures during a sweep are forwarded to `onError` with
  `source: 'scheduler'` without interrupting subsequent cycles.

### Concurrency limits

Configure `concurrency` in the `Yuzuha` options to limit simultaneous command
executions:

```ts
const bot = new Yuzuha({
  name: 'meu-bot',
  concurrency: { max: 32, perGuild: 4, maxPending: 128 },
});
```

- `max`: a safe integer `>= 1` with the global cap on running commands.
- `perGuild`: a safe integer `>= 1` per `guildID`. Direct messages (without a
  `guildID`) skip the per-server limit and obey only `max`.
- `maxPending`: a safe integer `>= 0` for the wait queue. When the queue is
  full, excess dispatches return `'ignored'` and log the `dispatch.dropped`
  event to `onLog` (`reason: 'concurrency'`, `guildID`, `channelID`).

When a slot frees up, the limiter wakes the oldest queued item whose server has
quota available, which keeps spikes in one server from blocking the others.
Invalid options throw `CONCURRENCY_OPTIONS`. On `destroy()`, waiting items are
released immediately as `'ignored'`, without emitting `dispatch.dropped`.

### Dynamic prefix cache

When `prefix` is a function that queries a database or external configuration,
enable `prefixCache: { ttlMs, max? }` in the `Yuzuha` options (off by default):

```ts
const bot = new Yuzuha({
  name: 'meu-bot',
  prefix: async message => carregarPrefixos(message.guildID),
  prefixCache: { ttlMs: 60_000, max: 5_000 },
});
```

- `ttlMs`: a safe integer between `1` and `3_600_000` (uses `now`, or `Date.now`).
- `max`: a safe integer between `1` and `100_000` (default `5_000`) with LRU eviction.
- Invalid options throw `PREFIX_CACHE_OPTIONS`.

With a warm cache entry per server (`guildID`) or DM (`channelID`), messages
that do not trigger commands return `'ignored'` synchronously, without calling
`prefix`. When you change a server's prefix, call `bot.invalidatePrefix(guildID)`;
to clear the whole cache, call `bot.invalidatePrefix()`. Resolutions in flight
before invalidation or `destroy()` do not populate the cache. Validated prefix
arrays also reuse an internal LRU cache of up to 256 entries.

### Transport retry

By default, `FluxerTransport` and the message resources retry idempotent
operations on transient failures and undelivered sends, with exponential
backoff. Configure `retry: false | TransportRetryPolicy` in the `Yuzuha`
options:

```ts
const bot = new Yuzuha({
  name: 'meu-bot',
  retry: {
    requests: 3,
    delayMs: 500,
    backoff: 2,
    maxDelayMs: 10_000,
    jitter: 0.25,
    retryOn: (error, attempt) => attempt <= 2 && isTransientError(error),
  },
});
```

- `requests` (default `1`): a non-negative integer with the maximum number of retries.
- `delayMs` (default `750`): a finite initial delay greater than zero, in ms.
- `backoff` (default `2`): a finite factor `>= 1` for the calculation
  `min(maxDelayMs, delayMs * backoff ** (attempt - 1))`.
- `maxDelayMs` (default `30_000`): a finite cap greater than zero for the delay.
- `jitter` (default `0`): a finite factor between `0` and `1`; when greater than
  zero, it samples via `random()` (default `Math.random`, validated between `0`
  and `1`) and clamps the result to `[1, maxDelayMs]` (or `maxDelayMs` if it is
  less than `1`).
- `retryOn(error, attempt)`: an optional predicate with the 1-based retry
  number; when provided, it replaces the operation's default predicate.
- `retry: false`: disables retries; invalid options throw `ConfigError` (a
  subclass of `YuzuhaError`) with code `RETRY_OPTIONS` already in the
  constructor.

When `onLog` is set, each retry emits `transport.retry` with `attempt` and
`delayMs`.

### Rate limiter and deduplication (`rateLimiter`)

By default, the bot creates one `MemoryRateLimiter` per instance using
`rateLimits` (`maxCooldowns`, `onCooldownCapacity`, `maxDedupe`,
`dedupeWindowMs`) and the `now` clock. To share cooldowns and message
deduplication across multiple processes (for example, on Redis with
`SET PX NX` or a Lua script), inject an implementation of the `RateLimiter`
port into `YuzuhaOptions.rateLimiter`:

```ts
import { Yuzuha } from 'yuzuha';
import type { RateLimiter } from 'yuzuha';

const rateLimiter: RateLimiter = {
  async cooldown(key, durationMs, maxUses = 1) {
    // Retorne 0 se concedido (até maxUses dentro da janela) ou os ms restantes (> 0) se bloqueado.
    return 0;
  },
  async duplicate(channelID, messageID) {
    // Retorne true se (channelID, messageID) já foi visto dentro da janela.
    return false;
  },
  async close() {
    // Opcional: encerramento de clientes/conexões externos.
  },
};

const bot = new Yuzuha({ prefix: '!', rateLimiter });
```

- **Multiple uses per window (`maxUses`)**: the third argument `maxUses?: number`
  (default `1`) keeps full compatibility with external two-argument
  implementations. In `MemoryRateLimiter`, `maxUses === 1` keeps the lean path;
  `maxUses > 1` allows up to `maxUses` uses in `[start, start + durationMs)` and
  returns `until - time` from the `(maxUses + 1)`-th call until the window
  expires, respecting `sweep` and the capacity policy (`evict` or `throw`).
- **Sync and async modes**: `cooldown` returns `number | Promise<number>` and
  `duplicate` returns `boolean | Promise<boolean>`. Synchronous limiters (such
  as `MemoryRateLimiter`) keep the synchronous fast path and the synchronous
  throw of `GuardError` in `ctx.cooldown(...)` (including with `CooldownOptions`
  without an async `bypass`). When `rateLimiter.cooldown` or `bypass` returns a
  `Promise`, `ctx.cooldown(...)` also returns `Promise<void>` — prefer
  `await ctx.cooldown(...)` when writing portable commands; the declarative
  `cooldown` and `$cooldown` await automatically.
- **Async deduplication**: if `duplicate` returns `Promise<boolean>`, the bot
  awaits the result inside the tracked dispatch (including with a warm
  `prefixCache` and `hooks.onUnknownCommand`) before cancelling or continuing.
- **Validation and ownership**: a `rateLimiter` without valid `cooldown` and
  `duplicate` methods (or with a non-function `close`) throws `ConfigError` with
  code `RATE_LIMIT_OPTIONS`. As with `store`, `bot.destroy()` calls `close?.()`
  only when the limiter was created by the bot itself; an injected
  `rateLimiter` remains the caller's responsibility.

### Distributed scheduler lock (`lock`)

To coordinate scheduled task claims across multiple instances without write
contention on the store, inject an implementation of the `Lock` port into
`YuzuhaOptions.lock` (or directly into `SchedulerOptions.lock`):

```ts
import { Yuzuha } from 'yuzuha';
import type { Lock } from 'yuzuha';

const lock: Lock = {
  async acquire(key, ttlMs) {
    // Adquira a chave com TTL e token exclusivo, ou retorne null se já ocupada.
    return {
      key,
      token: 'lease-token',
      async renew(nextTtlMs) { return true; },
      async release() {},
    };
  },
  async close() {
    // Opcional: encerramento gerenciado pelo chamador.
  },
};

const bot = new Yuzuha({ prefix: '!', lock });
```

- **Key, renewal and recovery**: the scheduler acquires `schedule:<taskID>`
  with `ttlMs: leaseMs`, renews via `lease.renew?.(leaseMs)` on each heartbeat
  (aborting the task if `renew` returns `false`), releases in `finally` after
  persisting the result and guards `recover()` with the same key so it does not
  release tasks still locked by another process.
- **In-memory implementation**: `MemoryLock` provides a synchronous in-memory
  `Lock` with TTL expiration (`now`) and token protection for tests and
  single-process environments.
- **Validation and ownership**: a `lock` without an `acquire` function (or with
  a non-function `close`) throws `ConfigError` with code `LOCK_OPTIONS`. As with
  injected `store` and `rateLimiter`, `bot.destroy()` drains the scheduler
  (releasing active leases) but does not call `lock.close?.()`, leaving
  ownership with the caller. See also [SCHEDULER.md](SCHEDULER.md).

## Offline tests

```ts
import { defineCommand, MemoryStore, Yuzuha } from 'yuzuha';
import { MockTransport, mockMessage } from 'yuzuha/testing';

const transport = new MockTransport();
const bot = new Yuzuha({ transport, store: new MemoryStore() });
bot.command(defineCommand({
  name: 'ping',
  async run(ctx) { await ctx.reply('Pong!'); },
}));
await bot.handle(mockMessage('!ping'));
console.log(transport.messages[0]?.payload.content);
await bot.destroy();
```

The mock uses ID `1` for the author/owner, `2` for the target, `999` for the
bot, `100` for the server and `200` for the channel. Configure other members
with `setMember`.


## Custom emojis

Do not capture emoji values when the module loads: `reload(dir)` re-imports the
commands, and the SDK's emoji cache changes at runtime. Resolve the emoji at
call time — for example, with a module getter that reads `bot.client.guilds` →
`guild.emojis` when the command runs.

```ts
const emoji = (guildID: string, name: string) =>
  [...bot.client.guilds.resolve(guildID).emojis.values()].find(e => e.name === name);
```
