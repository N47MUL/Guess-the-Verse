/* Guess the Verse - UI & game flow */
(function (G) {
  'use strict';
  const { SURAHS, AR, ENGINE: E, AUDIO, SFX, I18N } = G;
  const T = (k, v) => I18N.T(k, v), N = (x) => I18N.N(x);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const fmtTime = (sec) => N(`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`);
  const nameOf = (n) => SURAHS[n - 1];
  const mean = (o) => esc(I18N.meaning(o));            // verse meaning in the chosen language
  const mcls = () => (I18N.lang === 'en' ? ' en' : '');

  /* ---------- storage & settings ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('gtv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('gtv.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const settings = Object.assign({ reciter: 'shuraim', autoplay: true, sound: true, fx: true, translit: true, mode: 'light' }, store.get('settings', {}));
  const darkNow = () => settings.mode === 'dark' || (settings.mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const applyMode = () => { document.documentElement.dataset.mode = darkNow() ? 'dark' : 'light'; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = darkNow() ? '#0f1a14' : (G.PROG ? G.PROG.themeColor() : m.content); };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (settings.mode === 'system') applyMode(); }); } catch (e) { /* old browser */ }
  const applyFx = () => { applyMode(); document.body.classList.toggle('no-fx', !settings.fx); document.body.classList.toggle('no-tr', settings.translit === false); };
  const saveSettings = () => { store.set('settings', settings); SFX.enabled = settings.sound; applyFx(); };
  SFX.enabled = settings.sound; applyFx();
  const best = store.get('best', {});
  const setBest = (k, v) => { const isNew = v > (best[k] || 0); if (isNew) { best[k] = v; store.set('best', best); } return isNew; };
  const reciterName = () => (AUDIO.RECITERS.find((r) => r.id === settings.reciter) || AUDIO.RECITERS[0]).name;
  const reduced = () => !settings.fx || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- icons ---------- */
  const P = {
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
    palette: '<path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.6-2-.5-1.2.3-2.5 1.7-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
    next: '<path d="M6 17l5-5-5-5M13 17l5-5-5-5"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5zM8 7h8M8 11h6M4 19.5V22h16"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    volume: '<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
    headphones: '<path d="M3 14v-2a9 9 0 0118 0v2M3 14h3v6H4a1 1 0 01-1-1zM21 14h-3v6h2a1 1 0 001-1z"/>',
    sprout: '<path d="M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
    mountain: '<path d="M3 20l6-11 4 6 3-4 5 9z"/>',
    flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 3-7 1 1 1 2 1 3 2-2 2-5 2-8z"/>',
    shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z"/>',
    logout: '<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',
    layers: '<path d="M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/>',
    again: '<path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5"/>',
    music: '<path d="M9 18V5l12-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM21 16a3 3 0 11-6 0 3 3 0 016 0z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5" stroke-width="3"/>',
    cross: '<path d="M5 5l14 14M19 5L5 19" stroke-width="3"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    wifi: '<path d="M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01M2 9a15 15 0 0120 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    quote: '<path d="M4 6h16M4 12h10M4 18h16"/>',
    speaker: '<path d="M11 5L6 9H2v6h4l5 4z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.2c-.4-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2.1-.4-2.5-1.2M12 6.5V8M12 16v1.5"/>',
    bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    palette: '<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8c-2-4-6-3-5 0 .5 1 3 1 5 0zM12 8c2-4 6-3 5 0-.5 1-3 1-5 0z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>',
    puzzle: '<path d="M10 4a2 2 0 114 0v2h4v4h-2a2 2 0 100 4h2v4h-4v-2a2 2 0 10-4 0v2H6v-4h2a2 2 0 100-4H6V6h4z"/>',
    star: '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z"/>',
    half: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 010 18z" fill="currentColor"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    juz: '<path d="M6 3h12v18l-6-4-6 4z"/><path d="M9.5 8h5M9.5 11.5h5"/>',
    brain: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3V4z"/><path d="M9 9h1M14 9h1M9 14h1M14 14h1"/>',
    duel: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 5.5 2 5.5 5.5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.7 2.4 2.5 4 2.5s3-.8 4-2.5M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/>',
  };
  const ic = (n, extra = '') => `<svg class="i i-${n} ${extra}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const ICON = {
    play: '<svg class="i fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg class="i fill" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
    star: '<svg class="i fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z"/></svg>',
    flame: '<svg class="i fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 3-7 1 1 1 2 1 3 2-2 2-5 2-8z"/></svg>',
    half: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/></svg>',
    check: ic('check'), cross: ic('cross'), arrow: ic('arrow'), home: ic('home'), bolt: ic('bolt'),
  };
  const STAR8 = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><polygon points="24.0,2.0 29.1,11.8 39.6,8.4 36.2,18.9 46.0,24.0 36.2,29.1 39.6,39.6 29.1,36.2 24.0,46.0 18.9,36.2 8.4,39.6 11.8,29.1 2.0,24.0 11.8,18.9 8.4,8.4 18.9,11.8" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></g><circle cx="24" cy="24" r="5" fill="#fff" fill-opacity=".55"/></svg>';   // 8-point khatam star
  const CRESCENT = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M31 6a19 19 0 1 0 0 36 15 15 0 1 1 0-36z"/><polygon fill="currentColor" points="37,15 38.8,19.6 43.6,19.8 39.8,22.8 41.1,27.5 37,24.8 32.9,27.5 34.2,22.8 30.4,19.8 35.2,19.6"/></svg>';

  /* ---------- decorative floating shapes ---------- */
  const COLORS = ['var(--green-2)', 'var(--green)', '#8fdcf0', '#f6d57a', '#c4b9f7', '#ffb3a7'];
  function buildBgFx() {
    const box = h('<div class="bg-fx" aria-hidden="true"></div>');
    for (let i = 0; i < 12; i++) {
      const s = 18 + Math.round(Math.random() * 30);
      const el = h(`<i style="--s:${s}px;--x:${Math.round(Math.random() * 96)}%;--c:${COLORS[i % COLORS.length]};--d:${22 + Math.random() * 20}s;--dl:${-Math.random() * 40}s;--rot:${18 + Math.random() * 24}s">${i % 4 === 3 ? CRESCENT : STAR8}</i>`);
      box.append(el);
    }
    document.body.prepend(box);
  }
  buildBgFx();

  /* ---------- shell ---------- */
  const app = $('#app');
  let cleanup = null;           // called when leaving the current view
  function setView(node, navKey) {
    if (cleanup) { cleanup(); cleanup = null; }
    AUDIO.stop();
    app.replaceChildren(node);
    node.classList.add('page-in');
    window.scrollTo(0, 0);
    $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === navKey)); $$('.nav-group').forEach((g) => g.classList.toggle('has-active', g.hasAttribute('data-fun') ? NAV_ADV.includes(navKey) : NAV_PLAY.includes(navKey) && !NAV_ADV.includes(navKey)));
    document.body.dataset.view = navKey || ''; document.body.classList.remove('kids');
    updateLangLock();
  }
  function toast(msg) {
    const t = h(`<div class="toast" role="status">${esc(msg)}</div>`); document.body.append(t);
    requestAnimationFrame(() => t.classList.add('show')); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3200);
  }
  function modal(html, { cls = '', onClose } = {}) {
    const wrap = h(`<div class="modal-back"><div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div></div>`);
    const close = () => { wrap.classList.remove('show'); setTimeout(() => wrap.remove(), 200); document.removeEventListener('keydown', onKey); if (onClose) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    document.body.append(wrap); requestAnimationFrame(() => wrap.classList.add('show'));
    return { el: wrap, close, $: (s) => $(s, wrap) };
  }

  /* ---------- static chrome (header/footer) translations ---------- */
  /* navigation: every section, grouped. NAV_META: key -> [icon, colour] */
  const NAV_META = { home: ['home', '#2fa36b'], daily: ['calendar', '#e0574a'], general: ['target', '#2a8fcb'], next: ['next', '#6f5fd6'], match: ['trophy', '#d08a0c'], jackpot: ['bolt', '#e0574a'], surah: ['book', 'var(--green)'], complete: ['puzzle', '#d9468f'], order: ['shuffle', '#2a8fcb'], vnum: ['hash', '#d08a0c'], makki: ['globe', '#1f9a8a'], facts: ['bulb', '#e08a1a'], fillaudio: ['headphones', '#6f5fd6'], listen: ['speaker', '#d9468f'], stories: ['book', '#8a5cc2'], review: ['again', '#2a8fcb'], practice: ['star', '#f2800f'], profile: ['user', 'var(--green)'], shop: ['bag', '#d9468f'], about: ['info', '#6f5fd6'], play: ['play', '#2a8fcb'], learn: ['layers', '#2a8fcb'], juz: ['juz', '#d08a0c'], memo: ['brain', '#d9468f'], duel: ['duel', '#e0574a'], kids: ['smile', '#e08a1a'],
    detective: ['chart', '#6f5fd6'], escape: ['lock', '#e0574a'], boss: ['crown', '#d08a0c'], treasure: ['globe', '#1f9a8a'], garden: ['sparkles', '#2fa36b'], chain: ['layers', '#8a5cc2'], cloud: ['sparkles', '#2a8fcb'],
    tf: ['target', '#2a8fcb'], speaker: ['smile', '#d9468f'], meaning: ['brain', '#e08a1a'], puzzle: ['puzzle', '#d9468f'], timeline: ['layers', '#6f5fd6'], speed: ['bolt', '#e0574a'], story: ['calendar', '#1f9a8a'] };
  const NAV_LABEL = (k) => (['order', 'vnum', 'makki', 'facts', 'fillaudio', 'listen', 'stories', 'learn', 'juz', 'memo', 'duel', 'kids'].includes(k) ? T('m.' + k + '.title') : NAV_ADV.includes(k) ? T('m.adv.' + k + '.title') : T('nav.' + k));
  const NAV_ADVENTURES = ['detective', 'escape', 'boss', 'treasure', 'garden', 'chain', 'cloud'], NAV_QUIZ_TYPES = ['tf', 'meaning', 'puzzle', 'speed'], NAV_ADV = NAV_ADVENTURES.concat(NAV_QUIZ_TYPES);
  const NAV_PLAY = ['general', 'next', 'match', 'jackpot', 'surah', 'complete', 'order', 'vnum', 'makki', 'facts', 'fillaudio', 'listen', 'stories', 'learn', 'juz', 'memo', 'duel', 'kids', 'review'].concat(NAV_ADV);
  const navLink = (k) => `<a href="#/${k === 'home' ? '' : k}" data-nav="${k}" style="--nc:${NAV_META[k][1]}">${ic(NAV_META[k][0])}<span>${esc(NAV_LABEL(k))}</span></a>`;
  function buildNav() {
    const nav = $('#nav'); if (!nav) return;
    const active = document.body.dataset.view || '';
    nav.innerHTML = `${navLink('home')}${navLink('daily')}${navLink('practice')}
      <div class="nav-group"><button type="button" class="nav-btn" id="nav-play" aria-expanded="false" aria-haspopup="true" style="--nc:${NAV_META.play[1]}">${ic('play')}<span>${esc(T('nav.play'))}</span>${ic('arrow', 'caret')}</button>
        <div class="nav-panel" id="nav-panel">${NAV_PLAY.filter((k) => !NAV_ADV.includes(k)).map(navLink).join('')}</div></div>
      <div class="nav-group" data-fun><button type="button" class="nav-btn" id="nav-fun" aria-expanded="false" aria-haspopup="true" style="--nc:#d9468f">${ic('sparkles')}<span>${esc(T('nav.fun'))}</span>${ic('arrow', 'caret')}</button>
        <div class="nav-panel" id="nav-fun-panel">
          <h4 class="nav-sec">${ic('puzzle')} ${esc(T('adv.home.quizzes'))}</h4>${NAV_QUIZ_TYPES.map(navLink).join('')}
          <h4 class="nav-sec">${ic('sparkles')} ${esc(T('adv.home.adventures'))}</h4>${NAV_ADVENTURES.map(navLink).join('')}</div></div>
      ${navLink('shop')}${navLink('about')}`;
    $$('.nav a').forEach((a) => { a.title = NAV_LABEL(a.dataset.nav); a.classList.toggle('active', a.dataset.nav === active); a.addEventListener('click', () => { document.body.classList.remove('nav-open'); closeNavGroups(); }); });
    $$('.nav-btn', nav).forEach((btn) => { btn.onclick = (e) => { e.stopPropagation(); const g = btn.parentElement, o = !g.classList.contains('open'); closeNavGroups(); g.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); }; });
    $$('.nav-group', nav).forEach((g) => g.classList.toggle('has-active', g.hasAttribute('data-fun') ? NAV_ADV.includes(active) : NAV_PLAY.includes(active) && !NAV_ADV.includes(active)));
  }
  function closeNavGroups() { $$('.nav-group.open').forEach((g) => { g.classList.remove('open'); g.querySelector('.nav-btn').setAttribute('aria-expanded', 'false'); }); }
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav-group')) closeNavGroups(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNavGroups(); });
  function applyStatic() {
    $$('[data-i18n]').forEach((el) => { el.textContent = T(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = T(el.dataset.i18nHtml); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', T(el.dataset.i18nAria)); });
    buildNav();
    document.title = T('doc.title');
    const md = $('meta[name="description"]'); if (md) md.content = T('doc.desc');
    $$('.lang button').forEach((b) => b.classList.toggle('on', b.dataset.lang === I18N.lang));
  }
  function updateLangLock() {
    const locked = document.body.dataset.view === 'play';
    const box = $('#lang'); if (!box) return;
    box.classList.toggle('locked', locked); box.title = locked ? T('lang.locked') : '';
    $$('button', box).forEach((b) => { b.disabled = locked; });
  }
  $('#btn-settings').insertAdjacentHTML('afterbegin', ic('gear'));
  $('#nav-toggle').insertAdjacentHTML('afterbegin', ic('menu'));
  $('#lang').insertAdjacentHTML('afterbegin', ic('globe'));
  $('#lang').addEventListener('click', (e) => { const b = e.target.closest('button[data-lang]'); if (b && !b.disabled) { SFX.click(); I18N.set(b.dataset.lang); } });

  /* ---------- reciter select ---------- */
  const reciterSelect = (id = 'reciter') => `<label class="field"><span>${ic('headphones')} ${T('common.reciter')}</span><select id="${id}">${AUDIO.RECITERS.map((r) => `<option value="${r.id}" ${r.id === settings.reciter ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>`;
  function bindReciter(root, id = 'reciter') { const s = $('#' + id, root); if (s) s.onchange = () => { settings.reciter = s.value; saveSettings(); }; }

  function openSettings() {
    const m = modal(`<h2>${ic('gear')} ${T('settings')}</h2>
      ${reciterSelect('set-reciter')}
      <button class="btn small" id="preview">${ICON.play} ${T('set.preview')}</button>
      <label class="switch"><input type="checkbox" id="set-auto" ${settings.autoplay ? 'checked' : ''}>${ic('volume')}<span>${T('set.auto')}</span></label>
      <label class="switch"><input type="checkbox" id="set-sfx" ${settings.sound ? 'checked' : ''}>${ic('music')}<span>${T('set.sfx')}</span></label>
      <label class="switch"><input type="checkbox" id="set-fx" ${settings.fx ? 'checked' : ''}>${ic('sparkles')}<span>${T('set.fx')}</span></label>
      <label class="field"><span>${ic('moon')} ${T('set.mode')}</span><select id="set-mode">${['light', 'dark', 'system'].map((k) => `<option value="${k}" ${settings.mode === k ? 'selected' : ''}>${T('set.mode.' + k)}</option>`).join('')}</select></label>
      <label class="switch"><input type="checkbox" id="set-tr" ${trOn() ? 'checked' : ''}>${ic('book')}<span>${T('set.tr')}</span></label>
      <p class="muted small">${T('set.note')}</p>
      <div class="row end"><button class="btn primary" data-close>${ic('check')} ${T('common.done')}</button></div>`, { onClose: () => AUDIO.stop() });
    bindReciter(m.el, 'set-reciter');
    $('#preview', m.el).onclick = () => { AUDIO.play(1, 2, settings.reciter); };
    $('#set-auto', m.el).onchange = (e) => { settings.autoplay = e.target.checked; saveSettings(); };
    $('#set-sfx', m.el).onchange = (e) => { settings.sound = e.target.checked; saveSettings(); SFX.click(); };
    $('#set-tr', m.el).onchange = (e) => { settings.translit = e.target.checked; saveSettings(); document.body.classList.toggle('no-tr', !settings.translit); if (settings.translit) { trLoad(); } };
    $('#set-mode', m.el).onchange = (e) => { settings.mode = e.target.value; saveSettings(); };
    $('#set-fx', m.el).onchange = (e) => { settings.fx = e.target.checked; saveSettings(); };
  }
  $('#btn-settings').onclick = openSettings;

  /* ---------- quick theme picker (header palette button) ---------- */
  const THEMES = ['ocean', 'mint', 'sunset', 'lavender', 'gold', 'mono'];
  $('#btn-theme').insertAdjacentHTML('afterbegin', ic('palette'));
  let themePop = null;
  const closeTheme = () => { if (!themePop) return; themePop.remove(); themePop = null; $('#btn-theme').setAttribute('aria-expanded', 'false'); document.removeEventListener('click', onThemeDoc, true); document.removeEventListener('keydown', onThemeKey); };
  const onThemeDoc = (e) => { if (themePop && !themePop.contains(e.target) && !e.target.closest('#btn-theme')) closeTheme(); };
  const onThemeKey = (e) => { if (e.key === 'Escape') { closeTheme(); $('#btn-theme').focus(); } };
  function openTheme() {
    if (themePop) { closeTheme(); return; }
    const cur = PR.st.eq.theme, dark = darkNow();
    themePop = h(`<div class="theme-pop" role="dialog" aria-label="${esc(T('theme.title'))}"><b>${T('theme.title')}</b>
      <div class="theme-grid">${THEMES.map((id) => `<button type="button" class="theme-opt ${id === cur ? 'on' : ''}" data-theme-id="${id}" aria-pressed="${id === cur}"><span class="swatch theme-${id}"><i></i><i></i><i></i></span><span>${T('theme.' + id)}</span></button>`).join('')}</div>
      <button type="button" class="theme-mode" data-theme-mode aria-pressed="${dark}">${ic('moon')} <span>${T(dark ? 'set.mode.dark' : 'set.mode.light')}</span><i class="tg"></i></button></div>`);
    document.body.append(themePop); $('#btn-theme').setAttribute('aria-expanded', 'true');
    themePop.addEventListener('click', (e) => {
      const t = e.target.closest('[data-theme-id]'), m = e.target.closest('[data-theme-mode]');
      if (t) { PR.equip('theme', t.dataset.themeId); SFX.click(); applyMode(); $$('.theme-opt', themePop).forEach((b) => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
      if (m) { settings.mode = darkNow() ? 'light' : 'dark'; saveSettings(); SFX.click(); closeTheme(); openTheme(); }
    });
    setTimeout(() => { document.addEventListener('click', onThemeDoc, true); document.addEventListener('keydown', onThemeKey); }, 0);
    const f = $('.theme-opt.on', themePop); if (f) f.focus();
  }
  $('#btn-theme').onclick = openTheme;

  /* ---------- HOME ---------- */
  function modeCard({ href, cls, icon, k, bestKey, foot }) {
    const b = best[bestKey];
    return `<a class="mode-card ${cls}" href="${href}">
      <div class="mc-art">${(G.CARDART && G.CARDART(k)) || ic(icon)}</div>
      <div class="mc-body"><span class="mc-tag">${T(`m.${k}.tag`)}</span><h3>${T(`m.${k}.title`)}</h3><p>${T(`m.${k}.sub`)}</p>
      <div class="mc-foot"><span class="mc-best">${foot != null ? foot : b ? `${T('mode.best')}<b>${N(b)}</b>` : T('mode.new')}</span><span class="mc-go">${T('mode.play')} ${ICON.arrow}</span></div></div></a>`;
  }
  const PR = G.PROG;
  function dailyBanner() {
    const d = PR.dailyStatus();
    const streak = `<span class="dstreak${d.streak ? '' : ' none'}">${ICON.flame}<b>${N(d.streak)}</b><small>${T('daily.streak')}</small></span>`;
    const act = d.done
      ? `<span class="daily-done">${ic('check')} ${T('daily.done', { c: N(d.result.correct), t: N(d.result.total) })}</span><a class="btn ghost" href="#/daily">${ic('chart')} ${T('daily.view')}</a>`
      : `<a class="btn primary big" href="#/daily">${ICON.play} ${T('daily.start')}</a>`;
    return `<section class="daily-hero${d.done ? ' is-done' : ''}"><div class="dh-art">${ic('calendar')}</div>
      <div class="dh-body"><span class="mc-tag">${T('daily.tag')}</span><h2>${T('daily.title')}</h2><p>${T(d.done ? 'daily.sub.done' : d.atRisk ? 'daily.sub.risk' : 'daily.sub')}</p></div>
      <div class="dh-side">${streak}<div class="dh-act">${act}</div></div></section>`;
  }
  const orbit = [['6%', '14%', 34, 'var(--green-2)', 7, 28], ['88%', '10%', 26, '#8fdcf0', 8, 22], ['14%', '70%', 22, '#f6d57a', 6, 34], ['82%', '66%', 38, '#c4b9f7', 9, 30], ['50%', '2%', 18, '#ffb3a7', 5, 26]];
  /* Home: app-style dashboard (greeting, level, streak, daily goal, Continue) + category tabs over compact mode tiles */
  const HOME_TILES = [ // [key, icon, category, isAdventureKey]
    ['general', 'target', 'quiz'], ['next', 'next', 'quiz'], ['match', 'trophy', 'quiz'], ['jackpot', 'bolt', 'quiz'], ['surah', 'book', 'quiz'],
    ['order', 'shuffle', 'quiz'], ['vnum', 'hash', 'quiz'], ['makki', 'globe', 'quiz'], ['facts', 'bulb', 'quiz'], ['fillaudio', 'headphones', 'quiz'], ['listen', 'speaker', 'quiz'], ['complete', 'puzzle', 'quiz'], ['duel', 'duel', 'quiz'],
    ['tf', 'target', 'fun', 1], ['meaning', 'brain', 'fun', 1], ['puzzle', 'puzzle', 'fun', 1], ['speed', 'bolt', 'fun', 1],
    ['detective', 'chart', 'fun', 1], ['escape', 'lock', 'fun', 1], ['boss', 'crown', 'fun', 1], ['treasure', 'globe', 'fun', 1], ['garden', 'sparkles', 'fun', 1], ['chain', 'layers', 'fun', 1], ['cloud', 'sparkles', 'fun', 1],
    ['learn', 'layers', 'learn'], ['juz', 'juz', 'learn'], ['memo', 'brain', 'learn'], ['stories', 'book', 'learn'], ['kids', 'smile', 'learn'], ['review', 'again', 'learn'],
    ['profile', 'chart', 'me'], ['shop', 'bag', 'me']];
  const HOME_TABS = [['all', 'layers', 'dash.all'], ['quiz', 'target', 'nav.play'], ['fun', 'sparkles', 'nav.fun'], ['learn', 'cap', 'home.s3'], ['me', 'user', 'dash.me']];
  const tileKey = (k, adv) => (adv ? 'adv.' + k : k);
  const lastRoute = () => { try { return localStorage.getItem('gtv.last') || ''; } catch (e) { return ''; } };
  function homeTile([k, icon, cat, adv]) {
    const base = { href: '#/' + k, cls: 'm-' + (adv ? 'adv m-adv-' : '') + k, icon, k: tileKey(k, adv), bestKey: adv ? 'adv_' + k : k };
    if (k === 'learn') base.foot = T('learn.known', { n: Object.keys(PR.st.learn).length });
    if (k === 'memo') base.foot = PR.memDue().length ? T('memo.due', { n: PR.memDue().length }) : null;
    if (k === 'review') base.foot = PR.mistakes().length ? T('review.count', { n: PR.mistakes().length }) : T('review.none');
    if (k === 'profile') base.foot = `${T('lvl')} <b>${N(PR.levelInfo().level)}</b> · ${GTV.TITLES.titleOf(PR.levelInfo().level, I18N.lang)}`;
    if (k === 'shop') base.foot = `${ic('coin')} <b>${N(PR.st.coins)}</b>`;
    if (k === 'duel') delete base.bestKey;
    if (adv && !G.ADVART) return '';
    return `<div class="ht" data-cat="${cat}">${modeCard(base)}</div>`;
  }
  function dashboard() {
    const d = PR.dailyStatus(), li = PR.levelInfo(), hr = new Date().getHours(), nm = (PR.st.name || '').trim();
    const gk = hr < 5 ? 'night' : hr < 12 ? 'morning' : hr < 17 ? 'noon' : hr < 20 ? 'evening' : 'night';
    const hi = `${T('dash.' + gk)}${nm ? ', ' + esc(nm) : ''}`;
    const last = lastRoute().replace('#/', ''), lt = HOME_TILES.find((t) => t[0] === last && t[2] !== 'me');
    const R = 34, C = 2 * Math.PI * R;
    let cont;
    if (lt) cont = { href: '#/' + lt[0], sub: T('dash.cont'), title: T(`m.${tileKey(lt[0], lt[3])}.title`) };
    else if (!d.done) cont = { href: '#/daily', sub: T('dash.cont.new'), title: T('daily.title') };
    else cont = { href: '#/general', sub: T('dash.cont.new'), title: T('m.general.title') };
    return `<section class="dash">
      <div class="dash-orbit" aria-hidden="true">${orbit.slice(0, 3).map(([x, y, s, c, dd, r], i) => `<i style="--x:${x};--y:${y};--s:${s}px;--c:${c};--d:${dd}s;--rot:${r}s;--dl:${-i}s">${STAR8}</i>`).join('')}</div>
      <div class="dash-top"><div><p class="dash-hi">${hi} <span class="wave" aria-hidden="true">👋</span></p><p class="dash-sub">${T('home.eyebrow')}</p></div>
        <a class="dash-lvl" href="#/profile" title="${esc(T('m.profile.title'))}"><b>${N(li.level)}</b><small>${T('lvl.short')}</small></a></div>
      <div class="dash-xp" role="img" aria-label="${esc(T('lvl'))} ${li.level}: ${li.pct}%"><span style="--w:${li.pct}%"></span><small>${N(li.into)} / ${N(li.need)} XP</small></div>
      <div class="dash-stats">
        <a class="dgoal${d.done ? ' done' : ''}" href="#/daily"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${R}" class="rt"/><circle cx="40" cy="40" r="${R}" class="rf" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${d.done ? 0 : C.toFixed(1)}"/></svg><span class="gi">${ic(d.done ? 'check' : 'calendar')}</span>
          <span class="gt"><b>${T('daily.title')}</b><small>${d.done ? T('daily.done', { c: N(d.result.correct), t: N(d.result.total) }) : T('dash.goal0')}</small></span></a>
        <div class="dstreak2${d.streak ? '' : ' none'}">${ICON.flame}<b>${N(d.streak)}</b><small>${T('daily.streak')}</small></div>
        <a class="dcoin" href="#/shop">${ic('coin')}<b>${N(PR.st.coins)}</b><small>${T('coins')}</small></a>
      </div>
      <a class="btn primary big dash-cont" href="${cont.href}">${ICON.play}<span class="dc-t"><small>${cont.sub}</small><b>${cont.title}</b></span>${ICON.arrow}</a>
    </section>`;
  }
  function viewHome() {
    let tab = 'quiz'; try { tab = sessionStorage.getItem('gtv.hometab') || 'quiz'; } catch (e) { /* ignore */ }
    if (!HOME_TABS.some((t) => t[0] === tab)) tab = 'quiz';
    const v = h(`<div class="home">
      ${dashboard()}
      <section class="modes">
        <div class="home-tabs" role="tablist">${HOME_TABS.map(([id, icon, key]) => `<button type="button" role="tab" class="htab" data-tab="${id}" aria-selected="${id === tab}">${ic(icon)}<span>${T(key)}</span></button>`).join('')}</div>
        <div class="mode-grid mini home-tiles" data-tab="${tab}">${HOME_TILES.map(homeTile).join('')}</div>
      </section>
      <section class="how">
        <h2 class="sec-title">${ic('bulb')} ${T('how.title')}</h2>
        <ol class="steps">
          <li><span class="si">${ic('eye')}</span><b>${T('how.1.b')}</b><span class="t">${T('how.1.s')}</span></li>
          <li><span class="si">${ic('clock')}</span><b>${T('how.2.b')}</b><span class="t">${T('how.2.s')}</span></li>
          <li><span class="si">${ic('cap')}</span><b>${T('how.3.b')}</b><span class="t">${T('how.3.s')}</span></li>
        </ol>
      </section>
    </div>`);
    const grid = $('.home-tiles', v);
    v.addEventListener('click', (e) => { const b = e.target.closest('.htab'); if (!b) return; tab = b.dataset.tab; grid.dataset.tab = tab; $$('.htab', v).forEach((x) => x.setAttribute('aria-selected', x === b)); try { sessionStorage.setItem('gtv.hometab', tab); } catch (er) { /* ignore */ } SFX.click(); });
    setView(v, 'home');
  }

  /* ---------- ABOUT ---------- */
  const FEATS = [['target', 'var(--green)'], ['next', '#2a8fcb'], ['trophy', '#d08a0c'], ['bolt', '#e0574a'], ['book', '#6f5fd6'], ['globe', 'var(--green)'], ['headphones', '#2a8fcb'], ['sparkles', '#d08a0c'], ['layers', '#6f5fd6']];
  function viewAbout() {
    const v = h(`<div class="about">
      <div class="card"><p class="eyebrow">${ic('info')} ${T('about.eyebrow')}</p><h1>${T('about.title')}</h1><p class="lead">${T('about.lead')}</p>
        <h3>${ic('award')} ${T('about.feat')}</h3>
        <div class="feat-grid">${FEATS.map(([i, c], n) => `<div class="feat" style="--acc:${c}"><span class="fi">${ic(i)}</span><div><b>${T(`f.${n + 1}.t`)}</b><span class="t">${T(`f.${n + 1}.s`)}</span></div></div>`).join('')}</div></div>
      <div class="card dev"><img class="avatar" src="img/developer.jpg" width="360" height="360" alt="Nazmul Islam Nasir" loading="lazy"><div><p class="eyebrow">${ic('code')} ${T('about.dev')}</p><h3>Nazmul Islam Nasir</h3>
        <p>${ic('cap')} <span>${T('about.role')}</span></p></div></div>
      <div class="card credits"><h3>${ic('info')} ${T('about.credits')}</h3><p>${T('foot.1')}</p><p class="small">${T('foot.2')}</p><p class="small">${T('foot.3')}</p></div>
      <div class="row center"><a class="btn primary big" href="#/general">${ICON.play} ${T('home.start')}</a><a class="btn big ghost" href="#/">${ICON.home} ${T('nav.home')}</a></div>
    </div>`);
    setView(v, 'about');
  }

  /* ---------- SETUP helpers ---------- */
  function chipGroup(name, items, selected) {
    return `<div class="chip-group" data-name="${name}">${items.map(([val, label, sub, icon]) => `<button type="button" class="chip ${String(val) === String(selected) ? 'on' : ''}" data-val="${val}">${icon ? ic(icon) : ''}<b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
  }
  const readChips = (root, name) => { const on = $(`.chip-group[data-name="${name}"] .chip.on`, root); return on ? on.dataset.val : null; };
  function bindChips(root) { $$('.chip-group', root).forEach((g) => g.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c) return; $$('.chip', g).forEach((x) => x.classList.toggle('on', x === c)); SFX.click(); })); }
  const DIFF_ICON = { easy: 'sprout', medium: 'mountain', hard: 'flame', mixed: 'shuffle' };
  const diffChips = (key, withMixed, sel) => chipGroup('diff', ['easy', 'medium', 'hard'].concat(withMixed ? ['mixed'] : []).map((d) => [d, T('diff.' + d), T(`${key}.${d}`), DIFF_ICON[d]]), sel);
  const timeChips = (vals, sel) => chipGroup('time', vals.map((s) => [s, T('sec', { n: s }), '', 'clock']), sel);
  const countChips = (vals, sel) => chipGroup('count', vals.map((c) => [c, N(c), '', 'hash']), sel);

  function viewGeneral() {
    const v = h(`<div class="setup card">
      <p class="eyebrow">${ic('target')} ${T('g.eyebrow')}</p><h1>${T('m.general.title')}</h1>
      <p class="lead">${T('g.lead')}</p>
      <div class="setup-grid">
        <div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('g', true, 'mixed')}</div>
        <div><h3>${ic('clock')} ${T('common.time')}</h3>${timeChips([10, 15, 20], 15)}<p class="muted small">${T('common.timeNote')}</p></div>
        <div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([10, 15, 20], 10)}</div>
        <div>${reciterSelect()}</div>
      </div>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('g.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div>
    </div>`);
    setView(v, 'general'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => {
      const diff = readChips(v, 'diff'), time = +readChips(v, 'time'), count = +readChips(v, 'count');
      startSession({ mode: 'general', icon: 'target', labelKey: 'm.general.title', bestKey: 'general', rounds: [{ questions: E.generalQuiz(diff, count, time), mult: 1, lifelines: 2 }] });
    };
  }

  function viewNext() {
    const v = h(`<div class="setup card">
      <p class="eyebrow">${ic('sparkles')} ${T('n.eyebrow')}</p><h1>${T('m.next.title')}</h1>
      <p class="lead">${T('n.lead')}</p>
      <div class="setup-grid">
        <div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('n', true, 'mixed')}</div>
        <div><h3>${ic('clock')} ${T('common.time')}</h3>${timeChips([15, 20, 30], 20)}<p class="muted small">${T('common.timeNote')}</p></div>
        <div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15], 10)}</div>
        <div>${reciterSelect()}</div>
      </div>
      <p class="note">${ic('info')} <span>${T('n.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('n.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div>
    </div>`);
    setView(v, 'next'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => {
      const diff = readChips(v, 'diff'), time = +readChips(v, 'time'), count = +readChips(v, 'count');
      startSession({ mode: 'next', icon: 'next', labelKey: 'm.next.title', bestKey: 'next', rounds: [{ questions: E.nextVerseQuiz(diff, count, time), mult: 1, lifelines: 1 }] });
    };
  }

  function viewMatch() {
    const RI = ['sprout', 'mountain', 'flame', 'award'];
    const v = h(`<div class="setup card">
      <p class="eyebrow">${ic('trophy')} ${T('mt.eyebrow')}</p><h1>${T('m.match.title')}</h1>
      <p class="lead">${T('mt.lead')}</p>
      <div class="round-list">${E.MATCH_ROUNDS.map((r, i) => `<div class="round-card r${r.n}"><span class="rn">${ic(RI[i])} ${T('round', { n: r.n })}</span><h3>${T(`r.${r.n}.t`)}</h3><p>${T(`r.${r.n}.b`)}</p><ul><li>${T('r.count', { n: r.count })}</li><li>${T('r.time', { n: r.time })}</li><li>${T('r.mult', { n: N(r.mult) })}</li></ul></div>`).join('')}</div>
      <p class="note">${ic('info')} <span>${T('mt.note')}</span></p>
      <div class="setup-grid one">${reciterSelect()}</div>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('mt.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div>
    </div>`);
    setView(v, 'match'); bindReciter(v);
    $('#go', v).onclick = () => startSession({ mode: 'match', icon: 'trophy', labelKey: 'm.match.title', bestKey: 'match', rounds: E.MATCH_ROUNDS.map((r, i) => ({ n: r.n, icon: RI[i], mult: r.mult, lifelines: 1, intro: true, questions: E.matchRound(r) })) });
  }

  function viewJackpot() {
    const v = h(`<div class="setup card">
      <p class="eyebrow">${ic('bolt')} ${T('j.eyebrow')}</p><h1>${T('m.jackpot.title')}</h1>
      <p class="lead">${T('j.lead')}</p>
      <div class="setup-grid"><div><h3>${ic('clock')} ${T('j.dur')}</h3>${chipGroup('dur', [[120, T('j.2'), '', 'clock'], [180, T('j.3'), '', 'clock']], 120)}</div><div>${reciterSelect()}</div></div>
      <p class="note">${ic('info')} <span>${T('j.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.bolt} ${T('j.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div>
    </div>`);
    setView(v, 'jackpot'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => startJackpot(+readChips(v, 'dur'));
  }

  function viewSurah() {
    const v = h(`<div class="surah-page">
      <div class="card head"><p class="eyebrow">${ic('book')} ${T('s.eyebrow')}</p><h1>${T('s.title')}</h1>
        <p class="lead">${T('s.lead')}</p>
        <input id="q" class="search" type="search" placeholder="${esc(T('s.search'))}" autocomplete="off"></div>
      <div class="surah-grid" id="grid">${SURAHS.map((s) => `<button class="surah-tile" data-n="${s.n}" data-search="${esc((s.n + ' ' + s.en + ' ' + s.ar + ' ' + s.bn + ' ' + G.ENS[s.n - 1] + ' ' + I18N.sName(s.n)).toLowerCase())}"><span class="sn"><i>${N(s.n)}</i></span><span class="sar" lang="ar">${esc(s.ar)}</span><span class="sen">${esc(I18N.sName(s.n))}</span><span class="sinfo">${T('s.info', { n: s.count, t: T('s.' + s.type) })}</span></button>`).join('')}</div>
      <p class="muted center none" id="none" hidden>${T('s.none')}</p></div>`);
    setView(v, 'surah');
    const q = $('#q', v);
    q.oninput = () => { const t = q.value.trim().toLowerCase(); let n = 0; $$('.surah-tile', v).forEach((b) => { const ok = !t || b.dataset.search.includes(t); b.hidden = !ok; if (ok) n++; }); $('#none', v).hidden = n > 0; };
    $('#grid', v).onclick = (e) => { const b = e.target.closest('.surah-tile'); if (b) openSurahSetup(+b.dataset.n); };
  }
  function openSurahSetup(n) {
    const s = nameOf(n);
    const m = modal(`<p class="eyebrow">${ic('book')} ${T('s.modal', { n, c: s.count })}</p><h2><span lang="ar" class="ar-inline">${esc(s.ar)}</span> ${esc(I18N.sName(n))}</h2>
      ${I18N.surahSub(n) ? `<p class="muted">${esc(I18N.surahSub(n))}</p>` : ''}
      <h3>${ic('flame')} ${T('common.diff')}</h3>${chipGroup('diff', ['easy', 'medium', 'hard'].map((d) => [d, T('diff.' + d), T('s.' + d), DIFF_ICON[d]]), 'easy')}
      <h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15, 20], 10)}
      ${reciterSelect('m-reciter')}
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('s.start')}</button><button class="btn ghost" data-close>${T('common.cancel')}</button></div>`, { cls: 'wide' });
    bindChips(m.el); bindReciter(m.el, 'm-reciter');
    $('#go', m.el).onclick = () => {
      const diff = readChips(m.el, 'diff'), count = +readChips(m.el, 'count');
      const qs = E.surahQuiz(n, diff, count); m.close();
      if (!qs.length) { toast(T('s.err')); return; }
      startSession({ mode: 'surah', icon: 'book', labelFn: () => `${I18N.sName(n)} · ${T('diff.' + diff)}`, bestKey: 'surah', surah: n, diff, rounds: [{ questions: qs, mult: 1, lifelines: 2 }] });
    };
  }

  /* ---------- effects ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const CONF = ['var(--green)', 'var(--green-2)', '#f6b93b', '#4fb3e8', '#ff7b6b', '#9b8cf0', '#ffffff'];
  function confetti(n = 70) {
    if (reduced()) return;
    const box = h('<div class="confetti" aria-hidden="true"></div>');
    for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${CONF[i % CONF.length]};animation-delay:${Math.random() * 0.8}s;animation-duration:${2.2 + Math.random() * 2}s;transform:rotate(${Math.random() * 360}deg);width:${rand(7, 12)}px;height:${rand(10, 18)}px`; box.append(s); }
    document.body.append(box); setTimeout(() => box.remove(), 5200);
  }
  function burstAt(el, n = 16) {
    if (reduced() || !el) return;
    const r = el.getBoundingClientRect(), box = h(`<div class="burst" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px" aria-hidden="true"></div>`);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rand(-.2, .2), d = rand(50, 120); box.append(h(`<i style="--c:${CONF[i % CONF.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px"></i>`)); }
    document.body.append(box); setTimeout(() => box.remove(), 900);
  }
  function scorePop(el, text) {
    if (reduced() || !el) return;
    const r = el.getBoundingClientRect(), p = h(`<div class="score-pop" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px">${esc(text)}</div>`);
    document.body.append(p); setTimeout(() => p.remove(), 1200);
  }
  const MILE = { 3: 'streak.3', 5: 'streak.5', 8: 'streak.8', 12: 'streak.12' };
  function streakBanner(n) {
    if (!MILE[n] || reduced()) return;
    const b = h(`<div class="streak-banner" role="status">${ICON.flame}<span>${T('streak.n', { n })} ${T(MILE[n])}</span></div>`);
    document.body.append(b); setTimeout(() => b.remove(), 2000);
  }
  function countTo(el, from, to) {
    if (reduced() || from === to) { el.textContent = N(to); return; }
    const t0 = performance.now(), dur = 600;
    const step = (t) => { const f = Math.min(1, (t - t0) / dur); el.textContent = N(Math.round(from + (to - from) * (1 - Math.pow(1 - f, 3)))); if (f < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const bump = (el) => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

  /* ---------- QUIZ rendering helpers ---------- */
  const arSize = (w) => (w <= 8 ? 'xl' : w <= 16 ? 'lg' : w <= 30 ? 'md' : w <= 55 ? 'sm' : 'xs');
  /* words with U+065E need a font that has that mark (the bundled Amiri Quran subset lacks it) */
  const qm = (w) => (w.includes('\u065e') ? `<span class="qm">${esc(w)}</span>` : esc(w));
  /* English transliteration (data/translit.js) is lazy-loaded the first time it is needed */
  const trOn = () => settings.translit !== false;
  const trFill = (root) => { if (!G.TR) return; (root || document).querySelectorAll('.o-tr[data-trs]:empty').forEach((el) => { const t = G.TR[+el.dataset.trs - 1] && G.TR[+el.dataset.trs - 1][+el.dataset.tra - 1]; if (t) el.textContent = t; }); };
  let trLoading = false;
  G.trReady = () => trFill();
  const trLoad = () => { if (G.TR || trLoading) return; trLoading = true; const sc = document.createElement('script'); sc.src = 'data/translit.js'; sc.onerror = () => { trLoading = false; }; document.head.appendChild(sc); };
  const trLine = (s, a, cls = '') => { if (!trOn() || !s || !a) return ''; trLoad(); const t = G.TR && G.TR[s - 1][a - 1]; return `<span class="o-tr ${cls}" lang="en" dir="ltr" data-trs="${s}" data-tra="${a}">${t ? esc(t) : ''}</span>`; };
  const arText = (t) => t.split(' ').map(qm).join(' ');
  const arWords = (t) => t.split(/\s+/).filter(Boolean).map((w, i) => `<span class="w${w.includes('\u065e') ? ' qm' : ''}" style="--wi:${Math.min(i, 14)}">${esc(w)}</span>`).join(' ');
  const KINDS = {};   // question kinds with their own UI register { options, mount, help, reveal, explain } here (js/stage2.js)
  const promptOf = (q) => T(q.pk, q.pp && q.pp.sn ? { surah: I18N.sName(q.pp.sn) } : q.pp);
  const roundName = (r) => (r.n ? `${T('round', { n: r.n })}` : '');
  function optionHtml(o, i, q) {
    let inner, cls;
    if (o.title) { cls = 'opt-surah'; inner = `<span class="o-main"><span class="o-ar" lang="ar">${esc(o.arabic)}</span><span class="o-en">${esc(I18N.sName(o.id))}</span></span>${I18N.surahSub(o.id) ? `<span class="o-sub">${esc(I18N.surahSub(o.id))}</span>` : ''}`; }
    else if (o.tx || o.tk) { cls = 'opt-text'; inner = `<span class="o-txt">${esc(N(o.tk ? T(o.tk) : o.tx[I18N.lang] || o.tx.en))}</span>`; }
    else if (o.m) { cls = 'opt-text'; inner = `<span class="o-bn${mcls()}" lang="${I18N.lang}">${mean(o)}</span>`; }
    else if (q.optAudio) { cls = 'opt-text'; const s = nameOf(o.s); inner = `<span class="o-verse"><span class="o-arv" lang="ar" dir="rtl">${arText(o.ar)}</span>${trLine(o.s, o.a)}<span class="o-meta${mcls()}"><b>${esc(I18N.sName(o.s))} ${N(o.s + ':' + o.a)}</b> · ${mean(o)}</span></span>`; }
    else if (o.ar) { cls = 'opt-text'; inner = o.ts ? `<span class="o-verse"><span class="o-arv" lang="ar" dir="rtl">${arText(o.ar)}</span>${trLine(o.ts, o.ta)}</span>` : `<span class="o-arv" lang="ar" dir="rtl">${arText(o.ar)}</span>`; }
    else { cls = 'opt-num'; inner = `<span class="o-num">${T('opt.verse', { n: o.num })}</span>`; }
    const play = q.optAudio ? `<button class="opt-play" data-ps="${o.s}" data-pa="${o.a}" aria-label="${esc(T('opt.play'))} (${i + 1})">${ICON.play}</button>` : '';
    return `<div class="optw" style="--i:${i}"><button class="opt ${cls}" data-i="${i}"><span class="k">${N(i + 1)}</span>${inner}</button>${play}</div>`;
  }
  /** keeps every play button (question + option verses) in step with the audio element */
  function bindAudioUi(node, q, nameEl) {
    const bar = $('[data-audio]', node), pb = $('[data-play]', node), prog = $('[data-aprog]', node);
    const is = (s, a) => AUDIO.playing && AUDIO.current && AUDIO.current.s === s && AUDIO.current.a === a;
    const sync = () => {
      const on = is(q.audio.s, q.audio.a); bar.classList.toggle('playing', !!on); pb.innerHTML = on ? ICON.pause : ICON.play;
      $$('.opt-play', node).forEach((b) => { const o = is(+b.dataset.ps, +b.dataset.pa); b.classList.toggle('on', !!o); b.innerHTML = o ? ICON.pause : ICON.play; });
    };
    const off = AUDIO.on((type) => {
      if (type === 'error') { bar.classList.add('err'); nameEl.textContent = T('audio.err'); }
      if (type === 'blocked') nameEl.textContent = T('audio.tap');
      if (type === 'play' || type === 'playing') bar.classList.remove('err');
      sync();
    });
    const onTime = () => { const a = AUDIO.el; if (a.duration) prog.style.width = `${(a.currentTime / a.duration) * 100}%`; };
    AUDIO.el.addEventListener('timeupdate', onTime);
    pb.onclick = () => { AUDIO.toggle(q.audio.s, q.audio.a, settings.reciter); };
    node.addEventListener('click', (e) => { const b = e.target.closest('.opt-play'); if (b) AUDIO.toggle(+b.dataset.ps, +b.dataset.pa, settings.reciter); });
    return () => { off(); AUDIO.el.removeEventListener('timeupdate', onTime); };
  }
  /* lifelines bought in the Points Shop: shown only for the ones the player owns */
  const INV_ORDER = ['fifty', 'hint', 'time', 'skip', 'time30', 'double', 'shield'];
  function invBarHtml() {
    return `<b class="lp-title">${ic('half')} ${T('lp.title')}</b>${INV_ORDER.map((id) => { const it = PR.find('life', id), n = PR.st.inv[id], buy = n <= 0;
      return `<button type="button" class="btn small ghost inv lp-${id}${buy ? ' is-buy' : ''}" ${buy ? `data-buy="${id}"` : `data-use="${id}"`} ${buy && PR.st.coins < it.price ? 'disabled' : ''} title="${esc(buy ? T('lp.buy', { n: N(it.price) }) : T('life.' + id + '.d'))}">${ic(it.icon)} <span>${T('life.' + id)}</span>${buy ? `<small class="lp-price">${ic('coin')}${N(it.price)}</small>` : `<small>×${N(n)}</small>`}</button>`; }).join('')}`;
  }
  const audioBarHtml = () => `<div class="audiobar" data-audio><button class="play" data-play aria-label="${esc(T('play.aria'))}">${ICON.play}</button>
    <div class="ab-mid"><div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="ab-prog"><i data-aprog></i></div></div>
    <span class="ab-name" data-aname>${esc(reciterName())}</span></div>`;

  /* ---------- QUIZ SESSION ---------- */
  function startSession(cfg) {
    const sess = Object.assign({ ri: 0, qi: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], roundScores: [] }, cfg);
    sess.total = sess.rounds.reduce((t, r) => t + r.questions.length, 0);
    location.hash = '#/play';
    runSession(sess);
  }
  function runSession(sess) {
    const label = () => (sess.labelFn ? sess.labelFn() : T(sess.labelKey));
    const shell = h(`<section class="quiz">
      <div class="qtop">
        <button class="btn ghost small" data-act="quit" aria-label="${esc(T('quit'))}">${ic('logout')} ${T('quit')}</button>
        <div class="qmeta"><span class="pill">${ic(sess.icon || 'target')}<span data-label></span></span><span class="qcount" data-count></span></div>
        <div class="qstats"><span class="stat star" data-star>${ICON.star}<b data-score>${N(0)}</b></span><span class="stat streak" data-streak hidden>${ICON.flame}<b>0</b></span></div>
      </div>
      <div class="progress" aria-hidden="true"><i data-prog></i></div>
      <div class="life-panel" data-inv role="group" aria-label="${esc(T('lp.title'))}"></div>
      <div class="stage" data-stage></div>
    </section>`);
    setView(shell, 'play'); if (sess.kids) document.body.classList.add('kids');
    $('[data-label]', shell).textContent = label();
    let timer = null, alive = true, shownScore = 0;
    const stage = $('[data-stage]', shell);
    const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
    cleanup = () => { alive = false; stopTimer(); document.removeEventListener('keydown', onKey); current && current.dispose && current.dispose(); };
    let current = null;
    const onKey = (e) => {
      if (!alive || e.target.closest('input,select,textarea') || document.querySelector('.modal-back')) return;
      if (/^[1-4]$/.test(e.key) && current && !current.answered) { const b = $$('.opt', stage)[+e.key - 1]; if (b && !b.disabled) b.click(); }
      else if ((e.key === 'Enter' || e.key === ' ') && current && current.answered) { const nb = $('[data-next]', stage); if (nb) { e.preventDefault(); nb.click(); } }
      else if (e.key.toLowerCase() === 'p' && current) { const pb = $('[data-play]', stage); if (pb) pb.click(); }
    };
    document.addEventListener('keydown', onKey);
    $('[data-act="quit"]', shell).onclick = () => {
      const m = modal(`<h2>${ic('logout')} ${T('quit.t')}</h2><p class="muted">${T('quit.s')}</p><div class="row end"><button class="btn ghost" data-close>${T('quit.keep')}</button><button class="btn danger" id="yes">${T('quit')}</button></div>`);
      $('#yes', m.el).onclick = () => { m.close(); G.quitOK = true; location.hash = '#/'; };
    };
    const updateStats = (animate) => {
      const el = $('[data-score]', shell); if (animate) { countTo(el, shownScore, sess.score); bump($('[data-star]', shell)); } else el.textContent = N(sess.score);
      shownScore = sess.score;
      const st = $('[data-streak]', shell); st.hidden = sess.streak < 2; $('b', st).textContent = N(sess.streak); if (animate && sess.streak >= 2) bump(st);
    };
    const done = (qIndex) => { $('[data-prog]', shell).style.width = `${(qIndex / sess.total) * 100}%`; };
    let globalIndex = 0;

    function roundIntro() {
      const r = sess.rounds[sess.ri];
      stage.replaceChildren(h(`<div class="round-intro anim-pop"><div class="big-ico">${ic(r.icon || 'trophy')}</div><span class="rn">${T('round', { n: r.n })}</span><h2>${T(`r.${r.n}.t`)}</h2><p class="lead">${T(`r.${r.n}.b`)}</p>
        <ul class="chips"><li>${ic('list')} ${T('r.count', { n: r.questions.length })}</li><li>${ic('sparkles')} ${T('r.mult', { n: N(r.mult) })}</li><li>${ICON.half} ${T('r.life', { n: r.lifelines })}</li></ul>
        <button class="btn primary big" data-go>${T('r.start')} ${ICON.arrow}</button></div>`));
      $('[data-go]', stage).onclick = () => { SFX.click(); sess.qi = 0; r.lifeLeft = r.lifelines; showQuestion(); };
      $('[data-count]', shell).textContent = roundName(r);
    }

    /* the Lifelines panel: shows every lifeline with the player's count; at 0 the same button buys one with coins */
    function renderPanel() { $('[data-inv]', shell).innerHTML = invBarHtml(); }
    $('[data-inv]', shell).addEventListener('click', (e) => {
      const b = e.target.closest('[data-use],[data-buy]'); if (!b || b.disabled || !current || current.answered) return;
      if (b.dataset.buy) {
        const r = PR.buy('life', b.dataset.buy);
        if (!r.ok) { toast(T('shop.err.' + r.reason)); return; }
        SFX.correct(); toast(T('shop.bought', { name: T('life.' + b.dataset.buy) })); renderPanel();
      } else if (current.useLife) current.useLife(b.dataset.use);
    });

    function showQuestion() {
      if (!alive) return;
      const r = sess.rounds[sess.ri], q = r.questions[sess.qi];
      if (r.lifeLeft == null) r.lifeLeft = r.lifelines;
      current = { q, answered: false };
      renderPanel();
      const K = KINDS[q.kind], full = q.verse;
      const arHtml = q.show.ar === true ? arWords(full.ar) : q.show.ar === 'partial' ? arWords(q.partial) : '';
      const bnHtml = q.show.bn === true ? mean(full) : '';
      const node = h(`<div class="qwrap anim-slide kind-${q.kind}">
        <div class="qcard">
          <div class="prompt">${ic('help')} <span>${esc(promptOf(q))}</span></div>
          <div class="vbox">
            <div class="arabic ${arSize(Math.max(full.w, 1))} ${q.show.ar ? '' : 'none'}" lang="ar" dir="rtl" data-ar>${arHtml}</div>
            ${q.show.ar === true ? trLine(full.s, full.a, 'q-tr') : ''}
            <div class="bangla${mcls()}" lang="${I18N.lang}" data-bn>${bnHtml}</div>
          </div>
          <div class="cfoot">${audioBarHtml()}${r.lifelines ? `<button class="btn small ghost lifeline" data-5050 ${r.lifeLeft > 0 ? '' : 'disabled'}>${ICON.half} ${T('life')} <small>${T('life.left', { n: r.lifeLeft })}</small></button>` : ''}</div>
          <div class="timer" data-timer><svg viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="27"/><circle class="fg" cx="32" cy="32" r="27" data-ring/></svg><b data-secs>${N(Math.ceil(q.time))}</b></div>
        </div>
        ${K && K.options ? K.options(q) : `<div class="options ${q.options[0].title ? 'grid2' : 'stack'}" data-options>${q.options.map((o, i) => optionHtml(o, i, q)).join('')}</div>`}
        <div class="feedback" data-fb hidden aria-live="polite"></div>
      </div>`);
      stage.replaceChildren(node);
      $('[data-count]', shell).textContent = sess.rounds.length > 1 ? T('qn.r', { r: roundName(r), i: sess.qi + 1, n: r.questions.length }) : T('qn', { i: globalIndex + 1, n: sess.total });
      updateStats(false); done(globalIndex);
      current.dispose = bindAudioUi(node, q, $('[data-aname]', node));
      if (K && K.mount) K.mount(node, q, { answer: (i) => answer(i), current, settings, helped: (m) => { current.helped = Math.min(current.helped || 1, m); } });
      if (settings.autoplay && q.audio.auto) { AUDIO.play(q.audio.s, q.audio.a, settings.reciter); }
      { const nq = r.questions[sess.qi + 1]; if (settings.autoplay && nq && nq.audio && nq.audio.auto) AUDIO.preload(nq.audio.s, nq.audio.a, settings.reciter); }
      // timer
      const ring = $('[data-ring]', node), secs = $('[data-secs]', node), timerEl = $('[data-timer]', node);
      const C = 2 * Math.PI * 27; ring.style.strokeDasharray = C;
      const t0 = performance.now(); let lastTick = -1;
      if (sess.noTimer) { timerEl.hidden = true; }
      current.bonus = 0;
      const timeLeft = () => (sess.noTimer ? q.time : Math.max(0, q.time + current.bonus - (performance.now() - t0) / 1000));
      current.timeLeft = timeLeft;
      stopTimer();
      if (!sess.noTimer) timer = setInterval(() => {
        const left = timeLeft(), f = left / (q.time + current.bonus);
        ring.style.strokeDashoffset = C * (1 - f); secs.textContent = N(Math.ceil(left));
        timerEl.dataset.state = f > 0.5 ? 'ok' : f > 0.25 ? 'warn' : 'low';
        if (left <= 3.05 && Math.ceil(left) !== lastTick && left > 0) { lastTick = Math.ceil(left); SFX.tick(); }
        if (left <= 0) { stopTimer(); answer(-1); }
      }, 100);
      ring.style.strokeDashoffset = 0; timerEl.dataset.state = 'ok';
      $('[data-options]', node).addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b && !b.disabled && !current.answered) answer(+b.dataset.i); });
      const useInv = (id) => {
        if (current.answered || !PR.useItem(id)) return false;
        SFX.click(); renderPanel();
        return true;
      };
      const cut = (n, mult) => {
        const open = q.options.map((_, i) => i).filter((i) => i !== q.answer && !$$('.opt', node)[i].disabled);
        E.shuffle(open).slice(0, n).forEach((i) => { const b = $$('.opt', node)[i]; b.disabled = true; b.closest('.optw').classList.add('gone'); });
        current.helped = Math.min(current.helped || 1, mult);
      };
      current.useLife = (id) => {
        {
          if (!useInv(id)) return;
          if (K && K.help && (id === 'fifty' || id === 'hint')) { K.help(node, q, id === 'fifty' ? 2 : 1); current.helped = Math.min(current.helped || 1, id === 'fifty' ? 0.5 : 0.75); }
          else if (id === 'fifty') cut(2, 0.5); else if (id === 'hint') cut(1, 0.75);
          else if (id === 'time') { current.bonus += 10; timerEl.classList.add('boosted'); setTimeout(() => timerEl.classList.remove('boosted'), 900); }
          else if (id === 'time30') { current.bonus += 30; timerEl.classList.add('boosted'); setTimeout(() => timerEl.classList.remove('boosted'), 900); }
          else if (id === 'double') { current.double = true; $('.qcard', node).classList.add('is-double'); }
          else if (id === 'shield') { current.shield = true; $('.qcard', node).classList.add('is-shield'); }
          else if (id === 'skip') answer(-2);
        }
      };
      const lb = $('[data-5050]', node);
      if (lb) lb.onclick = () => {
        if (r.lifeLeft <= 0 || current.answered) return;
        r.lifeLeft--; current.helped = 0.5; SFX.click();
        if (K && K.help) K.help(node, q, 2); else {
        const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer); E.shuffle(wrong).slice(0, 2).forEach((i) => { const b = $$('.opt', node)[i]; b.disabled = true; b.closest('.optw').classList.add('gone'); }); }
        lb.disabled = true; lb.querySelector('small').textContent = T('life.left', { n: r.lifeLeft });
      };
    }

    function reveal(node, q) {
      const K = KINDS[q.kind]; if (K && K.reveal) { K.reveal(node, q); return; }
      const full = q.verse;
      const ar = $('[data-ar]', node);
      if (q.show.ar !== true) { ar.classList.remove('none'); ar.innerHTML = arWords(full.ar); ar.classList.add('revealed'); }
      if (q.show.ar !== true && !$('.q-tr', node)) { ar.insertAdjacentHTML('afterend', trLine(full.s, full.a, 'q-tr rev-tr')); trFill(node); }
      const bn = $('[data-bn]', node); if (q.show.bn !== true) { bn.innerHTML = mean(full); bn.classList.add('revealed'); }
    }

    function answer(idx) {
      if (!current || current.answered) return;
      stopTimer(); current.answered = true;
      const r = sess.rounds[sess.ri], q = current.q, node = $('.qwrap', stage);
      const skipped = idx === -2, timedOut = idx === -1, ok = idx === q.answer, left = current.timeLeft();
      let pts = 0;
      if (ok) { sess.streak++; sess.bestStreak = Math.max(sess.bestStreak, sess.streak); pts = E.score(q, left, sess.streak, r.mult, current.helped) * (current.double ? 2 : 1); sess.score += pts; sess.correct++; SFX.correct(); }
      else if (skipped) { sess.skipped = (sess.skipped || 0) + 1; SFX.click(); }
      else { if (!current.shield) sess.streak = 0; sess.wrong++; SFX.wrong(); }
      r.pts = (r.pts || 0) + pts; r.right = (r.right || 0) + (ok ? 1 : 0);
      sess.log.push({ q, chosen: idx, ok, pts, timedOut, skipped, sec: Math.max(0, q.time + current.bonus - left), round: sess.ri });
      $$('.opt', node).forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (i === idx) b.classList.add('wrong'); else b.classList.add('dim'); });
      $('[data-options]', node).classList.add('answered'); node.classList.add('is-answered');
      const goodBtn = $$('.opt', node)[q.answer]; if (goodBtn && !reduced()) setTimeout(() => goodBtn.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
      if (!skipped) $('.qcard', node).classList.add(ok ? 'is-ok' : 'is-bad');
      $('[data-timer]', node).dataset.state = ok ? 'ok' : 'low';
      $$('.inv,[data-5050]', shell).forEach((b) => { b.disabled = true; });
      reveal(node, q);
      updateStats(true);
      if (ok) { const el = $$('.opt', node)[idx]; burstAt(el); scorePop(el, `+${N(pts)}`); streakBanner(sess.streak); }
      const s = nameOf(q.verse.s);
      const isLast = sess.qi + 1 >= r.questions.length && sess.ri + 1 >= sess.rounds.length;
      const fb = $('[data-fb]', node); fb.hidden = false; fb.className = `feedback ${ok ? 'ok' : skipped ? 'skip' : 'bad'} anim-pop`;
      const KE = KINDS[q.kind];
      const explain = KE && KE.explain ? KE.explain(q) : q.kind === 'nextverse'
        ? T('fb.follow', { name: esc(I18N.sName(q.verse.s)), ref: N(`${q.verse.s}:${q.verse.a + 1}`) })
        : T('fb.is', { name: esc(I18N.sName(q.verse.s)), ar: `<span lang="ar" class="ar-inline">${esc(s.ar)}</span>`, a: N(q.verse.a), ref: N(`${q.verse.s}:${q.verse.a}`), m: esc(I18N.surahSub(q.verse.s)) });
      fb.innerHTML = `<div class="fb-head"><span class="fb-ico">${ok ? ICON.check : skipped ? ic('skip') : ICON.cross}</span><div><b>${ok ? T('fb.ok') : skipped ? T('fb.skip') : timedOut ? T('fb.time') : T('fb.bad')}</b>${ok ? `<span class="pts">${T('fb.pts', { n: pts })}${q.time && left / q.time > 0.6 ? ' · ' + T('fb.quick') : ''}</span>` : ''}</div></div>
        <p class="fb-ans">${explain}</p>
        <button class="btn primary big" data-next>${isLast ? T('results') : T('next')} ${ICON.arrow}</button>`;
      $('[data-next]', node).onclick = next;
      setTimeout(() => { const nb = $('[data-next]', node); if (nb && alive) nb.focus({ preventScroll: true }); }, 50);
      fb.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    }

    function next() {
      if (!alive) return;
      SFX.click();
      current && current.dispose && current.dispose(); current = null; AUDIO.stop();
      globalIndex++; sess.qi++;
      const r = sess.rounds[sess.ri];
      if (sess.qi >= r.questions.length) {
        sess.roundScores.push({ n: r.n, pts: r.pts || 0, right: r.right || 0, total: r.questions.length, mult: r.mult });
        sess.ri++;
        if (sess.ri >= sess.rounds.length) { done(sess.total); finish(sess); return; }
        sess.qi = 0;
        if (sess.rounds[sess.ri].intro) { roundIntro(); return; }
      }
      showQuestion();
    }
    if (sess.rounds[0].intro) roundIntro(); else showQuestion();
  }

  /* ---------- JACKPOT ---------- */
  function startJackpot(duration) {
    location.hash = '#/play';
    const sess = { mode: 'jackpot', duration, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], i: 0 };
    const shell = h(`<section class="quiz jackpot">
      <div class="qtop"><button class="btn ghost small" data-act="quit">${ic('logout')} ${T('quit')}</button>
        <div class="bigclock" data-clock aria-live="off">${ic('clock')}<span>${fmtTime(duration)}</span></div>
        <div class="qstats"><span class="stat star" data-star>${ICON.star}<b data-score>${N(0)}</b></span><span class="stat streak" data-streak hidden>${ICON.flame}<b>0</b></span></div></div>
      <div class="progress clockbar" aria-hidden="true"><i data-prog></i></div>
      <div class="stage" data-stage></div></section>`);
    setView(shell, 'play');
    const stage = $('[data-stage]', shell);
    let alive = true, q = null, qStart = 0, locked = false, timerId = null, shownScore = 0;
    const t0 = performance.now(); let lastTick = -1;
    const left = () => Math.max(0, duration - (performance.now() - t0) / 1000);
    const onKey = (e) => { if (!alive || document.querySelector('.modal-back')) return; if (/^[1-4]$/.test(e.key) && !locked) { const b = $$('.opt', stage)[+e.key - 1]; if (b) b.click(); } else if (e.key.toLowerCase() === 'p') { const pb = $('[data-play]', stage); if (pb) pb.click(); } };
    document.addEventListener('keydown', onKey);
    let offAudio = null;
    cleanup = () => { alive = false; clearInterval(timerId); document.removeEventListener('keydown', onKey); offAudio && offAudio(); };
    $('[data-act="quit"]', shell).onclick = () => {
      const m = modal(`<h2>${ic('logout')} ${T('quit.jt')}</h2><p class="muted">${T('quit.js')}</p><div class="row end"><button class="btn ghost" data-close>${T('quit.keep')}</button><button class="btn danger" id="yes">${T('quit')}</button></div>`);
      $('#yes', m.el).onclick = () => { m.close(); G.quitOK = true; location.hash = '#/'; };
    };
    const clock = $('[data-clock]', shell), clockT = $('span', clock), prog = $('[data-prog]', shell);
    timerId = setInterval(() => {
      const l = left(); clockT.textContent = fmtTime(Math.ceil(l)); prog.style.width = `${(1 - l / duration) * 100}%`;
      clock.classList.toggle('low', l <= 15);
      if (l <= 10 && Math.ceil(l) !== lastTick && l > 0) { lastTick = Math.ceil(l); SFX.tick(); }
      if (l <= 0) { clearInterval(timerId); alive = false; document.removeEventListener('keydown', onKey); offAudio && offAudio(); AUDIO.stop(); jackpotResults(sess); }
    }, 200);
    const updateStats = (animate) => {
      const el = $('[data-score]', shell); if (animate) { countTo(el, shownScore, sess.score); bump($('[data-star]', shell)); } else el.textContent = N(sess.score);
      shownScore = sess.score;
      const st = $('[data-streak]', shell); st.hidden = sess.streak < 2; $('b', st).textContent = N(sess.streak); if (animate && sess.streak >= 2) bump(st);
    };
    let pre = null;
    function nextQ() {
      if (!alive) return;
      offAudio && offAudio();
      q = pre || E.jackpotNext(sess.i++); pre = null; locked = false; qStart = performance.now();
      const full = q.verse;
      const node = h(`<div class="qwrap anim-slide fast kind-surah"><div class="qcard">
        <div class="prompt">${ic('help')} <span>${esc(promptOf(q))}</span></div>
        <div class="vbox"><div class="arabic ${arSize(full.w)}" lang="ar" dir="rtl">${arWords(full.ar)}</div>${trLine(full.s, full.a, 'q-tr')}
          <div class="bangla${mcls()}" lang="${I18N.lang}">${mean(full)}</div></div>
        <div class="cfoot">${audioBarHtml()}</div></div>
        <div class="options grid2" data-options>${q.options.map((o, i) => optionHtml(o, i, q)).join('')}</div></div>`);
      stage.replaceChildren(node);
      offAudio = bindAudioUi(node, q, $('[data-aname]', node));
      if (settings.autoplay) { AUDIO.play(q.verse.s, q.verse.a, settings.reciter); pre = E.jackpotNext(sess.i++); AUDIO.preload(pre.verse.s, pre.verse.a, settings.reciter); }
      $('[data-options]', node).onclick = (e) => {
        const b = e.target.closest('.opt'); if (!b || locked) return; locked = true;
        const i = +b.dataset.i, ok = i === q.answer, sec = (performance.now() - qStart) / 1000;
        let pts = 0;
        if (ok) { sess.streak++; sess.bestStreak = Math.max(sess.bestStreak, sess.streak); pts = 10 + (sec <= 4 ? 5 : 0) + Math.min(10, Math.max(0, sess.streak - 2) * 2); sess.score += pts; sess.correct++; SFX.correct(); }
        else { sess.streak = 0; sess.wrong++; SFX.wrong(); }
        sess.log.push({ q, chosen: i, ok, pts, sec });
        $$('.opt', node).forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add('correct'); else if (k === i) x.classList.add('wrong'); else x.classList.add('dim'); });
        $('.qcard', node).classList.add(ok ? 'is-ok' : 'is-bad');
        updateStats(true);
        if (ok) { burstAt(b, 12); streakBanner(sess.streak); }
        b.append(h(`<div class="pop ${ok ? 'ok' : 'bad'}">${ok ? `+${N(pts)}` : esc(I18N.sName(q.verse.s))}</div>`));
        setTimeout(() => { AUDIO.stop(); nextQ(); }, ok ? 650 : 1100);
      };
    }
    nextQ();
  }

  /* ---------- RESULTS ---------- */
  const verdictN = (pct) => (pct >= 90 ? 1 : pct >= 70 ? 2 : pct >= 50 ? 3 : 4);
  const starsFor = (pct) => (pct >= 85 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0);
  const trunc = (t, n) => (t.length > n ? t.slice(0, n) + '…' : t);
  function optLabel(o) {
    if (o.title) return I18N.sName(o.id); if (o.tk) return T(o.tk); if (o.tx) return o.tx[I18N.lang] || o.tx.en; if (o.m) return trunc(I18N.meaning(o), 90); if (o.num) return T('opt.verse', { n: o.num }); if (o.ar) return trunc(o.ar, 60); return '—';
  }
  function reviewList(log) {
    return `<details class="review"><summary>${ic('eye')} ${T('res.review', { n: log.length })}</summary><ol>${log.map((l) => {
      const q = l.q, s = nameOf(q.verse.s);
      const mine = l.chosen >= 0 && q.options && q.options[l.chosen] ? optLabel(q.options[l.chosen]) : T('res.none');
      const nextV = q.kind === 'nextverse' && q.options ? q.options[q.answer] : null;
      return `<li class="${l.ok ? 'ok' : 'bad'}"><span class="ri">${l.ok ? ICON.check : ICON.cross}</span><div><b>${esc(I18N.sName(q.verse.s))} ${N(q.verse.s + ':' + q.verse.a)}</b> <span class="muted">${esc(promptOf(q))}</span>${l.ok ? '' : `<div class="muted small">${T('res.yours', { x: esc(mine) })}</div>`}<div class="rv" lang="ar" dir="rtl">${arText(trunc(q.verse.ar, 140))}</div>${trLine(q.verse.s, q.verse.a)}<div class="rb${mcls()}" lang="${I18N.lang}">${mean(q.verse)}</div>${nextV ? `<div class="rv" lang="ar" dir="rtl">${ic('arrow')} ${arText(trunc(nextV.ar, 140))}</div>${trLine(nextV.s, nextV.a)}<div class="rb${mcls()}">${mean(nextV)}</div>` : ''}</div><button class="btn small ghost" data-listen="${nextV ? `${nextV.s}:${nextV.a}` : `${q.verse.s}:${q.verse.a}`}" aria-label="${esc(T('play.aria'))}">${ICON.play}</button></li>`;
    }).join('')}</ol></details>`;
  }
  function bindReview(root) { root.addEventListener('click', (e) => { const b = e.target.closest('[data-listen]'); if (!b) return; const [s, a] = b.dataset.listen.split(':').map(Number); AUDIO.toggle(s, a, settings.reciter); }); }
  /* XP / coins / level-up / achievements earned by a finished quiz */
  function rewardsHtml(rw) {
    if (!rw) return '';
    const ach = rw.ach.map((id) => `<li style="--acc:${achColor(id)}"><span class="fi">${ic(PR.ACH.find((a) => a.id === id).icon)}</span><div><b>${T('ach.' + id)}</b><span class="t">${T('ach.' + id + '.d')}</span></div><em>+${N(PR.ACH.find((a) => a.id === id).coins)} ${ic('coin')}</em></li>`).join('');
    return `<div class="rewards"><h3>${ic('gift')} ${T('rw.title')}</h3>
      <div class="rw-row"><span class="rw xp">${ic('sparkles')}<b>+${N(rw.xp)}</b> ${T('rw.xp')}</span>${rw.stars != null ? `<span class="rw coin">${ICON.star}<b>+${N(rw.stars)}</b> ${T('kids.stars')}</span>` : `<span class="rw coin">${ic('coin')}<b>+${N(rw.coins)}</b> ${T('rw.coins')}</span>`}${rw.dailyStreak ? `<span class="rw flame">${ICON.flame}<b>${N(rw.dailyStreak)}</b> ${T('daily.streak')}</span>` : ''}</div>
      ${rw.levelUp ? `<p class="levelup">${ic('award')} ${T('rw.level', { n: N(rw.levelUp.to) })} <b>${GTV.TITLES.chip(rw.levelUp.to)}</b></p>` : ''}
      ${rw.mode === 'review' ? `<p class="muted small">${ic('info')} ${T('rw.reviewNote')}</p>` : ''}
      ${ach ? `<ul class="ach-new">${ach}</ul>` : ''}</div>`;
  }
  const ACH_COLORS = ['var(--green)', '#2a8fcb', '#d08a0c', '#e0574a', '#6f5fd6'];
  const achColor = (id) => ACH_COLORS[Math.max(0, PR.ACH.findIndex((a) => a.id === id)) % ACH_COLORS.length];
  function announceRewards(sess) {
    const rw = sess.reward; if (!rw || rw.announced) return; rw.announced = true;
    if (rw.levelUp || rw.ach.length) { confetti(rw.levelUp ? 120 : 70); SFX.fanfare(); }
  }
  let lastResults = null;
  function resultsView({ title, sess, extra, again, accKey }) {
    lastResults = () => resultsView({ title, sess, extra, again, accKey });
    const total = sess.log.filter((l) => !l.skipped).length, pct = total ? Math.round((sess.correct / total) * 100) : 0, vn = verdictN(pct), st = starsFor(pct);
    const avg = total ? (sess.log.filter((l) => !l.skipped).reduce((t, l) => t + (l.sec || 0), 0) / total).toFixed(1) : '0';
    const STAT_COL = ['#22a861', '#e0504a', '#2a8fcb', '#ee7a2a', '#8a63d2', '#d9468f'];
    const stat = (i, n, icon, val, lab) => `<div style="--i:${i};--sc:${STAT_COL[i % 6]}"><b>${val}</b><span>${ic(icon)} ${lab}</span></div>`;
    const v = h(`<div class="results card anim-pop ${pct >= 50 ? 'res-win' : 'res-try'}">
      <p class="eyebrow">${ic('award')} ${esc(typeof title === 'function' ? title() : title)}</p><h1>${T('v.' + vn)}</h1><p class="lead">${T(`v.${vn}s`)}</p>
      <div class="res-kids"><div class="stars">${[0, 1, 2].map((i) => `<span class="${i < st ? 'on' : ''}" style="--d:${i * 0.25}s">${ICON.star}</span>`).join('')}</div></div>
      <div class="bigscore"><span data-bigscore>${N(sess.score)}</span><small>${T('res.points')}</small>${extra && extra.newBest ? `<em class="newbest">${T('res.newbest')}</em>` : best[accKey] ? `<em>${T('res.best', { n: N(best[accKey]) })}</em>` : ''}</div>
      <div class="stat-grid">
        ${stat(0, 0, 'check', N(sess.correct), T('res.correct'))}${stat(1, 0, 'cross', N(sess.wrong), T('res.wrong'))}${stat(2, 0, 'target', N(pct) + '%', T('res.acc'))}
        ${stat(3, 0, 'flame', N(sess.bestStreak), T('res.streak'))}${stat(4, 0, 'clock', N(avg) + (I18N.lang === 'bn' ? ' সে.' : 's'), T('res.avg'))}${stat(5, 0, 'list', N(total), T('res.answered'))}</div>
      ${rewardsHtml(sess.reward)}
      ${extra && extra.html ? extra.html() : ''}
      <div class="row center">${again ? `<button class="btn primary big" data-again>${ic('again')} ${T('res.again')}</button>` : ''}<button class="btn big ${again ? '' : 'primary'}" data-share>${ic('share')} ${T('share.btn')}</button>${sess.mode !== 'review' && PR.mistakes().length ? `<a class="btn big" href="#/review">${ic('again')} ${T('review.go', { n: N(PR.mistakes().length) })}</a>` : ''}<a class="btn big ghost" href="#/">${ICON.home} ${T('res.home')}</a></div>
      ${reviewList(sess.log)}</div>`);
    setView(v, 'results'); bindReview(v);
    if (again) $('[data-again]', v).onclick = again;
    $('[data-share]', v).onclick = () => G.SHARE && G.SHARE.open({ title: typeof title === 'function' ? title() : title, sess, pct, stars: st });
    announceRewards(sess);
    const big = $('[data-bigscore]', v); big.textContent = N(0); countTo(big, 0, sess.score);
    if (pct >= 60) { SFX.fanfare(); confetti(pct >= 85 ? 110 : 60); }
  }
  const MODES = {};   // extra game modes register { finish(sess) } here (see stage1.js)
  function finish(sess) {
    location.hash = '#/results';
    sess.reward = PR.record(sess);
    if (MODES[sess.mode]) { MODES[sess.mode].finish(sess); return; }
    if (sess.mode === 'match') {
      const nb = setBest('match', sess.score);
      resultsView({ title: () => T('res.matchDone'), sess, accKey: 'match', extra: { newBest: nb, html: () => `<table class="rounds"><thead><tr><th>${T('res.rround')}</th><th>${T('res.correct')}</th><th>${T('res.mult')}</th><th>${T('res.pts')}</th></tr></thead><tbody>${sess.roundScores.map((r) => `<tr><td>${T('round', { n: r.n })}: ${T(`r.${r.n}.t`)}</td><td>${N(r.right + '/' + r.total)}</td><td>×${N(r.mult)}</td><td><b>${N(r.pts)}</b></td></tr>`).join('')}</tbody></table>` }, again: viewMatch });
    } else if (sess.mode === 'surah') {
      const nb = setBest('surah', sess.score);
      resultsView({ title: () => `${I18N.sName(sess.surah)} · ${T('diff.' + sess.diff)}`, sess, accKey: 'surah', extra: { newBest: nb, html: () => `<p class="center"><a class="btn small" href="#/surah">${ic('book')} ${T('s.another')}</a></p>` }, again: () => { startSession(Object.assign({}, sess, { ri: 0, qi: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], roundScores: [], rounds: [{ questions: E.surahQuiz(sess.surah, sess.diff, sess.rounds[0].questions.length), mult: 1, lifelines: 2 }] })); } });
    } else if (sess.mode === 'next') {
      const nb = setBest('next', sess.score);
      resultsView({ title: () => T('res.nextTitle'), sess, accKey: 'next', extra: { newBest: nb }, again: viewNext });
    } else {
      const nb = setBest('general', sess.score);
      resultsView({ title: () => T('res.generalTitle'), sess, accKey: 'general', extra: { newBest: nb }, again: viewGeneral });
    }
  }
  function jackpotResults(sess) {
    location.hash = '#/results';
    sess.reward = PR.record(sess);
    const key = sess.duration === 180 ? 'jackpot3' : 'jackpot2';
    const nb = setBest(key, sess.score); setBest('jackpot', sess.score);
    resultsView({ title: () => T('res.jt', { n: sess.duration / 60 }), sess, accKey: key, extra: { newBest: nb, html: () => `<p class="muted center small">${T('res.jdone')}</p>` }, again: viewJackpot });
  }

  /* ---------- router ---------- */
  const routes = { '': viewHome, '#/': viewHome, '#/general': viewGeneral, '#/next': viewNext, '#/match': viewMatch, '#/jackpot': viewJackpot, '#/surah': viewSurah, '#/about': viewAbout };
  function route() {
    const hsh = location.hash;
    if (hsh === '#/play' || hsh === '#/results') {
      if (app.firstElementChild && (app.firstElementChild.classList.contains('quiz') || app.firstElementChild.classList.contains('results'))) return;   // our own navigation
      location.hash = '#/'; return;
    }
    const cur = app.firstElementChild;
    if (cur && cur.classList.contains('quiz') && !G.quitOK && !document.querySelector('.modal-back')) {   // phone back gesture inside a running quiz: stay and ask first
      history.go(1);
      const q = cur.querySelector('[data-act="quit"]'); if (q) setTimeout(() => q.click(), 50);
      return;
    }
    G.quitOK = false;
    if (HOME_TILES.some((t) => '#/' + t[0] === hsh && t[2] !== 'me')) { try { localStorage.setItem('gtv.last', hsh); } catch (e) { /* private mode */ } }
    (routes[hsh] || viewHome)();
  }
  /* Option layout: short options sit in a compact 2x2 grid, long ones take a full row (see .options.fit in style.css) */
  const fitOptions = (box) => {
    const ws = [...box.querySelectorAll(':scope > .optw')]; if (!ws.length) return;
    const len = (w) => { const b = w.querySelector('.opt'); if (!b) return 0; const c = b.cloneNode(true); c.querySelectorAll('.k, .o-sub').forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim().length; };
    const lens = ws.map(len), LONG = 22;
    ws.forEach((w, i) => w.classList.toggle('opt-wide', lens[i] > LONG));
    box.classList.toggle('fit', lens.some((n) => n <= LONG));
  };
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) (n.matches('.options') ? [n] : [...n.querySelectorAll('.options')]).forEach(fitOptions); }))).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', route);
  /* a new calendar day began while the page stayed open: refresh the home/daily screen so the streak and ring are current */
  let shownDay = PR.today();
  const dayCheck = () => { const t = PR.today(); if (t === shownDay) return; shownDay = t; const hsh = location.hash; if (!app.firstElementChild || !app.firstElementChild.classList.contains('quiz')) { if (hsh === '' || hsh === '#/' || hsh === '#/daily') route(); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dayCheck(); }); window.addEventListener('focus', dayCheck); setInterval(dayCheck, 60000);
  /* language switch: re-render whatever is on screen (disabled while a quiz is running) */
  I18N.on(() => {
    $$('.modal-back').forEach((m) => m.remove());
    applyStatic();
    if (document.body.dataset.view === 'results' && lastResults) lastResults(); else route();
  });
  $('#nav-toggle').onclick = () => document.body.classList.toggle('nav-open');
  document.addEventListener('click', (e) => { if (e.target.closest('.brand')) SFX.click(); });
  const fitTop = () => document.documentElement.style.setProperty('--tb', $('.topbar').offsetHeight + 'px');
  window.addEventListener('resize', fitTop); fitTop(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTop);
  G.UI = { trLine, trOn, T, N, $, $$, h, esc, ic, ICON, P, modal, toast, store, settings, setView, setBest, best, nameOf, mean, mcls, startSession, openSurahSetup, chipGroup, bindChips, readChips, diffChips, countChips, timeChips, reciterSelect, bindReciter, confetti, burstAt, arText, resultsView, routes, MODES, KINDS, applyStatic, DIFF_ICON, rewardsHtml, announceRewards, reduced, bump, countTo, fmtTime, achColor };
  G.APP = { route };
  applyStatic();
  route();
  document.body.classList.add('ready');
})((window.GTV = window.GTV || {}));
