export type SignalMode = 'ts' | 'script';

export const YUZUHA_META = {
  version: '0.8.0',
  node: 'Node 22.13+',
  fluxer: 'Fluxer.js 3.3.0',
  functionsCount: 459,
  license: 'MIT',
  repoUrl: 'https://github.com/horizzon3507/yuzuha',
  npmUrl: 'https://www.npmjs.com/package/yuzuha',
  initCmd: 'npx yuzuha@0.8.0 init ./meu-bot --ts',
} as const;

export const SIGNAL_EXAMPLES: Record<
  SignalMode,
  {
    label: string;
    file: string;
    badge: string;
    summary: string;
    code: string[];
    testCmd: string;
    testResult: string;
  }
> = {
  ts: {
    label: 'TypeScript Tipado',
    file: 'commands/eco.ts',
    badge: 'defineCommand',
    summary:
      'Schemas arg.* inferem tipos de argumentos e flags em tempo de compilação, com middleware e checks compartilhados.',
    code: [
      "import { arg, defineCommand } from 'yuzuha';",
      '',
      'export default defineCommand({',
      "  name: 'eco',",
      "  description: 'Repete o texto informado.',",
      '  args: { texto: arg.text().rest().required() },',
      '  async run(ctx) {',
      "    await ctx.reply(ctx.args.get('texto'));",
      '  },',
      '});',
    ],
    testCmd: "await fixture.send('!eco Olá, Yuzuha!')",
    testResult: "=> 'success', payload: 'Olá, Yuzuha!' (MockTransport)",
  },
  script: {
    label: 'Function Mode',
    file: 'commands/eco.script.ts',
    badge: '459 funções',
    summary:
      'Engine explícito e isolado da raiz em yuzuha/functions. Zero eval, com acesso às mesmas permissões e stores.',
    code: [
      "import { functions, script } from 'yuzuha/functions';",
      '',
      'const bot = new Yuzuha({ transport, store, engine: functions() });',
      '',
      'bot.command(script({',
      "  name: 'eco',",
      "  description: 'Repete o texto informado.',",
      "  code: '$reply[$messageSlice[0]]',",
      '}));',
    ],
    testCmd: 'npx yuzuha lint commands --json',
    testResult: '=> 0 erros, AST validada sem importar módulos',
  },
};

export const BOT_BASES = [
  {
    id: 'simple',
    name: 'simple',
    tag: 'Essencial',
    summary: 'Estrutura enxuta com comandos básicos, configuração tipada e teste offline inicial.',
    cmd: 'npx yuzuha init ./meu-bot --template simple --ts',
  },
  {
    id: 'multifunctional',
    name: 'multifunctional',
    tag: '24 comandos raiz',
    summary: 'Base completa com embeds, subcomandos, moderação com casos, sugestões, enquetes, economia e notas em DM.',
    cmd: 'npx yuzuha init ./meu-bot --template multifunctional --ts',
  },
  {
    id: 'moderation',
    name: 'moderation',
    tag: 'Segurança',
    summary: 'Focada em ban, kick, timeout, voz, auditoria de casos por servidor e checagem de hierarquia.',
    cmd: 'npx yuzuha init ./meu-bot --template moderation --ts',
  },
  {
    id: 'community',
    name: 'community',
    tag: 'Servidores',
    summary: 'Boas-vindas, regras, sugestões, enquetes com collectReactions e gestão de engajamento.',
    cmd: 'npx yuzuha init ./meu-bot --template community --ts',
  },
  {
    id: 'economy',
    name: 'economy',
    tag: 'Persistência',
    summary: 'Moedas virtuais, transações seguras em SQLite/JSON, cooldowns e ranking por servidor.',
    cmd: 'npx yuzuha init ./meu-bot --template economy --ts',
  },
  {
    id: 'entertainment',
    name: 'entertainment',
    tag: 'Interação',
    summary: 'Comandos de diversão, coletores assíncronos e cartões visuais com yuzuha/canvas.',
    cmd: 'npx yuzuha init ./meu-bot --template entertainment --ts',
  },
  {
    id: 'utility',
    name: 'utility',
    tag: 'Ferramentas',
    summary: 'Utilitários de diagnóstico, informações de servidor, lembretes agendados e HTTP.',
    cmd: 'npx yuzuha init ./meu-bot --template utility --ts',
  },
] as const;

export const RUNTIME_MODULES = [
  {
    id: 'moderacao',
    eyebrow: 'Segurança',
    title: 'Moderação com hierarquia e casos',
    description:
      'Ban, kick, timeout, unban e moderação de voz com validação automática de autor, bot, hierarquia de cargos e falha parcial via PartialModerationError.',
    meta: 'services/moderation',
  },
  {
    id: 'dados',
    eyebrow: 'Persistência',
    title: 'Memória, JSON e SQLite nativos',
    description:
      'Stores intercambiáveis com TTL, consultas por prefixo e cursor, transações, limpeza programada e backup/restauração com simulação.',
    meta: 'yuzuha data backup',
  },
  {
    id: 'musica',
    eyebrow: 'Áudio',
    title: 'Lavalink v4 e voz no Fluxer',
    description:
      'Plugin próprio e ponte de áudio para Fluxer com recuperação de sessão, filas editáveis, loop, seek, volume e filtros.',
    meta: 'yuzuha/music',
  },
  {
    id: 'canvas',
    eyebrow: 'Imagem',
    title: 'Cartões e gráficos com Canvas',
    description:
      'Composição de cartões com texto, avatares, imagens, gradientes, badges e barras de progresso usando peer nativo opcional.',
    meta: 'yuzuha/canvas',
  },
  {
    id: 'agendamento',
    eyebrow: 'Automação',
    title: 'Agendamentos cron e Collectors',
    description:
      'Tarefas persistentes com cron e fusos IANA, pausa/retomada e retry, além de collectMessages e collectReactions como streams assíncronas.',
    meta: 'Scheduler + Streams',
  },
  {
    id: 'sdk',
    eyebrow: 'Ecossistema',
    title: 'Fluxer.js 3.3.0 sem bloqueios',
    description:
      'Acesso direto ao client original em bot.client e a todos os subpaths em yuzuha/sdk/* (rest, ws, builders, collection, voice e sharding).',
    meta: 'yuzuha/sdk/*',
  },
] as const;

export const ARCHITECTURE_LAYERS = [
  {
    layer: 'domain/ & ports/',
    title: 'Regras puras e contratos',
    detail: 'Valores, tipos e interfaces de transporte e persistência desacoplados de I/O.',
  },
  {
    layer: 'services/',
    title: 'Moderação e autorização',
    detail: 'Ban, kick, timeout, voz, hierarquia de cargos, casos por servidor e PartialModerationError.',
  },
  {
    layer: 'commands/ & scripting/',
    title: 'Dois modos, um runtime',
    detail: 'Comandos nativos com arg.* e 459 funções de script rodando sob as mesmas guardas.',
  },
  {
    layer: 'infrastructure/',
    title: 'Fluxer.js, JSON e SQLite',
    detail: 'Memória, JSON ou SQLite com TTL, transações, backup simulado e Lavalink v4 para música.',
  },
] as const;

export const CLI_COMMANDS = [
  { cmd: 'npx yuzuha init ./meu-bot --ts', desc: 'Gera projeto ESM com 3 comandos e teste offline' },
  { cmd: 'npx yuzuha templates', desc: 'Lista as 7 bases de bots disponíveis' },
  { cmd: 'npx yuzuha check', desc: 'Valida configuração e comandos sem login' },
  { cmd: 'npx yuzuha doctor', desc: 'Diagnostica ambiente, config e store' },
  { cmd: 'npx yuzuha lint commands --json', desc: 'Analisa scripts sem importar módulos' },
  { cmd: 'npx yuzuha functions --category moderation', desc: 'Consulta funções e assinaturas' },
  { cmd: 'npx yuzuha run --shards auto', desc: 'Inicia em produção com múltiplos shards' },
  { cmd: 'npx yuzuha editor', desc: 'Localiza a extensão VS Code incluída no pacote' },
] as const;

export const FAQ_ITEMS = [
  {
    q: 'Como começo um bot com o Yuzuha?',
    a: 'Rode npx yuzuha init ./meu-bot --ts para gerar um projeto pronto, ou instale em um projeto existente com npm install yuzuha. É preciso Node.js 22.13.0 ou superior, com módulos ESM ("type": "module" no package.json).',
  },
  {
    q: 'Preciso usar o function mode?',
    a: 'Não. O function mode é opcional e fica isolado em yuzuha/functions. Você pode escrever o bot inteiro em TypeScript ou JavaScript; use --js no init para gerar um projeto em JavaScript.',
  },
  {
    q: 'Comandos nativos e scripts compartilham permissões e estado?',
    a: 'Sim. Os dois modos rodam sobre os mesmos services, guards, cooldowns e stores, então um comando em script respeita as mesmas regras de um comando em TypeScript.',
  },
  {
    q: 'Onde o bot guarda os dados?',
    a: 'Por padrão em um JsonStore em disco. Você pode trocar por MemoryStore nos testes ou SQLiteStore em produção; todos têm TTL e transações, e a CLI salva e restaura o estado com yuzuha data backup e yuzuha data restore.',
  },
  {
    q: 'Como testo comandos sem o token do Fluxer?',
    a: 'Use createTestBot de yuzuha/testing. Ele roda sobre MockTransport e stores temporários, com relógio controlável para testar cooldowns, TTL e agendamentos sem conectar ao Fluxer.',
  },
  {
    q: 'Posso usar o Fluxer.js diretamente?',
    a: 'Sim. O Yuzuha usa o Fluxer.js 3.3.0 e expõe o client original em bot.client, além dos subpaths em yuzuha/sdk/*.',
  },
] as const;
