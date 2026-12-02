# Function mode (optional)

Function mode is an optional declarative scripting language. It is not part
of the native API: the root `yuzuha` entry point does not load the parser,
runtime, or built-ins. To use function mode in commands with `code`, script
events, or plugins with `functions`, install an engine explicitly:

An engine compiles opaque programs. Each program runs only on the engine that
compiled it.

```ts
import { Yuzuha, MemoryStore } from 'yuzuha';
import { functions, script } from 'yuzuha/functions';

const bot = new Yuzuha({
  transport,
  store: new MemoryStore(),
  engine: functions(),
});

bot.command(script({ name: 'ola', code: '$reply[Olá, $username!]' }));
```

To install the engine later, use `bot.useEngine(engine)`. Registering `code` or
`scriptEvent` without an engine fails with `FUNCTIONS_REQUIRED`. The CLI injects
`functions()` automatically when needed. Projects created with
`init --functions` also declare `engine: functions()` in `src/index` so they
can log in directly without the CLI.

## Documentation

- [Script language syntax](LANGUAGE.md).
- [Generated reference for all 459 functions](FUNCTIONS.md).
- [Data operations and extensions](LANGUAGE-EXTENSIONS.md).
- [Known gaps and workarounds](FUNCTION-GAPS.md).
