# Function mode (opcional)

O function mode é uma linguagem de scripts declarativa e opcional. Ele não faz
parte da superfície nativa: a raiz `yuzuha` não carrega parser, runtime nem
builtins. Para usá-lo em comandos com `code`, eventos de script ou plugins com
`functions`, instale um engine explicitamente:

Um engine compila programas opacos; cada programa executa apenas no engine que
o compilou.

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

Para instalar o engine depois, use `bot.useEngine(engine)`. Registrar `code`
ou `scriptEvent` sem engine falha com `FUNCTIONS_REQUIRED`. A CLI injeta
`functions()` automaticamente quando necessário. Projetos criados com
`init --functions` também declaram `engine: functions()` em `src/index` para
funcionar em login direto sem CLI.

## Documentos

- [Sintaxe da linguagem de scripts](LANGUAGE.md).
- [Referência gerada das 459 funções](FUNCTIONS.md).
- [Operações de dados e extensões](LANGUAGE-EXTENSIONS.md).
- [Lacunas conhecidas e como contorná-las](FUNCTION-GAPS.md).
