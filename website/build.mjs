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
    const englishSource = markdownPath === 'en' || markdownPath.startsWith('en/');
    const virtualMarkdownPath = englishSource ? markdownPath.slice(3) : markdownPath;
    const resolved = posix.normalize(posix.join(posix.dirname(virtualMarkdownPath), targetPath));
    if (resolved.startsWith('../')) {
      const githubPath = resolved.replace(/^(\.\.\/)+/, '');
      if (githubPath === 'CHANGELOG.md') return `${relativeUrl(outputPath, englishSource ? 'docs/en/changelog.html' : 'docs/changelog.html')}${rewrittenHash}`;
      if (githubPath === 'VERSIONING.md') return `${relativeUrl(outputPath, englishSource ? 'docs/en/versioning.html' : 'docs/versioning.html')}${rewrittenHash}`;
      if (githubPath.startsWith('docs/')) {
        const documentedPath = githubPath.slice(5);
        const localizedPath = englishSource ? `en/${documentedPath}` : documentedPath;
        if (markdownFiles.has(localizedPath)) {
          return `${relativeUrl(outputPath, outputPathFor(localizedPath))}${rewrittenHash}`;
        }
      }
      const repositoryPath = join(repo, githubPath);
      const githubType = existsSync(repositoryPath) && statSync(repositoryPath).isDirectory() ? 'tree' : 'blob';
      return `https://github.com/horizzon3507/yuzuha/${githubType}/main/${githubPath}`;
    }
    if (!targetPath.endsWith('.md')) return href;
    const localizedResolved = englishSource ? `en/${resolved}` : resolved;
    if (!markdownFiles.has(localizedResolved)) return href;
    const targetOutput = outputPathFor(localizedResolved);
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
      const id = slugify(content);
      if (posix.basename(markdownPath) === 'CHANGELOG.md' && /^0\.\d\.\d+ · /.test(content)) {
        html.push(`<span id="v${id}"></span>`);
      }
      html.push(`<h${level} id="${id}">${inline(content)}</h${level}>`);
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
    if (entry.isDirectory() && !(base === '' && entry.name === 'en')) files.push(...await listMarkdownFiles(join(dir, entry.name), relative));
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
    'FLUXER-API.md',
    'HTTP-MATRIX.md',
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

const groupLabelsEn = {
  'Começar': 'Get started',
  'API nativa': 'Native API',
  'Function mode': 'Function mode',
  'Funções': 'Functions',
  'Recursos': 'Resources',
  'Referência': 'Reference',
  'Histórico': 'History',
  'Projeto': 'Project',
};

const uiText = {
  pt: {
    htmlLang: 'pt-BR',
    titleSuffix: 'Documentação Yuzuha',
    description: 'Documentação estática do Yuzuha',
    skip: 'Pular para o conteúdo',
    nav: ['Começar', 'Funções', 'Recursos', 'Changelog'],
    adopt: 'Adotar',
    theme: 'Tema',
    themeLabel: 'Selecionar tema',
    themeSystem: 'Sistema',
    themeDark: 'Escuro',
    themeLight: 'Claro',
    copied: 'Copiado',
    sidebar: 'Navegação da documentação',
    sidebarTitle: 'Documentação',
    toc: 'Nesta página',
    overview: 'Visão geral',
    language: 'EN',
    languageLabel: 'Read this page in English',
  },
  en: {
    htmlLang: 'en',
    titleSuffix: 'Yuzuha documentation',
    description: 'Yuzuha static documentation',
    skip: 'Skip to content',
    nav: ['Get started', 'Functions', 'Resources', 'Changelog'],
    adopt: 'Adopt',
    theme: 'Theme',
    themeLabel: 'Select theme',
    themeSystem: 'System',
    themeDark: 'Dark',
    themeLight: 'Light',
    copied: 'Copied',
    sidebar: 'Documentation navigation',
    sidebarTitle: 'Documentation',
    toc: 'On this page',
    overview: 'Overview',
    language: 'PT',
    languageLabel: 'Leia esta página em português',
  },
};


function stripHtml(value) {
  return value.replace(/<[^>]+>/g, '');
}

function extractToc(body, label = 'Nesta página') {
  const headings = [...body.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)]
    .map(([, level, id, content]) => ({ level, id, text: stripHtml(content).trim() }))
    .filter((heading) => heading.text);
  if (headings.length < 2) return '';
  const links = headings.map((heading) => `<a class="toc-level-${heading.level}" href="#${heading.id}">${heading.text}</a>`).join('');
  return `<aside class="docs-toc" aria-label="${escapeHtml(label)}"><h2>${escapeHtml(label)}</h2><nav>${links}</nav></aside>`;
}

function localizedDocGroups(lang, categoryOrder) {
  return docGroups.map(([group, files]) => {
    const label = lang === 'en' ? (groupLabelsEn[group] ?? group) : group;
    const sourceFiles = group === 'Funções' ? categoryOrder.map((category) => `function-category:${category}`) : files;
    const localizedFiles = lang === 'en'
      ? sourceFiles.map((file) => {
          if (file.startsWith('function-category:')) return file;
          if (file === '../CHANGELOG.md') return 'en/CHANGELOG.md';
          if (file === '../VERSIONING.md') return 'en/VERSIONING.md';
          return `en/${file}`;
        })
      : sourceFiles;
    return [label, localizedFiles, group === 'Funções'];
  });
}

function counterpartOutputPath(outputPath, lang) {
  return lang === 'en'
    ? outputPath.replace(/^docs\/en\//, 'docs/')
    : outputPath.replace(/^docs\//, 'docs/en/');
}

function themeControlMarkup(text) {
  return `<details class="theme-menu" data-theme-menu>
  <summary aria-label="${escapeHtml(text.themeLabel)}" title="${escapeHtml(text.themeLabel)}">
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor"/></svg>
  </summary>
  <div class="theme-options" role="menu" aria-label="${escapeHtml(text.themeLabel)}">
    <button type="button" role="menuitemradio" data-theme-choice="system">${escapeHtml(text.themeSystem)}</button>
    <button type="button" role="menuitemradio" data-theme-choice="dark">${escapeHtml(text.themeDark)}</button>
    <button type="button" role="menuitemradio" data-theme-choice="light">${escapeHtml(text.themeLight)}</button>
  </div>
</details>`;
}

function pageShell({ title, body, outputPath, version, sha, commitUrl, year, pages, lang, categoryOrder, categoryLabels }) {
  const depth = outputPath.split('/').length - 1;
  const prefix = '../'.repeat(depth);
  const text = uiText[lang];
  const groups = localizedDocGroups(lang, categoryOrder);
  const sidebar = groups.map(([group, files, isFunctions]) => {
    if (isFunctions) {
      const groupHtml = files
        .filter((file) => pages.has(file))
        .map((file) => {
          const category = file.replace('function-category:', '');
          const page = pages.get(file);
          const categoryHref = relativeUrl(outputPath, page.outputPath);
          const categoryActive = page.outputPath === outputPath;
          const inCategory = outputPath.startsWith(`${posix.dirname(page.outputPath)}/`) || categoryActive;
          const fns = functionsByCategory(lang).get(category) ?? [];
          const functionLinks = fns.map((fn) => {
            const fnOutput = functionOutputPath(category, fn.name, lang);
            const active = fnOutput === outputPath;
            return `<a href="${relativeUrl(outputPath, fnOutput)}"${active ? ' aria-current="page"' : ''}>$${escapeHtml(fn.name)}</a>`;
          }).join('');
          return `<details class="sidebar-function-category"${inCategory ? ' open' : ''}>
  <summary>${escapeHtml(page.title)}</summary>
  <div>
    <a class="sidebar-category-overview" href="${categoryHref}"${categoryActive ? ' aria-current="page"' : ''}>${text.overview}</a>
    ${functionLinks}
  </div>
</details>`;
        })
        .join('');
      return `<section><h2>${group}</h2><div class="sidebar-function-groups">${groupHtml}</div></section>`;
    }

    const links = files
      .filter((file) => pages.has(file))
      .map((file) => {
        const page = pages.get(file);
        const href = relativeUrl(outputPath, page.outputPath);
        const active = page.outputPath === outputPath;
        const label = file === 'README.md' || file === 'en/README.md' ? text.overview : page.title;
        return `<a href="${href}"${active ? ' aria-current="page"' : ''}>${escapeHtml(label)}</a>`;
      })
      .join('');
    return `<section><h2>${group}</h2><div>${links}</div></section>`;
  }).join('');
  const toc = extractToc(body, text.toc);
  const docsPrefix = lang === 'en' ? 'docs/en/' : 'docs/';
  const languageHref = relativeUrl(outputPath, counterpartOutputPath(outputPath, lang));

  return `<!doctype html>
<html lang="${text.htmlLang}" data-page-lang="${lang}" data-language-counterpart="${escapeHtml(languageHref)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} — ${text.titleSuffix}</title>
  <meta name="description" content="${text.description} ${version}.">
  <meta name="theme-color" content="#14120b">
  <link rel="icon" href="${prefix}assets/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <script>
    try {
      const root = document.documentElement;
      const storedTheme = localStorage.getItem('yuzuha-theme');
      if (storedTheme === 'light' || storedTheme === 'dark') root.dataset.theme = storedTheme;
      else root.removeAttribute('data-theme');
      const storedLanguage = localStorage.getItem('yuzuha-language');
      const systemLanguage = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
      const wantedLanguage = storedLanguage === 'pt' || storedLanguage === 'en' ? storedLanguage : systemLanguage;
      if (wantedLanguage !== root.dataset.pageLang && root.dataset.languageCounterpart) {
        location.replace(new URL(root.dataset.languageCounterpart, location.href).href);
      }
    } catch {}
  </script>
  <link rel="stylesheet" href="${prefix}styles.css">
  <script src="${prefix}script.js" defer></script>
</head>
<body class="docs-page">
  <a class="skip-link" href="#conteudo">${text.skip}</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${prefix}index.html" aria-label="Yuzuha, início">
        <img class="brand-mark" src="${prefix}assets/logo.svg" alt="" width="28" height="28">
        <span>yuzuha</span>
      </a>
      <nav class="nav" aria-label="Principal">
        <a href="${prefix}${docsPrefix}quickstart.html">${text.nav[0]}</a>
        <a href="${prefix}${docsPrefix}functions/functions.html">${text.nav[1]}</a>
        <a href="${prefix}${docsPrefix}integrations.html">${text.nav[2]}</a>
        <a href="${prefix}${docsPrefix}changelog.html">${text.nav[3]}</a>
      </nav>
      <div class="header-actions">
        <button class="header-action" type="button" data-copy="npm install yuzuha@${version}" data-copied-label="${text.copied}" data-adopt>${text.adopt}</button>
      </div>
    </div>
  </header>
  <main id="conteudo" class="docs-main shell">
    <div class="docs-layout${toc ? ' has-toc' : ''}">
      <aside class="docs-sidebar" aria-label="${text.sidebar}">
        <details open>
          <summary>${text.sidebarTitle}</summary>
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
      <p>© ${year} horyworks — ${version} (<a href="${commitUrl}">${sha}</a>)</p>
      <div class="footer-controls">
        <a class="language-switch" href="${languageHref}" hreflang="${lang === 'en' ? 'pt-BR' : 'en'}" data-language-choice="${lang === 'en' ? 'pt' : 'en'}" aria-label="${text.languageLabel}">${text.language}</a>
        ${themeControlMarkup(text)}
      </div>
      <div class="footer-links">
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

const functionCategoryLabelsEn = {
  context: 'Context', flow: 'Flow', guards: 'Guards', values: 'Values',
  messages: 'Messages', embeds: 'Embeds', moderation: 'Moderation', storage: 'Storage',
  users: 'Users', roles: 'Roles', channels: 'Channels', collectors: 'Collectors',
  webhooks: 'Webhooks', expressions: 'Expressions', threads: 'Threads', invites: 'Invites',
  language: 'Language', schedule: 'Scheduling', network: 'Network', canvas: 'Canvas',
  events: 'Events', sdk: 'SDK', instance: 'Instance', cache: 'Cache',
  gateway: 'Gateway', voice: 'Voice', music: 'Music',
};

const functionUi = {
  pt: {
    kicker: 'Referência de funções',
    reference: 'Referência de funções',
    count: count => `${count} funções da categoria`,
    suffix: '. Cada função tem uma página individual com assinatura, aridade e aliases.',
    usage: 'Uso',
    args: 'Argumentos',
    category: 'Categoria',
    aliases: 'Aliases',
    signature: 'Assinatura',
    note: 'Aliases não contam como funções adicionais. A semântica geral de argumentos, índices e avaliação está no',
    languageGuide: 'guia da linguagem',
    breadcrumb: 'Trilha',
  },
  en: {
    kicker: 'Function reference',
    reference: 'Function reference',
    count: count => `${count} functions in the category`,
    suffix: '. Each function has an individual page with signature, arity and aliases.',
    usage: 'Usage',
    args: 'Arguments',
    category: 'Category',
    aliases: 'Aliases',
    signature: 'Signature',
    note: 'Aliases do not count as additional functions. The general semantics of arguments, indexes and evaluation are in the',
    languageGuide: 'language guide',
    breadcrumb: 'Breadcrumb',
  },
};

function functionOutputPath(category, name = null, lang = 'pt') {
  const base = lang === 'en' ? 'docs/en/functions/reference' : 'docs/functions/reference';
  return posix.join(base, category, name ? `${name}.html` : 'index.html');
}

function localizedFunction(fn, lang, overrides) {
  if (lang !== 'en') return fn;
  const override = overrides.get(fn.name);
  if (!override) return fn;
  return { ...fn, description: override.description ?? fn.description, usage: override.usage ?? fn.usage };
}

function categoryLabelsFor(lang) {
  return lang === 'en' ? functionCategoryLabelsEn : functionCategoryLabels;
}

function renderFunctionCategoryBody(category, fns, outputPath, lang = 'pt') {
  const labels = categoryLabelsFor(lang);
  const copy = functionUi[lang];
  const label = labels[category] ?? category;
  const rows = fns.map((fn) => `<a class="function-row" href="${relativeUrl(outputPath, functionOutputPath(category, fn.name, lang))}">
  <span class="function-name"><code>$${escapeHtml(fn.name)}</code></span>
  <span class="function-usage"><code>${escapeHtml(fn.usage)}</code></span>
  <span class="function-description">${escapeHtml(fn.description)}</span>
</a>`).join('\n');
  return `<p class="section-kicker">${copy.kicker}</p>
<h1>${escapeHtml(label)}</h1>
<p>${copy.count(fns.length)} <strong>${escapeHtml(label)}</strong>${copy.suffix}</p>
<div class="function-list">${rows}</div>`;
}

function renderFunctionBody(fn, outputPath, lang = 'pt') {
  const labels = categoryLabelsFor(lang);
  const copy = functionUi[lang];
  const label = labels[fn.category] ?? fn.category;
  const args = fn.minArgs === fn.maxArgs ? String(fn.minArgs) : `${fn.minArgs}–${fn.maxArgs}`;
  const aliases = fn.aliases?.length
    ? `<div><dt>${copy.aliases}</dt><dd>${fn.aliases.map((alias) => `<code>$${escapeHtml(alias)}</code>`).join(' ')}</dd></div>`
    : '';
  const referencePath = lang === 'en' ? 'docs/en/functions/functions.html' : 'docs/functions/functions.html';
  const languagePath = lang === 'en' ? 'docs/en/functions/language.html' : 'docs/functions/language.html';
  return `<nav class="function-breadcrumb" aria-label="${copy.breadcrumb}">
  <a href="${relativeUrl(outputPath, referencePath)}">${copy.reference}</a>
  <span>/</span>
  <a href="${relativeUrl(outputPath, functionOutputPath(fn.category, null, lang))}">${escapeHtml(label)}</a>
</nav>
<h1><code>$${escapeHtml(fn.name)}</code></h1>
<p class="function-lede">${escapeHtml(fn.description)}</p>
<dl class="function-facts">
  <div><dt>${copy.usage}</dt><dd><code>${escapeHtml(fn.usage)}</code></dd></div>
  <div><dt>${copy.args}</dt><dd>${args}</dd></div>
  <div><dt>${copy.category}</dt><dd>${escapeHtml(label)}</dd></div>
  ${aliases}
</dl>
<h2>${copy.signature}</h2>
<pre><code>${escapeHtml(fn.usage)}</code></pre>
<p>${copy.note} <a href="${relativeUrl(outputPath, languagePath)}">${copy.languageGuide}</a>.</p>`;
}

function prepareChangelog(markdown, label = 'Versionamento') {
  return markdown
    .replace(/<details>\s*<summary>[\s\S]*?<\/summary>/, `\n## ${label}\n`)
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

for (const [source, outputPath] of [['index.html', 'index.html'], ['index-en.html', 'en/index.html']]) {
  let html = await readFile(join(root, source), 'utf8');
  for (const [token, value] of replacements) html = html.replaceAll(token, value);
  if (html.includes('{{')) throw new Error(`Placeholder sem substituição em ${source}.`);
  await writeOutput(outputPath, html);
}
for (const file of ['styles.css', 'script.js', 'CNAME', '.nojekyll']) {
  await cp(join(root, file), join(dist, file));
}
await cp(join(root, 'assets'), join(dist, 'assets'), { recursive: true });

const functionsMetadata = JSON.parse(await readFile(join(repo, 'editors/vscode/functions.json'), 'utf8'));
const categoryOrder = Object.keys(functionCategoryLabels).filter((category) => functionsMetadata.some((fn) => fn.category === category));
const baseFunctionsByCategory = new Map(categoryOrder.map((category) => [
  category,
  functionsMetadata.filter((fn) => fn.category === category).sort((a, b) => a.name.localeCompare(b.name)),
]));
const functionsByName = new Map(functionsMetadata.map((fn) => [fn.name, fn]));

async function loadEnglishFunctionOverrides() {
  const overrides = new Map();
  const directory = join(root, 'i18n', 'en-functions');
  if (!existsSync(directory)) return overrides;
  for (const file of (await readdir(directory)).filter((name) => name.endsWith('.json')).sort()) {
    const entries = JSON.parse(await readFile(join(directory, file), 'utf8'));
    for (const [name, value] of Object.entries(entries)) overrides.set(name, value);
  }
  return overrides;
}

const englishFunctionOverrides = await loadEnglishFunctionOverrides();
const localizedCategoryCache = new Map();
function functionsByCategory(lang = 'pt') {
  if (localizedCategoryCache.has(lang)) return localizedCategoryCache.get(lang);
  const localized = new Map([...baseFunctionsByCategory].map(([category, fns]) => [
    category,
    fns.map((fn) => localizedFunction(fn, lang, englishFunctionOverrides)),
  ]));
  localizedCategoryCache.set(lang, localized);
  return localized;
}

async function buildDocsLanguage(lang) {
  const markdownList = lang === 'en'
    ? await listMarkdownFiles(join(docsRoot, 'en'), 'en')
    : await listMarkdownFiles();
  const markdownFiles = new Set(markdownList);
  const pages = new Map();
  const labels = categoryLabelsFor(lang);
  for (const markdownPath of markdownList) {
    let markdown = await readFile(join(docsRoot, markdownPath), 'utf8');
    if (posix.basename(markdownPath) === 'CHANGELOG.md') {
      markdown = prepareChangelog(markdown, lang === 'en' ? 'Versioning' : 'Versionamento');
    }
    const titleMatch = /^#\s+(.+)$/m.exec(markdown);
    const isReadme = markdownPath === 'README.md' || markdownPath === 'en/README.md';
    const title = isReadme
      ? (lang === 'en' ? 'Documentation' : 'Documentação')
      : (titleMatch?.[1] ?? markdownPath).replace(/\s+/g, ' ').trim();
    pages.set(markdownPath, {
      markdown,
      title,
      outputPath: outputPathFor(markdownPath),
    });
  }

  if (lang === 'pt') {
    const rootDocs = [
      ['../CHANGELOG.md', 'CHANGELOG.md', 'Changelog', 'docs/changelog.html'],
      ['../VERSIONING.md', 'VERSIONING.md', 'Versionamento', 'docs/versioning.html'],
    ];
    for (const [key, file, title, outputPath] of rootDocs) {
      const markdown = await readFile(join(repo, file), 'utf8');
      pages.set(key, {
        markdown: file === 'CHANGELOG.md' ? prepareChangelog(markdown) : markdown,
        title,
        outputPath,
      });
    }
  }

  for (const category of categoryOrder) {
    pages.set(`function-category:${category}`, {
      title: labels[category] ?? category,
      outputPath: functionOutputPath(category, null, lang),
    });
  }

  const generatedReference = pages.get(lang === 'en' ? 'en/functions/FUNCTIONS.md' : 'functions/FUNCTIONS.md');
  if (generatedReference) {
    generatedReference.markdown = generatedReference.markdown.replace(/^\| `(\$([A-Za-z0-9_-]+)[^`]*)` \|/gm, (line, usage, name) => {
      const fn = functionsByName.get(name);
      if (!fn) return line;
      return `| [\`${usage}\`](reference/${fn.category}/${fn.name}.html) |`;
    });
  }

  let pageCount = 0;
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
      lang,
      categoryOrder,
      categoryLabels: labels,
    });
    await writeOutput(page.outputPath, output);
    pageCount += 1;
  }

  let functionPageCount = 0;
  const localized = functionsByCategory(lang);
  for (const [category, fns] of localized) {
    const categoryOutputPath = functionOutputPath(category, null, lang);
    const categoryBody = renderFunctionCategoryBody(category, fns, categoryOutputPath, lang);
    await writeOutput(categoryOutputPath, pageShell({
      title: `${lang === 'en' ? 'Functions' : 'Funções'}: ${labels[category] ?? category}`,
      body: categoryBody,
      outputPath: categoryOutputPath,
      version,
      sha,
      commitUrl,
      year,
      pages,
      lang,
      categoryOrder,
      categoryLabels: labels,
    }));
    functionPageCount += 1;

    for (const fn of fns) {
      const outputPath = functionOutputPath(category, fn.name, lang);
      await writeOutput(outputPath, pageShell({
        title: `$${fn.name}`,
        body: renderFunctionBody(fn, outputPath, lang),
        outputPath,
        version,
        sha,
        commitUrl,
        year,
        pages,
        lang,
        categoryOrder,
        categoryLabels: labels,
      }));
      functionPageCount += 1;
    }
  }

  return { pageCount, functionPageCount };
}

let docPageCount = 0;
let functionPageCount = 0;
for (const lang of ['pt', 'en']) {
  const result = await buildDocsLanguage(lang);
  docPageCount += result.pageCount;
  functionPageCount += result.functionPageCount;
}

console.log(`website/dist gerado para ${version} (${sha}) com ${docPageCount + functionPageCount} páginas de docs bilíngues (${functionsMetadata.length} funções por idioma)`);
