import { existsSync, statSync } from 'node:fs';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = dirname(fileURLToPath(import.meta.url));
const repo = dirname(root);
const dist = join(root, 'dist');
const docsRoot = join(repo, 'docs');

async function git(args) {
  try {
    const { stdout } = await execFileAsync('git', ['-C', repo, ...args]);
    return stdout.trim();
  } catch {
    return '';
  }
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function slugify(value) {
  return decodeURIComponent(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function splitTableRow(line) {
  const cells = [];
  let cell = '';
  let inCode = false;
  let escaped = false;
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (const char of trimmed) {
    if (escaped) {
      cell += char;
      escaped = false;
    } else if (char === '\\') {
      escaped = true;
    } else if (char === '`') {
      inCode = !inCode;
      cell += char;
    } else if (char === '|' && !inCode) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function isTableSeparator(line) {
  if (!line.includes('|')) return false;
  return splitTableRow(line).every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function outputPathFor(markdownPath) {
  const parsed = posix.parse(markdownPath);
  const name = parsed.name.toLowerCase() === 'readme' ? 'index' : parsed.name.toLowerCase();
  return posix.join('docs', parsed.dir, `${name}.html`);
}

function relativeUrl(fromOutput, toOutput) {
  const relative = posix.relative(posix.dirname(fromOutput), toOutput);
  return relative || posix.basename(toOutput);
}

function renderInline(source, markdownPath, outputPath, markdownFiles) {
  const codeTokens = [];
  let text = source.replace(/`([^`]+)`/g, (_, code) => {
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000${codeTokens.length - 1}\u0000`;
  });

  text = escapeHtml(text);

  const rewriteHref = (href) => {
    if (href.startsWith('#')) return `#${slugify(href.slice(1))}`;
    if (/^(https?:|mailto:)/.test(href)) return href;
    const [targetPath, hash] = href.split('#');
    const rewrittenHash = hash ? `#${slugify(hash)}` : '';
    const resolved = posix.normalize(posix.join(posix.dirname(markdownPath), targetPath));
    if (resolved.startsWith('../')) {
      const githubPath = resolved.replace(/^(\.\.\/)+/, '');
      if (githubPath === 'CHANGELOG.md') return `${relativeUrl(outputPath, 'docs/changelog.html')}${rewrittenHash}`;
      if (githubPath === 'VERSIONING.md') return `${relativeUrl(outputPath, 'docs/versioning.html')}${rewrittenHash}`;
      if (githubPath.startsWith('docs/')) {
        const documentedPath = githubPath.slice(5);
        if (markdownFiles.has(documentedPath)) {
          return `${relativeUrl(outputPath, outputPathFor(documentedPath))}${rewrittenHash}`;
        }
      }
      const repositoryPath = join(repo, githubPath);
      const githubType = existsSync(repositoryPath) && statSync(repositoryPath).isDirectory() ? 'tree' : 'blob';
      return `https://github.com/horizzon3507/yuzuha/${githubType}/main/${githubPath}`;
    }
    if (!targetPath.endsWith('.md')) return href;
    if (!markdownFiles.has(resolved)) return href;
    const targetOutput = outputPathFor(resolved);
    return `${relativeUrl(outputPath, targetOutput)}${rewrittenHash}`;
  };

  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    return `<img src="${escapeHtml(src)}" alt="${alt}" loading="lazy">`;
  });

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, label, href) => {
    return `<a href="${escapeHtml(rewriteHref(href))}">${label}</a>`;
  });

  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  text = text.replace(/(?<!\w)\*([^*]+)\*(?!\w)/g, '<em>$1</em>');
  text = text.replace(/(?<!\w)_([^_]+)_(?!\w)/g, '<em>$1</em>');

  return text.replace(/\u0000(\d+)\u0000/g, (_, index) => codeTokens[Number(index)]);
}

function renderMarkdown(markdown, markdownPath, outputPath, markdownFiles) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const paragraph = [];
  let inCode = false;
  let codeLanguage = '';
  let codeLines = [];
  let listType = null;
  const listItems = [];

  const inline = (value) => renderInline(value, markdownPath, outputPath, markdownFiles);
  const flushParagraph = () => {
    if (!paragraph.length) return;
    html.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph.length = 0;
  };
  const closeList = () => {
    if (!listType) return;
    html.push(listItems.map((content) => `<li>${inline(content)}</li>`).join(''));
    html.push(`</${listType}>`);
    listType = null;
    listItems.length = 0;
  };
  const openList = (type) => {
    if (listType === type) return;
    closeList();
    listType = type;
    html.push(`<${type}>`);
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      if (inCode) {
        html.push(`<pre><code${codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ''}>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        inCode = false;
        codeLanguage = '';
        codeLines = [];
      } else {
        flushParagraph();
        closeList();
        inCode = true;
        codeLanguage = trimmed.slice(3).trim();
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    if (line.includes('|') && index + 1 < lines.length && isTableSeparator(lines[index + 1])) {
      flushParagraph();
      closeList();
      const headers = splitTableRow(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes('|') && lines[index].trim()) {
        rows.push(splitTableRow(lines[index]));
        index += 1;
      }
      index -= 1;
      html.push('<div class="table-wrap"><table>');
      html.push(`<thead><tr>${headers.map((cell) => `<th>${inline(cell)}</th>`).join('')}</tr></thead>`);
      html.push(`<tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody>`);
      html.push('</table></div>');
      continue;
    }

    const heading = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      const content = heading[2].trim();
      html.push(`<h${level} id="${slugify(content)}">${inline(content)}</h${level}>`);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushParagraph();
      closeList();
      html.push('<hr>');
      continue;
    }

    if (trimmed.startsWith('>')) {
      flushParagraph();
      closeList();
      const quoteLines = [];
      while (index < lines.length && lines[index].trim().startsWith('>')) {
        quoteLines.push(lines[index].trim().replace(/^>\s?/, ''));
        index += 1;
      }
      index -= 1;
      html.push(`<blockquote>${quoteLines.map((quote) => `<p>${inline(quote)}</p>`).join('')}</blockquote>`);
      continue;
    }

    const isListItem = /^\s*(?:[-*+]|\d+\.)\s+/.test(line);
    if (listType && listItems.length && /^\s+\S/.test(line) && !isListItem) {
      listItems[listItems.length - 1] += ` ${trimmed}`;
      continue;
    }

    const item = /^\s*(?:[-*+]|\d+\.)\s+(.+)$/.exec(line);
    if (item) {
      flushParagraph();
      const ordered = /^\s*\d+\./.test(line);
      openList(ordered ? 'ol' : 'ul');
      let content = item[1];
      const task = /^\[( |x|X)\]\s+(.+)$/.exec(content);
      if (task) content = `${task[1].toLowerCase() === 'x' ? '✓ ' : ''}${task[2]}`;
      listItems.push(content);
      continue;
    }

    paragraph.push(trimmed);
  }

  flushParagraph();
  closeList();
  return html.join('\n');
}

async function listMarkdownFiles(dir = docsRoot, base = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relative = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await listMarkdownFiles(join(dir, entry.name), relative));
    if (entry.isFile() && entry.name.endsWith('.md')) files.push(relative);
  }
  return files.sort();
}

const docGroups = [
  ['Começar', [
    'README.md',
    'QUICKSTART.md',
    'COOKBOOK.md',
    'tutorials/FIRST-COMMAND.md',
    'tutorials/FUNCTION-MODE.md',
    'tutorials/DATA.md',
    'tutorials/TESTING.md',
  ]],
  ['API nativa', [
    'NATIVE.md',
    'FRAMEWORK.md',
    'API.md',
    'EVENTS.md',
    'STORAGE.md',
    'SCHEDULER.md',
    'HTTP.md',
    'EMBEDS.md',
    'BOT-BASES.md',
  ]],
  ['Function mode', [
    'functions/README.md',
    'functions/LANGUAGE.md',
    'functions/FUNCTIONS.md',
    'functions/LANGUAGE-EXTENSIONS.md',
    'functions/FUNCTION-GAPS.md',
    'functions/SDK-VALUES.md',
  ]],
  ['Recursos', [
    'MUSIC.md',
    'CANVAS.md',
    'IMAGES.md',
    'INTEGRATIONS.md',
    'OBSERVABILITY.md',
  ]],
  ['Referência', [
    'CLI.md',
    'TESTING.md',
    'TROUBLESHOOTING.md',
    'PARITY.md',
    'PARITY-MATRIX.md',
    'EDITOR.md',
  ]],
  ['Histórico', [
    '../CHANGELOG.md',
    '../VERSIONING.md',
  ]],
  ['Projeto', [
    'ARCHITECTURE.md',
    'BENCHMARKS.md',
    'REPOSITORY.md',
    'PLAN.md',
    'PROJECT.md',
    'VALIDATION.md',
  ]],
];

const functionDocGroup = ['Funções', []];
docGroups.splice(3, 0, functionDocGroup);


function stripHtml(value) {
  return value.replace(/<[^>]+>/g, '');
}

function extractToc(body) {
  const headings = [...body.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)]
    .map(([, level, id, content]) => ({ level, id, text: stripHtml(content).trim() }))
    .filter((heading) => heading.text);
  if (headings.length < 2) return '';
  const links = headings.map((heading) => `<a class="toc-level-${heading.level}" href="#${heading.id}">${heading.text}</a>`).join('');
  return `<aside class="docs-toc" aria-label="Nesta página"><h2>Nesta página</h2><nav>${links}</nav></aside>`;
}

function pageShell({ title, body, outputPath, version, sha, commitUrl, year, pages }) {
  const depth = outputPath.split('/').length - 1;
  const prefix = '../'.repeat(depth);
  const navLink = (fragment) => `${prefix}index.html${fragment}`;
  const sidebar = docGroups.map(([group, files]) => {
    if (group === 'Funções') {
      const groups = files
        .filter((file) => pages.has(file))
        .map((file) => {
          const category = file.replace('function-category:', '');
          const page = pages.get(file);
          const categoryHref = relativeUrl(outputPath, page.outputPath);
          const categoryActive = page.outputPath === outputPath;
          const inCategory = outputPath.startsWith(`${posix.dirname(page.outputPath)}/`) || categoryActive;
          const fns = functionsByCategory.get(category) ?? [];
          const functionLinks = fns.map((fn) => {
            const fnOutput = functionOutputPath(category, fn.name);
            const active = fnOutput === outputPath;
            return `<a href="${relativeUrl(outputPath, fnOutput)}"${active ? ' aria-current="page"' : ''}>$${escapeHtml(fn.name)}</a>`;
          }).join('');
          return `<details class="sidebar-function-category"${inCategory ? ' open' : ''}>
  <summary>${escapeHtml(page.title)}</summary>
  <div>
    <a class="sidebar-category-overview" href="${categoryHref}"${categoryActive ? ' aria-current="page"' : ''}>Visão geral</a>
    ${functionLinks}
  </div>
</details>`;
        })
        .join('');
      return `<section><h2>${group}</h2><div class="sidebar-function-groups">${groups}</div></section>`;
    }

    const links = files
      .filter((file) => pages.has(file))
      .map((file) => {
        const page = pages.get(file);
        const href = relativeUrl(outputPath, page.outputPath);
        const active = page.outputPath === outputPath;
        const label = file === 'README.md' ? 'Visão geral' : page.title;
        return `<a href="${href}"${active ? ' aria-current="page"' : ''}>${escapeHtml(label)}</a>`;
      })
      .join('');
    return `<section><h2>${group}</h2><div>${links}</div></section>`;
  }).join('');
  const toc = extractToc(body);

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} — Documentação Yuzuha</title>
  <meta name="description" content="Documentação estática do Yuzuha ${version}.">
  <meta name="theme-color" content="#14120b">
  <link rel="icon" href="${prefix}assets/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${prefix}styles.css">
  <script src="${prefix}script.js" defer></script>
</head>
<body class="docs-page">
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${prefix}index.html" aria-label="Yuzuha, início">
        <img class="brand-mark" src="${prefix}assets/logo.svg" alt="" width="28" height="28">
        <span>yuzuha</span>
      </a>
      <nav class="nav" aria-label="Principal">
        <a href="${navLink('#recursos')}">Recursos</a>
        <a href="${navLink('#comecar')}">Começar</a>
        <a href="${navLink('#cli')}">CLI</a>
        <a href="${prefix}docs/">Documentação</a>
      </nav>
      <button class="header-action" type="button" data-copy="npm install yuzuha@${version}" data-adopt>Adotar</button>
    </div>
  </header>
  <main id="conteudo" class="docs-main shell">
    <div class="docs-layout${toc ? ' has-toc' : ''}">
      <aside class="docs-sidebar" aria-label="Navegação da documentação">
        <details open>
          <summary>Documentação</summary>
          <nav>${sidebar}</nav>
        </details>
      </aside>
      <article class="docs-content">
${body}
      </article>
      ${toc}
    </div>
  </main>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <p>© ${year} horyworks — v${version} (<a href="${commitUrl}">${sha}</a>)</p>
      <div>
        <a href="https://github.com/horizzon3507/yuzuha">GitHub</a>
        <a href="https://www.npmjs.com/package/yuzuha">npm</a>
        <a href="https://github.com/horizzon3507/yuzuha/blob/main/LICENSE">Apache 2.0</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}


const functionCategoryLabels = {
  context: 'Contexto', flow: 'Fluxo', guards: 'Guardas', values: 'Valores',
  messages: 'Mensagens', embeds: 'Embeds', moderation: 'Moderação', storage: 'Armazenamento',
  users: 'Usuários', roles: 'Cargos', channels: 'Canais', collectors: 'Coletores',
  webhooks: 'Webhooks', expressions: 'Expressões', threads: 'Threads', invites: 'Convites',
  language: 'Linguagem', schedule: 'Agendamento', network: 'Rede', canvas: 'Canvas',
  events: 'Eventos', sdk: 'SDK', instance: 'Instância', cache: 'Cache',
  gateway: 'Gateway', voice: 'Voz', music: 'Música',
};

function functionOutputPath(category, name = null) {
  return posix.join('docs/functions/reference', category, name ? `${name}.html` : 'index.html');
}

function renderFunctionCategoryBody(category, fns, outputPath) {
  const label = functionCategoryLabels[category] ?? category;
  const rows = fns.map((fn) => `<a class="function-row" href="${relativeUrl(outputPath, functionOutputPath(category, fn.name))}">
  <span class="function-name"><code>$${escapeHtml(fn.name)}</code></span>
  <span class="function-usage"><code>${escapeHtml(fn.usage)}</code></span>
  <span class="function-description">${escapeHtml(fn.description)}</span>
</a>`).join('\n');
  return `<p class="section-kicker">Referência de funções</p>
<h1>${escapeHtml(label)}</h1>
<p>${fns.length} funções da categoria <strong>${escapeHtml(label)}</strong>. Cada função tem uma página individual com assinatura, aridade e aliases.</p>
<div class="function-list">${rows}</div>`;
}

function renderFunctionBody(fn, outputPath) {
  const label = functionCategoryLabels[fn.category] ?? fn.category;
  const args = fn.minArgs === fn.maxArgs ? String(fn.minArgs) : `${fn.minArgs}–${fn.maxArgs}`;
  const aliases = fn.aliases?.length
    ? `<div><dt>Aliases</dt><dd>${fn.aliases.map((alias) => `<code>$${escapeHtml(alias)}</code>`).join(' ')}</dd></div>`
    : '';
  return `<nav class="function-breadcrumb" aria-label="Trilha">
  <a href="${relativeUrl(outputPath, 'docs/functions/functions.html')}">Referência de funções</a>
  <span>/</span>
  <a href="${relativeUrl(outputPath, functionOutputPath(fn.category))}">${escapeHtml(label)}</a>
</nav>
<h1><code>$${escapeHtml(fn.name)}</code></h1>
<p class="function-lede">${escapeHtml(fn.description)}</p>
<dl class="function-facts">
  <div><dt>Uso</dt><dd><code>${escapeHtml(fn.usage)}</code></dd></div>
  <div><dt>Argumentos</dt><dd>${args}</dd></div>
  <div><dt>Categoria</dt><dd>${escapeHtml(label)}</dd></div>
  ${aliases}
</dl>
<h2>Assinatura</h2>
<pre><code>${escapeHtml(fn.usage)}</code></pre>
<p>Aliases não contam como funções adicionais. A semântica geral de argumentos, índices e avaliação está no <a href="${relativeUrl(outputPath, 'docs/functions/language.html')}">guia da linguagem</a>.</p>`;
}

function prepareChangelog(markdown) {
  return markdown
    .replace(/<details>\s*<summary>[\s\S]*?<\/summary>/, '\n## Versionamento\n')
    .replace('</details>', '');
}

async function writeOutput(outputPath, output) {
  const target = join(dist, outputPath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, output);
}

const packageJson = JSON.parse(await readFile(join(repo, 'package.json'), 'utf8'));
const version = packageJson.version;
const sha = await git(['rev-parse', '--short=7', 'HEAD']) || 'local';
const fullSha = await git(['rev-parse', 'HEAD']) || sha;
const commitUrl = fullSha === 'local'
  ? 'https://github.com/horizzon3507/yuzuha'
  : `https://github.com/horizzon3507/yuzuha/commit/${fullSha}`;
const year = String(new Date().getFullYear());

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const replacements = new Map([
  ['{{VERSION}}', version],
  ['{{COMMIT_SHA}}', sha],
  ['{{COMMIT_URL}}', commitUrl],
  ['{{YEAR}}', year],
]);

let html = await readFile(join(root, 'index.html'), 'utf8');
for (const [token, value] of replacements) html = html.replaceAll(token, value);

if (html.includes('{{')) throw new Error('Placeholder sem substituição no HTML do website.');

await writeFile(join(dist, 'index.html'), html);
for (const file of ['styles.css', 'script.js', 'CNAME', '.nojekyll']) {
  await cp(join(root, file), join(dist, file));
}
await cp(join(root, 'assets'), join(dist, 'assets'), { recursive: true });

const markdownList = await listMarkdownFiles();
const markdownFiles = new Set(markdownList);
const pages = new Map();
for (const markdownPath of markdownList) {
  const markdown = await readFile(join(docsRoot, markdownPath), 'utf8');
  const titleMatch = /^#\s+(.+)$/m.exec(markdown);
  const title = markdownPath === 'README.md'
    ? 'Documentação'
    : (titleMatch?.[1] ?? markdownPath).replace(/\s+/g, ' ').trim();
  pages.set(markdownPath, {
    markdown,
    title,
    outputPath: outputPathFor(markdownPath),
  });
}


const rootDocs = [
  ['../CHANGELOG.md', 'CHANGELOG.md', 'Changelog', 'docs/changelog.html', prepareChangelog],
  ['../VERSIONING.md', 'VERSIONING.md', 'Versionamento', 'docs/versioning.html', (markdown) => markdown],
];
for (const [key, file, title, outputPath, prepare] of rootDocs) {
  pages.set(key, {
    markdown: prepare(await readFile(join(repo, file), 'utf8')),
    title,
    outputPath,
  });
}

const functionsMetadata = JSON.parse(await readFile(join(repo, 'editors/vscode/functions.json'), 'utf8'));
const categoryOrder = Object.keys(functionCategoryLabels).filter((category) => functionsMetadata.some((fn) => fn.category === category));
const functionsByCategory = new Map(categoryOrder.map((category) => [
  category,
  functionsMetadata.filter((fn) => fn.category === category).sort((a, b) => a.name.localeCompare(b.name)),
]));
for (const category of categoryOrder) {
  const key = `function-category:${category}`;
  pages.set(key, {
    title: functionCategoryLabels[category] ?? category,
    outputPath: functionOutputPath(category),
  });
}
functionDocGroup[1] = categoryOrder.map((category) => `function-category:${category}`);

const functionsByName = new Map(functionsMetadata.map((fn) => [fn.name, fn]));
const generatedReference = pages.get('functions/FUNCTIONS.md');
if (generatedReference) {
  generatedReference.markdown = generatedReference.markdown.replace(/^\| `(\$([A-Za-z0-9_-]+)[^`]*)` \|/gm, (line, usage, name) => {
    const fn = functionsByName.get(name);
    if (!fn) return line;
    return `| [\`${usage}\`](reference/${fn.category}/${fn.name}.html) |`;
  });
}

for (const [markdownPath, page] of pages) {
  if (!page.markdown) continue;
  const body = renderMarkdown(page.markdown, markdownPath, page.outputPath, markdownFiles);
  const output = pageShell({
    title: page.title,
    body,
    outputPath: page.outputPath,
    version,
    sha,
    commitUrl,
    year,
    pages,
  });
  await writeOutput(page.outputPath, output);
}

let functionPageCount = 0;
for (const [category, fns] of functionsByCategory) {
  const categoryOutputPath = functionOutputPath(category);
  const categoryBody = renderFunctionCategoryBody(category, fns, categoryOutputPath);
  await writeOutput(categoryOutputPath, pageShell({
    title: `Funções: ${functionCategoryLabels[category] ?? category}`,
    body: categoryBody,
    outputPath: categoryOutputPath,
    version,
    sha,
    commitUrl,
    year,
    pages,
  }));
  functionPageCount += 1;

  for (const fn of fns) {
    const outputPath = functionOutputPath(category, fn.name);
    await writeOutput(outputPath, pageShell({
      title: `$${fn.name}`,
      body: renderFunctionBody(fn, outputPath),
      outputPath,
      version,
      sha,
      commitUrl,
      year,
      pages,
    }));
    functionPageCount += 1;
  }
}

console.log(`website/dist gerado para v${version} (${sha}) com ${markdownList.length + rootDocs.length + functionPageCount} páginas de docs (${functionsMetadata.length} funções)`);
