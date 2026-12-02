# Cookbook

Each command works as the default export of a file in `commands/`.
Save it as `.js` or `.ts` and use `defineCommand` for type inference. The
recipes use the native API. A recipe that uses `code` runs in function mode.

## Ban a member and record a case

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ban',
  description: 'Bane e registra um caso.',
  args: { membro: arg.user().required(), motivo: arg.text().rest() },
  async run(ctx) {
    const caso = await ctx.mod.ban(ctx.args.get('membro'), {
      reason: ctx.args.get('motivo') ?? '',
    });
    await ctx.reply(`Membro banido. Caso #${caso.id}.`);
  },
});
```

Usage: `!ban @membro spam no chat`. The service requires a reason and checks
the author's and bot's permissions and the role hierarchy. It protects the
owner, the author, and the bot. Message history is preserved by default.
`deleteMessageDays` deletes 0 to 7 days of messages.

`ctx.mod.kick`, `timeout`, and `unban` perform the same checks. There is no
built-in interactive confirmation. If something fails after the ban succeeds,
do not repeat the ban; see [partial failures](STORAGE.md).

## Ban a member in function mode

```ts
import { script } from 'yuzuha/functions';

export default script({
  name: 'ban-funcoes',
  code: `
    $modBan[$mentioned[1];$messageSlice[1]]
    $reply[Membro banido. Caso #$caseID.]
  `,
});
```

Registering the command enables the runtime. The optional third argument to
`$modBan` deletes 0 to 7 days of messages; `$ban` does not record a case.

## Time out a member with a duration and reason

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'silenciar',
  args: [
    { name: 'membro', type: 'user', required: true },
    { name: 'tempo', type: 'string', required: true },
    { name: 'motivo', type: 'string', rest: true, required: true },
  ],
  code: `
    $modTimeout[$arg[membro];$arg[tempo];$arg[motivo]]
    $reply[Membro silenciado. Caso #$caseID.]
  `,
});
```

Usage: `!silenciar @membro 10m flood`. The `tempo` argument stays a string so
the function can interpret `10m`. The maximum duration is 28 days;
administrators cannot be timed out. In JS/TS, `ctx.moderate` takes `duration`
in milliseconds.

## Help and cooldowns

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'ajuda',
  aliases: ['help'],
  description: 'Lista os comandos disponíveis.',
  cooldown: '3s',
  code: '$reply[$help]',
});
```

Help omits commands with `hidden: true`. The cooldown is scoped by author,
channel, server, and command. `$reply` has a 2000-character limit. If your bot
has many commands, use a native command to paginate the help output.

## Profile embed

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'perfil',
  code: `
    $reply[$embed[
      $title[Perfil de $username];
      $color[#EACB1A];
      $field[Usuário;$authorID;true];
      $field[Canal;$channelID;true];
      $footer[Yuzuha]
    ]]
  `,
});
```

Use `;` to separate the embed parts, which are typed objects.
Line breaks do not separate arguments. The adapter disables mentions in replies.

## Per-server configuration

```ts
import { defineCommand } from 'yuzuha';

export default [
  defineCommand({
    name: 'definir-boasvindas',
    guildOnly: true,
    permissions: ['ManageGuild'],
    args: [{ name: 'texto', rest: true, required: true }],
    code: `
      $setGuildVar[boasVindas;$arg[texto]]
      $reply[Mensagem salva.]
    `,
  }),
  defineCommand({
    name: 'boasvindas',
    guildOnly: true,
    code: '$reply[$getGuildVar[boasVindas;Bem-vindo!]]',
  }),
];
```

This recipe stores and retrieves the message. It does not install a listener
for new members. Incoming data is never recompiled as a script.

## Atomic increments in JS/TS

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'contador',
  guildOnly: true,
  async run(ctx) {
    const guildID = ctx.requireGuild();
    const count = await ctx.store.update(state => {
      const key = JSON.stringify(['counter', guildID]);
      const next = Number(state.variables[key] ?? 0) + 1;
      state.variables[key] = next;
      return next;
    });
    await ctx.reply('Contagem: ' + count);
  },
});
```

A `$getGuildVar` + `$setGuildVar` sequence is not an atomic increment.
Use a single synchronous `update` callback for concurrent operations.

## Look up a case

```ts
import { defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'caso',
  guildOnly: true,
  permissions: ['BanMembers'],
  args: [{ name: 'numero', type: 'integer', required: true }],
  async run(ctx) {
    const record = await ctx.case(Number(ctx.args.get('numero')));
    if (!record) {
      await ctx.reply('Caso não encontrado.');
      return;
    }
    await ctx.reply('Caso #' + record.id + ': ' + record.action + '. ' + record.reason);
  },
});
```

The lookup does not enforce read permissions automatically. This recipe
restricts the command to users with `BanMembers`. Review who can see the
reasons in your bot.

## Look up reactions without calling the SDK directly

```ts
import { arg, defineCommand } from 'yuzuha';

export default defineCommand({
  name: 'votos',
  args: { mensagem: arg.string().required() },
  async run(ctx) {
    const ids = await ctx.resources.messages.reactionUsers(
      ctx.message.channelID, ctx.args.get('mensagem'), '👍', 100,
    );
    await ctx.reply(`${ids.length} votos nesta página.`);
  },
});
```

The result contains IDs in API order. To get the next page, pass the last ID
as the fifth argument to `reactionUsers`. In a script, the operation is
`$reactionUsers[message;👍;100;after?;channel?]`.

## Transform data in function mode

```text
$let[pares;$arrayFilter[$range[1;10];$eq[$math[$loopValue;%;2];0]]]
$let[quadrados;$arrayMap[$get[pares];$math[$loopValue;*;$loopValue]]]
$let[soma;$arrayReduce[$get[quadrados];0;$math[$loopAccumulator;+;$loopValue]]]
$reply[Soma dos quadrados pares: $get[soma]]
```

The result is `220`. The runtime evaluates the expressions for each item
using the same script budget. Data received in `$loopValue` remains data,
even when it contains function names.

## Install a custom JS function

In `yuzuha.config.ts` or `yuzuha.config.js`:

```ts
import { defineConfig } from 'yuzuha';

export default defineConfig({
  name: 'meu-bot',
  commands: './commands',
  setup(bot) {
    bot.plugin({
      name: 'saudacoes',
      functions: [{
        name: 'saudar',
        category: 'personalizado',
        description: 'Retorna uma saudação.',
        usage: '$saudar[nome]',
        minArgs: 1,
        maxArgs: 1,
        async execute(call) {
          return 'Olá, ' + await call.text(0) + '!';
        },
      }],
    });
  },
});
```

A command can use `$reply[$saudar[$username]]`. Validate using the configuration
file so the plugin is installed before the command is compiled. The CLI
`functions` command lists only built-in functions.

## Time commands with middleware

```ts
bot.use(async (ctx, next) => {
  const start = performance.now();
  try {
    await next();
  } finally {
    console.log(ctx.command.name, Math.round(performance.now() - start), 'ms');
  }
});
```

This example assumes you already have a bot. Middleware runs after argument
processing and declarative guards. Call and await `next()` at most once.
The `finally` block logs the elapsed time even if the command fails, and the
bot's hooks still receive the error.
