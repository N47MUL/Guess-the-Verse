/* Global back button: history back inside the app, Home as fallback, asks before leaving a running quiz */
(function () {
  'use strict';
  const btn = document.getElementById('back-btn'), txt = document.getElementById('back-txt');
  if (!btn) return;
  const isHome = (h) => h === '' || h === '#' || h === '#/';
  const isRun = (h) => h === '#/play' || h === '#/results';
  let prev = '', steps = 0;                       // steps = in-app navigations since load (history.back is safe only if > 0)
  const label = () => { try { txt.textContent = GTV.UI.T('common.back'); } catch (e) { /* i18n not ready */ } };
  const sync = () => { btn.hidden = isHome(location.hash); label(); };
  window.addEventListener('hashchange', (e) => { prev = new URL(e.oldURL).hash; steps++; sync(); });
  try { I18N.on(label); } catch (e) { /* optional */ }
  btn.addEventListener('click', () => {
    const quit = document.querySelector('#app [data-act="quit"]');
    if (quit && location.hash === '#/play') { quit.click(); return; }   // running quiz: use its own confirm dialog
    if (steps > 0 && !isRun(prev) && !isRun(location.hash)) history.back();
    else location.hash = '#/';
  });
  sync();
})();
