const languageSelector = document.querySelector('#language-select');
languageSelector.value = document.documentElement.lang;
languageSelector.addEventListener('change', () => {
  const english = document.documentElement.lang === 'en';
  const base = english ? new URL('../', location.href) : new URL('./', location.href);
  const target = new URL(languageSelector.value === 'en' ? 'en/index.html' : 'index.html', base);
  target.hash = location.hash;
  location.assign(target);
});
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
