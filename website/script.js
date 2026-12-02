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

applyTheme();

if (typeof themeMedia.addEventListener === 'function') {
  themeMedia.addEventListener('change', () => {
    if (storedThemeChoice() === 'system') applyTheme('system');
  });
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const themeOption = target.closest('[data-theme-choice]');
  if (themeOption) {
    const choice = themeOption.getAttribute('data-theme-choice') || 'system';
    try { window.localStorage.setItem('yuzuha-theme', choice); } catch {}
    applyTheme(choice);
    const menu = themeOption.closest('[data-theme-menu]');
    if (menu) menu.removeAttribute('open');
  }

  const languageLink = target.closest('[data-language-choice]');
  if (languageLink) {
    try { window.localStorage.setItem('yuzuha-language', languageLink.getAttribute('data-language-choice') || ''); } catch {}
  }

  const installOption = target.closest('[data-install-command]');
  if (installOption) {
    const panel = installOption.closest('.install-panel');
    const command = installOption.getAttribute('data-install-command') || '';
    if (panel && command) {
      for (const item of panel.querySelectorAll('[data-install-command]')) {
        item.classList.toggle('active', item === installOption);
        item.setAttribute('aria-selected', item === installOption ? 'true' : 'false');
      }

      const code = panel.querySelector('.command-copy code');
      const copy = panel.querySelector('.copy-button');
      if (code) code.textContent = command;
      if (copy) copy.setAttribute('data-copy', command);
      for (const adopt of document.querySelectorAll('[data-adopt]')) adopt.setAttribute('data-copy', command);
    }
  }

  const copyButton = target.closest('[data-copy]');
  if (copyButton) {
    const originalLabel = copyButton.dataset.originalLabel || copyButton.textContent;
    copyButton.dataset.originalLabel = originalLabel;
    const text = copyButton.getAttribute('data-copy') || '';

    void (async () => {
      try {
        await navigator.clipboard.writeText(text);
        copyButton.textContent = copyButton.getAttribute('data-copied-label') || 'Copiado';
        copyButton.classList.add('copied');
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
        copyButton.textContent = copyButton.getAttribute('data-copied-label') || 'Copiado';
        copyButton.classList.add('copied');
      }

      window.setTimeout(() => {
        copyButton.textContent = originalLabel;
        copyButton.classList.remove('copied');
      }, 1600);
    })();
  }
});

document.addEventListener('click', (event) => {
  for (const menu of document.querySelectorAll('[data-theme-menu][open]')) {
    if (!menu.contains(event.target)) menu.removeAttribute('open');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  for (const menu of document.querySelectorAll('[data-theme-menu][open]')) menu.removeAttribute('open');
});

const activeSidebarLink = document.querySelector('.docs-sidebar a[aria-current="page"]');
const initialDocsSidebar = document.querySelector('.docs-sidebar');

if (activeSidebarLink && initialDocsSidebar) {
  const linkTop = activeSidebarLink.getBoundingClientRect().top;
  const sidebarTop = initialDocsSidebar.getBoundingClientRect().top;
  initialDocsSidebar.scrollTop += linkTop - sidebarTop - 24;
}

const docsNavigation = document.querySelector('.docs-sidebar details');

if (docsNavigation && window.matchMedia('(max-width: 900px)').matches) {
  docsNavigation.removeAttribute('open');
}

function normalizeDocsPath(pathname) {
  if (pathname.endsWith('/')) return `${pathname}index.html`;
  return pathname;
}

function sameDocsPath(left, right) {
  return normalizeDocsPath(left) === normalizeDocsPath(right);
}

function logicalDocsPath(pathname) {
  return normalizeDocsPath(pathname).replace(/(^|\/)docs\/en\//, '$1docs/');
}

function languageForDocsPath(pathname) {
  return /(^|\/)docs\/en\//.test(normalizeDocsPath(pathname)) ? 'en' : 'pt';
}

if (!document.body.classList.contains('docs-page') && document.documentElement.hasAttribute('data-page-lang')) {
  document.addEventListener('click', async (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest('[data-language-choice][href]');
    if (!link) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    event.preventDefault();

    const scroll = { x: window.scrollX, y: window.scrollY };
    const hash = window.location.hash;
    const activeInstallCommand = document.querySelector('[data-install-command].active')?.getAttribute('data-install-command');

    try {
      const response = await fetch(url.pathname + url.search, { credentials: 'same-origin' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const nextDocument = new DOMParser().parseFromString(html, 'text/html');

      for (const selector of ['.skip-link', '.site-header', 'main', '.site-footer']) {
        const current = document.querySelector(selector);
        const next = nextDocument.querySelector(selector);
        if (!current || !next) throw new Error('landing page incomplete');
        current.replaceWith(document.importNode(next, true));
      }

      document.title = nextDocument.title;
      document.documentElement.setAttribute('lang', nextDocument.documentElement.getAttribute('lang') || 'en');
      document.documentElement.setAttribute('data-page-lang', nextDocument.documentElement.getAttribute('data-page-lang') || 'en');
      const counterpart = nextDocument.documentElement.getAttribute('data-language-counterpart');
      if (counterpart) document.documentElement.setAttribute('data-language-counterpart', counterpart);
      history.replaceState({ landingLanguage: document.documentElement.getAttribute('data-page-lang') }, '', url.pathname + url.search + hash);
      applyTheme();

      if (activeInstallCommand) {
        const option = [...document.querySelectorAll('[data-install-command]')].find((item) => item.getAttribute('data-install-command') === activeInstallCommand);
        if (option && !option.classList.contains('active')) option.click();
      }
      window.scrollTo(scroll.x, scroll.y);
    } catch {
      window.location.href = url.href;
    }
  });
}

if (document.body.classList.contains('docs-page')) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const layout = document.querySelector('.docs-layout');
  const getSidebar = () => document.querySelector('.docs-sidebar');

  const categoryKey = (category) => {
    const overview = category.querySelector('.sidebar-category-overview[href]');
    if (overview) return logicalDocsPath(new URL(overview.getAttribute('href'), window.location.href).pathname);
    return category.querySelector('summary')?.textContent.trim() || '';
  };

  const captureSidebarState = () => {
    const sidebar = getSidebar();
    if (!sidebar) return null;
    return {
      scrollTop: sidebar.scrollTop,
      rootOpen: sidebar.querySelector(':scope > details')?.open !== false,
      categories: new Set([...sidebar.querySelectorAll('.sidebar-function-category[open]')].map(categoryKey)),
    };
  };

  const restoreSidebarState = (state) => {
    const sidebar = getSidebar();
    if (!sidebar || !state) return;
    const rootDetails = sidebar.querySelector(':scope > details');
    if (rootDetails) rootDetails.open = state.rootOpen;
    for (const category of sidebar.querySelectorAll('.sidebar-function-category')) {
      category.open = state.categories.has(categoryKey(category));
    }
    sidebar.scrollTop = state.scrollTop;
  };

  const markActiveLink = (pathname) => {
    const sidebar = getSidebar();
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

  const replaceIfPresent = (selector, nextDocument) => {
    const current = document.querySelector(selector);
    const next = nextDocument.querySelector(selector);
    if (current && next) current.replaceWith(document.importNode(next, true));
  };

  const swapDocsPage = async (url, { push = true } = {}) => {
    try {
      const currentLanguage = document.documentElement.getAttribute('data-page-lang') || languageForDocsPath(window.location.pathname);
      const nextLanguage = languageForDocsPath(url.pathname);
      const languageSwitch = nextLanguage !== currentLanguage;
      const windowScroll = { x: window.scrollX, y: window.scrollY };
      const sidebarState = languageSwitch ? captureSidebarState() : null;

      const response = await fetch(url.pathname + url.search, { credentials: 'same-origin' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const nextDocument = new DOMParser().parseFromString(html, 'text/html');
      const nextArticle = nextDocument.querySelector('.docs-content');
      const nextToc = nextDocument.querySelector('.docs-toc');
      const article = document.querySelector('.docs-content');
      if (!nextArticle || !article || !layout) throw new Error('docs page incomplete');

      if (languageSwitch) {
        replaceIfPresent('.skip-link', nextDocument);
        replaceIfPresent('.site-header', nextDocument);
        replaceIfPresent('.docs-sidebar', nextDocument);
        replaceIfPresent('.site-footer', nextDocument);
        document.documentElement.setAttribute('lang', nextDocument.documentElement.getAttribute('lang') || nextLanguage);
        document.documentElement.setAttribute('data-page-lang', nextLanguage);
        const counterpart = nextDocument.documentElement.getAttribute('data-language-counterpart');
        if (counterpart) document.documentElement.setAttribute('data-language-counterpart', counterpart);
      }

      article.replaceWith(document.importNode(nextArticle, true));
      const currentToc = document.querySelector('.docs-toc');
      if (currentToc) currentToc.remove();
      if (nextToc) layout.append(document.importNode(nextToc, true));
      layout.classList.toggle('has-toc', Boolean(nextToc));

      document.title = nextDocument.title;
      if (languageSwitch) restoreSidebarState(sidebarState);

      if (push) {
        const state = { docsPath: url.pathname };
        if (languageSwitch) history.replaceState(state, '', url.pathname + url.search + url.hash);
        else history.pushState(state, '', url.pathname + url.search + url.hash);
      }

      markActiveLink(url.pathname);
      applyTheme();

      if (languageSwitch) {
        window.scrollTo(windowScroll.x, windowScroll.y);
      } else if (url.hash) {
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
