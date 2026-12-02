const themeButtons = document.querySelectorAll('[data-theme-toggle]');

function preferredTheme() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit === 'light' || explicit === 'dark') return explicit;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f7f4ed' : '#14120b');
  for (const button of document.querySelectorAll('[data-theme-toggle]')) {
    button.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
  }
}

for (const button of themeButtons) {
  button.setAttribute('aria-pressed', preferredTheme() === 'light' ? 'true' : 'false');
  button.addEventListener('click', () => {
    const next = preferredTheme() === 'light' ? 'dark' : 'light';
    try { window.localStorage.setItem('yuzuha-theme', next); } catch {}
    applyTheme(next);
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
