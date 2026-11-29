import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..', '..');
const outFile = path.join(scriptDir, '..', 'src', 'data', 'massiveDocs.generated.ts');

const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const slugifyFile = (file) => path.basename(file, '.md').toLowerCase().replace(/[^a-z0-9]+/g, '-');

function plain(text) {
  return text.replace(/<[^>]+>/g, '').replace(/\[(.*?)\]\((.*?)\)/g, '$1').replace(/\*\*|`/g, '').trim();
}

function startsBlock(line) {
  return /^(#|<|\||>|```|---|[-*]\s|\d+\.\s)/.test(line);
}

function firstParagraph(markdown) {
  const parts = [];
  let fenced = false;
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('```')) fenced = !fenced;
    if (fenced || line.startsWith('```')) continue;
    if (!line || startsBlock(line)) {
      if (parts.length) break;
      continue;
    }
    parts.push(line);
  }
  return plain(parts.join(' '));
}

// The title and the lead paragraph are rendered by the page header, so they leave the body.
function splitLead(markdown, fallbackTitle) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  let title = fallbackTitle;
  const heading = lines[i]?.match(/^#\s+(.+)$/);
  if (heading) {
    title = heading[1].trim();
    i++;
  }
  while (i < lines.length && !lines[i].trim()) i++;
  const lead = [];
  while (i < lines.length && lines[i].trim() && !startsBlock(lines[i].trim())) {
    lead.push(lines[i].trim());
    i++;
  }
  return { title, lead: lead.join(' ').replace(/<[^>]+>/g, ''), body: lines.slice(i).join('\n').trim() };
}

function page(tab, file, category, order, base = slugifyFile(file)) {
  const markdown = read(file).replace(/\r\n/g, '\n');
  return {
    tab,
    slug: `${tab}/${base}`,
    title: splitLead(markdown, base).title,
    summary: '',
    category,
    sourceFile: file,
    markdown,
    order,
  };
}

const yuzuhaFiles = [
  ['docs/QUICKSTART.md', 'Começar'],
  ['docs/BOT-BASES.md', 'Começar'],
  ['docs/COOKBOOK.md', 'Começar'],
  ['docs/NATIVE.md', 'Runtime'],
  ['docs/FRAMEWORK.md', 'Runtime'],
  ['docs/API.md', 'Runtime'],
  ['docs/EVENTS.md', 'Runtime'],
  ['docs/EMBEDS.md', 'Runtime'],
  ['docs/VALIDATION.md', 'Runtime'],
  ['docs/functions/README.md', 'Function mode', 'function-mode'],
  ['docs/functions/LANGUAGE.md', 'Function mode'],
  ['docs/functions/LANGUAGE-EXTENSIONS.md', 'Function mode'],
  ['docs/functions/SDK-VALUES.md', 'Function mode'],
  ['docs/functions/FUNCTION-GAPS.md', 'Function mode'],
  ['docs/CLI.md', 'Ferramentas'],
  ['docs/EDITOR.md', 'Ferramentas'],
  ['docs/TESTING.md', 'Qualidade'],
  ['docs/TROUBLESHOOTING.md', 'Qualidade'],
  ['docs/BENCHMARKS.md', 'Qualidade'],
  ['docs/STORAGE.md', 'Infraestrutura'],
  ['docs/SCHEDULER.md', 'Infraestrutura'],
  ['docs/OBSERVABILITY.md', 'Infraestrutura'],
  ['docs/CANVAS.md', 'Recursos'],
  ['docs/MUSIC.md', 'Recursos'],
  ['docs/HTTP.md', 'Recursos'],
  ['docs/IMAGES.md', 'Recursos'],
  ['docs/INTEGRATIONS.md', 'Recursos'],
  ['docs/ARCHITECTURE.md', 'Projeto'],
  ['docs/REPOSITORY.md', 'Projeto'],
  ['docs/PLAN.md', 'Projeto'],
  ['docs/PARITY.md', 'Projeto'],
  ['docs/PARITY-MATRIX.md', 'Projeto'],
];

const functionCategoryLabels = {
  cache: 'Cache',
  canvas: 'Canvas',
  channels: 'Canais',
  collectors: 'Coletores',
  context: 'Contexto',
  embeds: 'Embeds',
  events: 'Eventos',
  expressions: 'Expressões',
  flow: 'Fluxo',
  gateway: 'Gateway',
  guards: 'Guards',
  instance: 'Instância',
  invites: 'Convites',
  language: 'Linguagem',
  messages: 'Mensagens',
  moderation: 'Moderação',
  music: 'Música',
  network: 'Rede',
  roles: 'Cargos',
  schedule: 'Agendamento',
  sdk: 'SDK',
  storage: 'Armazenamento',
  threads: 'Threads',
  users: 'Usuários',
  values: 'Valores',
  voice: 'Voz',
  webhooks: 'Webhooks',
};

function functionCategoryLabel(key) {
  const label = functionCategoryLabels[key];
  if (!label) throw new Error(`Categoria de função sem rótulo: ${key}`);
  return label;
}

function splitTableRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|')) return [];
  const body = trimmed.slice(1, trimmed.endsWith('|') ? -1 : undefined);
  const cells = [];
  let current = '';
  let escaped = false;
  for (const char of body) {
    if (escaped) {
      current += char;
      escaped = false;
    } else if (char === '\\') {
      escaped = true;
    } else if (char === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function stripTicks(value) {
  return value.replace(/`/g, '').trim();
}

function parseFunctions(markdown) {
  const functions = [];
  let category = '';
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      category = heading[1].trim();
      continue;
    }
    if (!line.trim().startsWith('| `$')) continue;
    const cells = splitTableRow(line);
    if (cells.length < 2) continue;
    const usage = stripTicks(cells[0]);
    const description = stripTicks(cells[1]);
    const aliases = stripTicks(cells[2] ?? '').split(',').map((item) => item.trim()).filter(Boolean);
    const name = usage.match(/^\$([a-zA-Z_][a-zA-Z_0-9]*)/)?.[1];
    if (!name) continue;
    functions.push({ name, usage, description, aliases, category });
  }
  return functions;
}

function parseArgs(usage) {
  const match = usage.match(/\[(.*)\]\s*$/);
  if (!match) return [];
  return match[1].split(';').map((raw, index) => {
    const value = raw.trim();
    return {
      name: value.replace(/\?$/, '').replace(/\.\.\.$/, '') || `argumento ${index + 1}`,
      optional: value.endsWith('?'),
      variadic: value.includes('...'),
      position: index + 1,
    };
  });
}

function safetyNotes(description) {
  const notes = [];
  const lower = description.toLowerCase();
  if (lower.includes('dono do bot') || lower.includes('donos do bot')) notes.push('Restrita a donos do bot quando o texto da referência indica essa condição.');
  if (lower.includes('autor e bot')) notes.push('Valida autorização do autor e do bot antes de executar a operação.');
  if (lower.includes('hierarquia')) notes.push('Respeita hierarquia de cargos e não ignora falhas parciais.');
  if (lower.includes('servidor atual')) notes.push('Depende do contexto de servidor atual; fora de servidor deve falhar de forma explícita.');
  if (lower.includes('canal atual')) notes.push('Depende do contexto de canal atual quando nenhum canal alternativo é informado.');
  if (lower.includes('não acessa') || lower.includes('sem acessar')) notes.push('Não acessa credenciais, internals ou transporte cru.');
  if (lower.includes('http')) notes.push('URLs e dados externos passam pelas restrições do serviço HTTP e pela validação do runtime.');
  if (lower.includes('apaga') || lower.includes('remove') || lower.includes('delete')) notes.push('Operação potencialmente destrutiva: use guards e confirmação antes de expor a membros.');
  return notes;
}

function functionMarkdown(fn) {
  const args = parseArgs(fn.usage);
  const notes = safetyNotes(fn.description);
  const aliasText = fn.aliases.length ? fn.aliases.map((alias) => `\`${alias}\``).join(', ') : 'Nenhum alias registrado.';
  const argsTable = args.length
    ? `| Argumento | Posição | Obrigatório | Observação |\n|---|---:|---|---|\n${args.map((arg) => `| \`${arg.name}\` | ${arg.position} | ${arg.optional ? 'Não' : 'Sim'} | ${arg.variadic ? 'Aceita repetição ou lista conforme a operação.' : '—'} |`).join('\n')}`
    : 'Esta função não recebe argumentos. Os colchetes podem ser omitidos.';

  return `# $${fn.name}

${fn.description}

## Sintaxe

\`\`\`text
${fn.usage}
\`\`\`

## Argumentos

${argsTable}

## Aliases

${aliasText}

## Comportamento

${fn.description}

A função é executada pelo engine explícito \`functions()\`, importado de \`yuzuha/functions\`. O runtime valida nome, aridade e tipos antes da execução. Nomes de funções não distinguem maiúsculas/minúsculas, mas aliases não criam páginas nem funções adicionais.

## Segurança e contexto

${notes.length ? notes.map((note) => `- ${note}`).join('\n') : '- Não executa eval e nunca reinterpreta dados do usuário como código.'}
- Scripts rodam dentro dos limites do runtime de functions.
- Guards, limites de execução e falhas parciais de moderação não são engolidos por \`$try\`.

## Exemplo de forma

\`\`\`text
${fn.usage}
\`\`\`

## Erros comuns

- **Função desconhecida:** confira o nome e se o engine \`functions()\` foi configurado.
- **Uso/aridade inválida:** compare a quantidade de argumentos com a sintaxe acima.
- **Guard ou permissão negada:** valide o autor, o bot, a hierarquia e o contexto antes da chamada.
`;
}

const functionsMarkdown = read('docs/functions/FUNCTIONS.md').replace(/\r\n/g, '\n');
const parsedFunctions = parseFunctions(functionsMarkdown);
if (parsedFunctions.length !== 459) {
  throw new Error(`Esperava 459 funções, encontrou ${parsedFunctions.length}.`);
}

const categories = [...new Set(parsedFunctions.map((fn) => fn.category))];
const functionIndexMarkdown = `# Catálogo de functions

Referência completa gerada do registro executável: **${parsedFunctions.length} funções** em ${categories.length} categorias. Cada função possui página própria com sintaxe, argumentos, aliases, comportamento, segurança e erros comuns.

## Categorias

| Categoria | Chave | Funções |
|---|---|---:|
${categories.map((category) => `| ${functionCategoryLabel(category)} | \`${category}\` | ${parsedFunctions.filter((fn) => fn.category === category).length} |`).join('\n')}

## Como usar

\`\`\`ts
import { Yuzuha } from 'yuzuha';
import { functions, script } from 'yuzuha/functions';

const bot = new Yuzuha({
  transport,
  store,
  engine: functions(),
});

bot.command(script({
  name: 'eco',
  code: '$reply[$messageSlice[0]]',
}));
\`\`\`

Use a busca ou a sidebar para abrir uma função específica. Aliases não contam como funções adicionais.
`;

const yuzuhaPages = yuzuhaFiles.map(([file, category, base], index) => page('yuzuha', file, category, index, base));

const functionPages = [
  {
    tab: 'functions',
    slug: 'functions/index',
    title: 'Catálogo de functions',
    summary: `Referência completa das ${parsedFunctions.length} funções do function mode.`,
    category: 'Visão geral',
    sourceFile: 'docs/functions/FUNCTIONS.md',
    markdown: functionIndexMarkdown,
    order: -1,
  },
  ...parsedFunctions.map((fn, index) => ({
    tab: 'functions',
    slug: `functions/${fn.name.toLowerCase()}`,
    title: `$${fn.name}`,
    summary: fn.description,
    category: functionCategoryLabel(fn.category),
    sourceFile: 'docs/functions/FUNCTIONS.md',
    markdown: functionMarkdown(fn),
    order: index,
    functionName: `$${fn.name}`,
    usage: fn.usage,
    aliases: fn.aliases,
  })),
];

const changelogMarkdown = read('CHANGELOG.md').replace(/\r\n/g, '\n');
const changelogSections = changelogMarkdown.split(/^(?=## v)/m);
const changelogIntro = changelogSections.shift().trim();
const changelogVersions = changelogSections.map((section, index) => {
  const [headingLine, ...rest] = section.split('\n');
  const [version, date = ''] = headingLine.replace(/^##\s+/, '').split('·').map((part) => part.trim());
  const body = rest.join('\n').trim();
  if (!body) throw new Error(`Versão ${version} do changelog sem conteúdo.`);
  return {
    tab: 'changelog',
    slug: `changelog/${version.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: version,
    meta: date,
    summary: '',
    category: `${version.split('.').slice(0, 2).join('.')}.x`,
    sourceFile: 'CHANGELOG.md',
    markdown: `# ${version}\n\n${body}`,
    order: index,
  };
});
const expectedVersions = changelogMarkdown.match(/^## v/gm)?.length ?? 0;
if (changelogVersions.length !== expectedVersions) {
  throw new Error(`Esperava ${expectedVersions} versões no changelog, encontrou ${changelogVersions.length}.`);
}

const escapeCell = (value) => value.replace(/\|/g, '\\|');
const changelogIndexMarkdown = `${changelogIntro}

## Versões

| Versão | Data | Resumo |
|---|---|---|
${changelogVersions.map((item) => `| **${item.title}** | ${item.meta} | ${escapeCell(plain(splitLead(item.markdown, item.title).lead).split(/\s+(?:—|Esta atualização)/)[0])} |`).join('\n')}
`;

const changelogPages = [
  {
    tab: 'changelog',
    slug: 'changelog/index',
    title: 'Changelog',
    summary: '',
    category: 'Visão geral',
    sourceFile: 'CHANGELOG.md',
    markdown: changelogIndexMarkdown,
    order: -1,
  },
  ...changelogVersions,
];

const pages = [...yuzuhaPages, ...functionPages, ...changelogPages].map((item) => {
  const { lead, body } = splitLead(item.markdown, item.title);
  return { ...item, lead, summary: item.summary || plain(lead) || firstParagraph(body), markdown: body };
});

const output = `// Generated by scripts/generate-docs.mjs. Do not edit directly.
export type DocsTab = 'yuzuha' | 'functions' | 'changelog';

export interface MassiveDocPage {
  tab: DocsTab;
  slug: string;
  title: string;
  summary: string;
  lead: string;
  meta?: string;
  category: string;
  sourceFile: string;
  markdown: string;
  order: number;
  functionName?: string;
  usage?: string;
  aliases?: string[];
}

export const MASSIVE_DOC_PAGES: MassiveDocPage[] = ${JSON.stringify(pages, null, 2)};

export const MASSIVE_DOC_STATS = {
  pages: ${pages.length},
  functions: ${parsedFunctions.length},
  yuzuha: ${yuzuhaPages.length},
  changelog: ${changelogPages.length},
};
`;

fs.writeFileSync(outFile, output);
console.log(`generated ${pages.length} pages (${parsedFunctions.length} functions) -> ${path.relative(root, outFile)}`);
