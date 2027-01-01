# Quickstart: your first bot in JavaScript or TypeScript

Scaffold a project, define a command, validate it offline, and run the bot on
Fluxer. The package is ESM and requires `"type": "module"` in the consuming
project's `package.json`. The scaffold sets this option for you.

## Install and scaffold the project

Use Node >=22.13 and npm. In an existing ESM project, install the version covered
by this documentation:

```sh
npm install yuzuha@0.10.0
```

To scaffold a bot in a new directory, run:

```sh
npx yuzuha@0.10.0 init ./meu-bot --ts
cd meu-bot
npm install
npm run check
npm run typecheck
npm test
```

The `init` command declares the npm version of Yuzuha so you can share the
project and install it on another machine. Use `--js` for JavaScript and skip
`npm run typecheck`, since the JS scaffold does not include that script.
The `--functions` option adds a sample command in function mode.

## Use a local copy of the library

Build the library and scaffold a new directory:

```sh
cd ~/Projects/yuzuha
npm ci
npm run build
node dist/cli.js init ~/Projects/meu-bot --ts --local
cd ~/Projects/meu-bot
npm install
npm run check
npm run typecheck
```

TS is the default. The `--js` and `--functions` options also work with the local
scaffold. In JavaScript, the configuration and commands use `.js`, and there
is no `typecheck` script.

The generated installation uses a `file:` dependency that points to your local
copy of Yuzuha. That path must remain available. To add the library to an
existing ESM project, build Yuzuha and run
`npm install /caminho/absoluto/yuzuha` in the consuming project.

## Choose a template

From the built local checkout, list the templates and choose one with `--template`:

```sh
node dist/cli.js templates
node dist/cli.js init ../bot-comunidade --template community --ts --local
node dist/cli.js init ../bot-multifuncional --template multifunctional --js --local
```

There are seven templates: simple, multifunctional, moderation, community,
economy, entertainment, and utility. All include offline tests and support
`--functions`. The multifunctional template includes 24 root commands and
subcommands. See [BOT-BASES.md](BOT-BASES.md) for examples, limits, embeds, and
permissions.
Without `--template`, the scaffold uses the default structure shown below.

## Explore the generated structure

```text
meu-bot/
  commands/
    ping.ts
    ban.ts
    hello.ts
  test/
    hello.test.ts
  src/
    index.ts
  package.json
  tsconfig.json
  .env.example
  .gitignore
  README.md
```

With `--functions`, the scaffold also creates `commands/eco.ts`. In JavaScript,
the configuration and command files end in `.js`, and the scaffold does not
create `tsconfig.json`.
By default, the directory name determines the bot's name and data directory.

## Configure the bot

The scaffold creates `src/index.ts` with `bootstrap()`:

```ts
import { bootstrap } from 'yuzuha';

export default bootstrap({
  clientOptions: {
    defaultReplyPing: false,
  },
  config: {
    name: 'meu-bot',
    prefix: '!',
    owners: ['123'],
    commands: './commands',
  },
});
```

Use top-level options for the client and infrastructure (`clientOptions`,
`client`, `discovery`, `transport`, `store`). Use `config` for bot behavior
(`owners`, `prefix`, `commands`, caches, concurrency, and hooks). Top-level
values take precedence over duplicate fields in `config`. In `src/index`,
`./commands` points to the `commands` directory at the project root. In
`yuzuha.config`, the path is still relative to the file itself.

`bootstrap()` prepares the bot, runs `setup(bot)`, and loads commands on
the first login. It does not install function mode by default. To use scripts,
pass `engine: functions()` in `config`. The CLI understands this export directly;
a `yuzuha.config.ts` file using `defineConfig()` still works. To run the bot
without the CLI, log in explicitly:

```ts
const bot = await bootstrap({
  config: { name: 'meu-bot', prefix: '!', commands: './commands' },
});
await bot.login();
```

## Create a native JS/TS command

Create `commands/somar.ts` or `commands/somar.js`:

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'somar',
  description: 'Soma dois números.',
  args: {
    a: arg.number().required(),
    b: arg.number().required(),
  },
  async run(ctx) {
    const a = ctx.args.get('a');
    const b = ctx.args.get('b');
    await ctx.reply(String(a + b));
  },
});
```

Run `!somar 10 20`. Yuzuha converts the arguments before calling `run`, and the
schemas infer the types the handler receives.

Each file should default-export a command or an array of commands. The loader
walks directories recursively and skips hidden files, `node_modules`, and
`.d.ts` declarations.

To create a command with an optional argument and test both replies, follow the
[`!hello` command tutorial](tutorials/FIRST-COMMAND.md). The
[native JS/TS guide](NATIVE.md) covers arguments, moderation, persistence, and
events.

## Add optional function mode support

To use the shorthand syntax, import `script` from `yuzuha/functions`:

```ts
import { script } from 'yuzuha/functions';

export default script({
  name: 'oi',
  aliases: ['ola'],
  description: 'Responde com uma saudação.',
  code: '$reply[Olá, $username!]',
});
```

Commands with `code` require a function mode engine: pass
`engine: functions()` from `yuzuha/functions` in the bot options. An executable
command accepts exactly one of `code` and `run`. Groups may declare only
`subcommands`.

See the [function mode syntax](functions/LANGUAGE.md),
[first script tutorial](tutorials/FUNCTION-MODE.md), and
[native groups and subcommands](NATIVE.md).

## Validate without connecting

```sh
npm run check
npm run typecheck
```

Run `npm run typecheck` only in the TS scaffold. The `check` script validates
names, aliases, declarative guards, and scripts without connecting or
automatically loading `.env`. It imports the configuration and commands, so
their initialization code runs. A `setup` function that makes network requests
will still make them.

To test replies without a token, follow the
[offline fixture testing tutorial](tutorials/TESTING.md).

## Connect to Fluxer

Copy the environment file:

```sh
cp .env.example .env
```

Set `FLUXER_BOT_TOKEN` in `.env` and run `npm run dev`.

`run` and `dev` read the `.env` file alongside the configuration. Variables
already set in the process take precedence, and the token is not saved in the
store. `npm start` starts the bot without a watcher.

`dev` mode reloads command files. If a new version is invalid, the previous
commands stay active. Commands registered by `setup` are also preserved.
Changes to the configuration, plugins, or imported dependencies may require
a restart, because the watcher does not reload the entire module graph.

## Use the library directly

```js
import { defineCommand, Yuzuha } from 'yuzuha';

const bot = new Yuzuha({ name: 'meu-bot', prefix: '!' });
bot.command(defineCommand({
  name: 'ping',
  async run(ctx) { await ctx.reply('Pong!'); },
}));

process.once('SIGINT', () => { void bot.destroy(); });
process.once('SIGTERM', () => { void bot.destroy(); });

await bot.login();
```

In this mode, you manage the environment and shutdown. `bot.login()` reads
`FLUXER_BOT_TOKEN` from the process environment and does not load `.env`
by itself. If you provide a store, close it after `destroy`. See the
[API reference](API.md) and the
[guide to persistence and store ownership](STORAGE.md).
