(() => {
  const controls = document.querySelector('.languages');
  const nav = document.querySelector('.masthead nav');
  const photo = document.querySelector('figure img');
  const englishAlt = photo.alt;

  function setLanguage(code) {
    const lang = code === 'fr' ? 'fr' : 'en';
    document.documentElement.lang = lang;
    nav.setAttribute('aria-label', lang === 'fr' ? 'Navigation principale' : 'Main navigation');
    photo.alt = lang === 'fr' ? 'Ma photo de profil à 16 ans' : englishAlt;
    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.lang === lang));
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
