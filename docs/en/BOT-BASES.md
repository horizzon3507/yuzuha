# Bot bases

The CLI generates seven JS/TS bases. Each project includes native commands,
configuration, `.env.example`, `.gitignore`, a README with examples, scripts and
offline tests. You do not need to configure an external database or install
voice dependencies.

The bases ship starting with version 0.1.8. To use them from a local copy of the
library:

```sh
npm run build
node dist/cli.js templates
node dist/cli.js templates --json
node dist/cli.js init ../meu-bot --template community --ts --local
cd ../meu-bot
npm install
npm run check
npm run typecheck
npm test
```

For JavaScript, use `--js` and skip `npm run typecheck`. `--functions` adds an
`eco` command that uses the Yuzuha interpreter; the others stay native.
Without `--template`, the original scaffold comes with ping, hello and ban.
The destination folder must be new: the generator does not overwrite projects.

| Base | Command files | Purpose |
|---|---:|---|
| `simple` | 4 | Ping, embed help, bot info and avatar |
| `multifunctional` | 24 | All the sets below, including subcommands |
| `moderation` | 11 | Info, moderation with cases and shared authorization |
| `community` | 9 | Info, rules, suggestions and polls |
| `economy` | 10 | Info and per-server virtual currency |
| `entertainment` | 10 | Info, dice, coin, choices and 8-ball |
| `utility` | 8 | Info, personal notes in DMs and dates |

The counts are of root commands; rules, suggestions, polls and notes include
additional subcommands. `--functions` adds one file to each base, and
`templates --json` reports each base's name, description and command paths.

## Common and info commands

Every base includes `!ping`, `!ajuda` (`help`, `comandos`), `!sobre`
(`botinfo`) and `!avatar [@usuario]`. All except simple also include
`!perfil [@usuario]` (`userinfo`) and `!servidor` (`serverinfo`).
Help, info and images use embeds. Without a mention, avatar and profile look up
the author. When the avatar does not exist, the reply is plain text; when the
member count is missing, it is shown as unavailable. The server command refuses
direct messages.

## Moderation

Available in moderation and multifunctional:

```text
!ban @usuario motivo
!kick @usuario motivo
!timeout @usuario 10m motivo
!unban ID motivo
!caso 1
```

Ban and unban require BanMembers, kick requires KickMembers and timeout requires
ModerateMembers, always for both author and bot. Actions on members check
hierarchy, owner, author and bot. Unban works by ID and does not require the
target to be in the server. Timeout accepts 1 second to 28 days. The reason is
required. Looking up cases requires ManageGuild and only covers the current
server.

The actions use `ctx.mod`, with case recording. If the remote action succeeds
but saving the case fails, the error is partial: do not repeat the action to try
to save it. The generated tests check author, bot, hierarchy and partial
failure, without running real moderation.

## Community

Available in community and multifunctional:

```text
!regras definir Respeite os membros e evite spam.
!regras ver
!sugestao enviar Criar um canal para jogos
!sugestao listar
!enquete criar Jogamos hoje?
!enquete votar sim
!enquete votar nao
!enquete resultado
!enquete fechar
```

Setting rules and creating a poll require ManageGuild. Rules accept up to 3000
characters. Suggestions are public and keep the last 10 entries of up to
250 characters, with a 30-second cooldown per author/channel.

Each channel has at most one yes/no poll. A vote replaces the same user's
previous vote, and up to 1000 people can take part. Only the creator can close
the poll, and nobody can vote after it closes. To create another, close the
current one first. The result stays available until the next poll is created.
Rules, suggestions and polls persist and are isolated per server; polls are also
isolated per channel.

## Economy

Available in economy and multifunctional:

```text
!saldo
!saldo @usuario
!diario
!trabalhar
!pagar @usuario 25
```

These are virtual coins, with no monetary value and no external payments. The
daily reward grants 100 coins every 24 hours; working grants 25 every hour.
The deadlines live in the store and survive restarts. Credits and payments use
transactions: two simultaneous requests cannot duplicate a reward or spend the
same balance twice.

Balance and deadlines are per server. Payments accept integers from 1 to 1000000
and refuse self-transfers, bots, insufficient balance and overflow. A validation
error does not commit a partial debit. The tests check concurrency, restarts,
expiration and server isolation.

## Entertainment

Available in entertainment and multifunctional:

```text
!dado 20
!moeda
!escolher pizza | sushi | massa
!bola8 Vai chover?
```

Dice accepts 2 to 100 sides, defaulting to 6 (alias roll). Coin answers heads
or tails (alias coinflip). Choose accepts 2 to 20 non-empty options, up to
100 characters each. 8-ball (alias 8ball) answers randomly, just for fun. None
of these commands evaluates user expressions or code.

## Utilities

Available in utility and multifunctional:

```text
!data 2026-01-20T18:30:00-03:00
!notas adicionar Comprar café
!notas listar
!notas apagar 1
```

Notes work only in DMs and are isolated per user, with up to 10 entries of 300
characters. Deleting an entry renumbers the following ones, and listing refuses
server channels. Dates require ISO with an explicit time zone and return UTC and
Unix time in seconds; invalid dates are refused.

## Configuration, data and tests

`src/index.js` or `.ts` sets the name, prefix and commands folder inside
`bootstrap({ config })`. Commands use the context services, and the stateful
bases include `helpers/state.js` or `.ts` to validate saved values. After
changing the helpers, restart the process: the watcher observes the command
files and does not invalidate the whole ESM graph.

The CLI's default store persists data in the bot's XDG directory. Change `name`
in the config to separate independent installations. Do not share the same JSON
store between writer processes; see [STORAGE.md](STORAGE.md).

`npm run check` imports the config without logging in. `npm test` uses
MockTransport, simulated resources and MemoryStore. TypeScript also offers
`npm run typecheck`. For a real run, set FLUXER_BOT_TOKEN in the environment or
in `.env` and run `npm run dev` or `npm start`. See [QUICKSTART.md](QUICKSTART.md).
