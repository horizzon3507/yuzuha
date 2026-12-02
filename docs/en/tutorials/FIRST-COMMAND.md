# First command: create and test `!hello`

Create a TypeScript command, validate its input, and test the reply without
connecting to Fluxer. The same handler works in JavaScript ESM: use `.js`
files and skip type checking in the consuming project.

## Set up the project

When the version you want is available on npm, scaffold a project in a new
directory:

```sh
npx yuzuha init meu-bot --ts
cd meu-bot
npm install
```

The scaffold includes `src/index.ts`, `.env.example`, commands, and an offline
test. To test a local copy of the library, build it and run the following
from its root directory:

```sh
node dist/cli.js init ../meu-bot --ts --local
```

The `--local` option links to the local path; the default scaffold uses an
npm version. The [installation guide](../QUICKSTART.md) covers both options.

## Define the command

Save this as `commands/hello.ts`:

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'hello',
  description: 'Cumprimenta a pessoa informada.',
  args: { nome: arg.text().default('mundo') },
  async run(ctx) {
    const nome = ctx.args.get('nome');
    await ctx.reply(`Olá, ${nome}!`);
  },
});
```

`defineCommand` preserves type inference from the schema, so `nome` is a string
in the handler. The `name` field, not the filename, sets the command name.

Check both replies:

| Input | Reply |
|---|---|
| `!hello Ana` | `Olá, Ana!` |
| `!hello` | `Olá, mundo!` |

`arg.text()` reads one argument. To accept a phrase without requiring quotes,
use `arg.text().rest()`. To reject missing input, use `.required()` instead of
`.default(...)`. Flags and positional arguments have separate schemas.

## Load the command from the configuration

The scaffold already configures the commands directory. This is the minimal
configuration:

```ts
import { bootstrap } from 'yuzuha';

export default bootstrap({
  config: {
    name: 'meu-bot',
    prefix: '!',
    commands: './commands',
  },
});
```

In `src/index`, `./commands` points to the `commands` directory at the project
root, not `src/commands`. Each file default-exports a command or an array of
commands. The loader skips `.d.ts` declaration files, hidden directories, and
symbolic links. If names or aliases collide, the entire load is rejected
before the command catalog is replaced.

## Write the offline test

Create `test/hello.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTestBot } from 'yuzuha/testing';
import hello from '../commands/hello.js';

test('hello usa o nome ou o padrão', async t => {
  const fixture = createTestBot({ commands: [hello] });
  t.after(() => fixture.destroy());

  assert.equal(await fixture.send('!hello Ana'), 'success');
  assert.equal(fixture.messages.at(-1)?.payload.content, 'Olá, Ana!');
  assert.equal(await fixture.send('!hello'), 'success');
  assert.equal(fixture.messages.at(-1)?.payload.content, 'Olá, mundo!');
  assert.deepEqual(fixture.errors, []);
});
```

The test sends messages through the bot's normal dispatch path using a mock
transport and an in-memory store. It exercises parsing, the default value,
and replies without logging in. The import ends in `.js` to preserve the
TypeScript project's ESM contract. Always destroy the fixture to release
resources and drain pending tasks.

## Validate before connecting

Run the project checks:

```sh
npm run check
npm run typecheck
npm test
```

Each command has a different purpose: `check` imports and validates commands
without logging in, `typecheck` checks types, and `test` runs the offline test.
An import can run its own initialization code, so treat configurations and
plugins as trusted code. These checks do not verify the token or remote
permissions.

## Run on Fluxer

Copy `.env.example` to `.env`, set `FLUXER_BOT_TOKEN` locally, and run
`npm run dev`. The process loads the environment file alongside the
configuration and connects.

If a command fails to reload after an edit, the previous version stays
active. Changes to the configuration or imported dependencies may require
a restart.

Continue with the guides to [arguments, flags, and subcommands](../NATIVE.md),
[testing commands with fixtures](TESTING.md), and
[troubleshooting with the CLI](../CLI.md).
