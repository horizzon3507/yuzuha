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
      button.textContent = 'Copiado';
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
      button.textContent = 'Copiado';
      button.classList.add('copied');
    }

    window.setTimeout(() => {
      button.textContent = originalLabel;
      button.classList.remove('copied');
    }, 1600);
  });
}
