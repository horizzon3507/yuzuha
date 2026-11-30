const docsNavigation = document.querySelector('.docs-sidebar details');

if (docsNavigation && window.matchMedia('(max-width: 900px)').matches) {
  docsNavigation.removeAttribute('open');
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
