/* Pages without the tracker. Open a linked summary and keep the place when the language changes. */
(() => {
  'use strict';
  const language = document.getElementById('language');
  const counterpart = language ? language.getAttribute('href').split(/[?#]/)[0] : '';
  const find = hash => hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  function sync() {
    const target = find(location.hash);
    if (target && target.tagName === 'DETAILS') target.open = true;
    if (language) language.setAttribute('href', counterpart + (target ? location.hash : ''));
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    const target = link && find(link.hash);
    if (target && target.tagName === 'DETAILS') target.open = true;
  });
  for (const summary of document.querySelectorAll('.reportBrief')) {
    summary.addEventListener('toggle', () => {
      if (location.protocol === 'file:') return;
      const hash = '#' + summary.id;
      if (!summary.open && location.hash !== hash) return;
      history.replaceState(null, '', location.pathname + location.search + (summary.open ? hash : '#reports'));
      sync();
    });
  }
  addEventListener('hashchange', sync);
  sync();
})();
