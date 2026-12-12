(() => {
  const controls = document.querySelector('.languages');
  const phrases = [...document.querySelectorAll('[data-fr]')].map(node => [node, node.textContent]);
  const regions = [...document.querySelectorAll('[data-fr-label]')].map(node => [node, node.getAttribute('aria-label')]);
  const nav = document.querySelector('.masthead nav');

  function setLanguage(code) {
    const french = code === 'fr';
    document.documentElement.lang = french ? 'fr' : 'en';
    for (const [node, english] of phrases) node.textContent = french ? node.dataset.fr : english;
    for (const [node, english] of regions) node.setAttribute('aria-label', french ? node.dataset.frLabel : english);
    nav.setAttribute('aria-label', french ? 'Navigation principale' : 'Main navigation');
    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang));
    }
  }

  let saved;
  try { saved = localStorage.getItem('woodland-language'); } catch {}
  setLanguage(saved);
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    setLanguage(button.lang);
    try { localStorage.setItem('woodland-language', button.lang); } catch {}
  });
})();
