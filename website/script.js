const themeMedia = window.matchMedia('(prefers-color-scheme: light)');

function storedThemeChoice() {
  try {
    const value = window.localStorage.getItem('yuzuha-theme');
    if (value === 'system' || value === 'dark' || value === 'light') return value;
  } catch {}
  return 'system';
}

function effectiveTheme(choice = storedThemeChoice()) {
  if (choice === 'light' || choice === 'dark') return choice;
  return themeMedia.matches ? 'light' : 'dark';
}

function applyTheme(choice = storedThemeChoice()) {
  const effective = effectiveTheme(choice);
  if (choice === 'light' || choice === 'dark') document.documentElement.setAttribute('data-theme', choice);
  else document.documentElement.removeAttribute('data-theme');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', effective === 'light' ? '#f7f4ed' : '#14120b');
  for (const option of document.querySelectorAll('[data-theme-choice]')) {
    option.setAttribute('aria-checked', option.getAttribute('data-theme-choice') === choice ? 'true' : 'false');
  }
}

for (const option of document.querySelectorAll('[data-theme-choice]')) {
  option.addEventListener('click', () => {
    const choice = option.getAttribute('data-theme-choice') || 'system';
    try { window.localStorage.setItem('yuzuha-theme', choice); } catch {}
    applyTheme(choice);
    const menu = option.closest('[data-theme-menu]');
    if (menu) menu.removeAttribute('open');
  });
}

applyTheme();

if (typeof themeMedia.addEventListener === 'function') {
  themeMedia.addEventListener('change', () => {
    if (storedThemeChoice() === 'system') applyTheme('system');
  });
}

document.addEventListener('click', (event) => {
  for (const menu of document.querySelectorAll('[data-theme-menu][open]')) {
    if (!menu.contains(event.target)) menu.removeAttribute('open');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  for (const menu of document.querySelectorAll('[data-theme-menu][open]')) menu.removeAttribute('open');
});

for (const link of document.querySelectorAll('[data-language-choice]')) {
  link.addEventListener('click', () => {
    try { window.localStorage.setItem('yuzuha-language', link.getAttribute('data-language-choice') || ''); } catch {}
  });
}

const activeSidebarLink = document.querySelector('.docs-sidebar a[aria-current="page"]');
const docsSidebar = document.querySelector('.docs-sidebar');

if (activeSidebarLink && docsSidebar) {
  const linkTop = activeSidebarLink.getBoundingClientRect().top;
  const sidebarTop = docsSidebar.getBoundingClientRect().top;
  docsSidebar.scrollTop += linkTop - sidebarTop - 24;
}

const docsNavigation = document.querySelector('.docs-sidebar details');

if (docsNavigation && window.matchMedia('(max-width: 900px)').matches) {
  docsNavigation.removeAttribute('open');
}

for (const option of document.querySelectorAll('[data-install-command]')) {
  option.addEventListener('click', () => {
    const panel = option.closest('.install-panel');
    const command = option.getAttribute('data-install-command') || '';
    if (!panel || !command) return;

    for (const item of panel.querySelectorAll('[data-install-command]')) {
      item.classList.toggle('active', item === option);
      item.setAttribute('aria-selected', item === option ? 'true' : 'false');
    }

    const code = panel.querySelector('.command-copy code');
    const copy = panel.querySelector('.copy-button');
    if (code) code.textContent = command;
    if (copy) copy.setAttribute('data-copy', command);
    for (const adopt of document.querySelectorAll('[data-adopt]')) adopt.setAttribute('data-copy', command);
  });
}

const copyButtons = document.querySelectorAll('[data-copy]');

for (const button of copyButtons) {
  const originalLabel = button.textContent;

  button.addEventListener('click', async () => {
    const text = button.getAttribute('data-copy') || '';

    try {
      await navigator.clipboard.writeText(text);
      button.textContent = button.getAttribute('data-copied-label') || 'Copiado';
      button.classList.add('copied');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
      button.textContent = button.getAttribute('data-copied-label') || 'Copiado';
      button.classList.add('copied');
    }

    window.setTimeout(() => {
      button.textContent = originalLabel;
      button.classList.remove('copied');
    }, 1600);
  });
}

function normalizeDocsPath(pathname) {
  if (pathname.endsWith('/')) return `${pathname}index.html`;
  return pathname;
}

function sameDocsPath(left, right) {
  return normalizeDocsPath(left) === normalizeDocsPath(right);
}

if (document.body.classList.contains('docs-page')) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const layout = document.querySelector('.docs-layout');
  const sidebar = document.querySelector('.docs-sidebar');

  const markActiveLink = (pathname) => {
    if (!sidebar) return;
    for (const link of sidebar.querySelectorAll('a[aria-current="page"]')) {
      link.removeAttribute('aria-current');
    }
    const active = [...sidebar.querySelectorAll('a[href]')].find((link) => {
      const url = new URL(link.href, window.location.href);
      return sameDocsPath(url.pathname, pathname);
    });
    if (!active) return;
    active.setAttribute('aria-current', 'page');
    const category = active.closest('.sidebar-function-category');
    if (category) category.open = true;
  };

  const swapDocsPage = async (url, { push = true } = {}) => {
    try {
      const response = await fetch(url.pathname + url.search, { credentials: 'same-origin' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const nextDocument = new DOMParser().parseFromString(html, 'text/html');
      const nextArticle = nextDocument.querySelector('.docs-content');
      const nextToc = nextDocument.querySelector('.docs-toc');
      const article = document.querySelector('.docs-content');
      if (!nextArticle || !article || !layout) throw new Error('docs page incomplete');

      article.replaceWith(document.importNode(nextArticle, true));
      const currentToc = document.querySelector('.docs-toc');
      if (currentToc) currentToc.remove();
      if (nextToc) layout.append(document.importNode(nextToc, true));
      layout.classList.toggle('has-toc', Boolean(nextToc));

      document.title = nextDocument.title;
      markActiveLink(url.pathname);
      if (push) history.pushState({ docsPath: url.pathname }, '', url.pathname + url.search + url.hash);

      if (url.hash) {
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
      } else {
        window.scrollTo(0, 0);
      }
    } catch {
      window.location.href = url.href;
    }
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download') || link.hasAttribute('data-full-navigation')) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const path = normalizeDocsPath(url.pathname);
    if (!/(^|\/)docs\//.test(path) || !path.endsWith('.html')) return;
    if (sameDocsPath(url.pathname, window.location.pathname) && url.hash) return;
    event.preventDefault();
    swapDocsPage(url);
  });

  window.addEventListener('popstate', () => {
    swapDocsPage(new URL(window.location.href), { push: false });
  });
}
