/* Guess the Verse - UI & game flow */
(function (G) {
  'use strict';
  const { SURAHS, AR, BN, ENGINE: E, ART, THEMES, AUDIO, SFX } = G;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const nameOf = (n) => SURAHS[n - 1];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- storage & settings ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('gtv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('gtv.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const settings = Object.assign({ reciter: 'shuraim', autoplay: true, sound: true, art: true }, store.get('settings', {}));
  const saveSettings = () => { store.set('settings', settings); SFX.enabled = settings.sound; };
  SFX.enabled = settings.sound;
  const best = store.get('best', {});
  const setBest = (k, v) => { const isNew = v > (best[k] || 0); if (isNew) { best[k] = v; store.set('best', best); } return isNew; };
  const reciterName = () => (AUDIO.RECITERS.find((r) => r.id === settings.reciter) || AUDIO.RECITERS[0]).name;

  /* ---------- icons ---------- */
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zm8.4 5.1l1.6 1.2-2 3.4-1.9-.7a7.8 7.8 0 01-1.7 1l-.3 2h-4l-.3-2a7.8 7.8 0 01-1.7-1l-1.9.7-2-3.4 1.6-1.2a7.7 7.7 0 010-2l-1.6-1.2 2-3.4 1.9.7a7.8 7.8 0 011.7-1l.3-2h4l.3 2a7.8 7.8 0 011.7 1l1.9-.7 2 3.4-1.6 1.2c.1.7.1 1.3 0 2z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 3-7 1 1 1 2 1 3 2-2 2-5 2-8z" fill="currentColor"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" fill="currentColor"/></svg>',
    half: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/></svg>',
    logo: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="9" y="9" width="30" height="30" rx="1.5"/><rect x="9" y="9" width="30" height="30" rx="1.5" transform="rotate(45 24 24)"/><circle cx="24" cy="24" r="6.5"/></g><circle cx="24" cy="24" r="2.6" fill="currentColor"/></svg>',
  };

  /* ---------- shell ---------- */
  const app = $('#app');
  let cleanup = null;           // called when leaving the current view
  function setView(node, navKey) {
    if (cleanup) { cleanup(); cleanup = null; }
    AUDIO.stop();
    app.replaceChildren(node);
    node.classList.add('page-in');
    window.scrollTo(0, 0);
    $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === navKey));
    document.body.dataset.view = navKey || '';
    const f = node.querySelector('h1, h2'); if (f) { f.setAttribute('tabindex', '-1'); }
  }
  function toast(msg) {
    const t = h(`<div class="toast" role="status">${esc(msg)}</div>`); document.body.append(t);
    requestAnimationFrame(() => t.classList.add('show')); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3200);
  }

  /* ---------- modal ---------- */
  function modal(html, { cls = '', onClose } = {}) {
    const wrap = h(`<div class="modal-back"><div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div></div>`);
    const close = () => { wrap.classList.remove('show'); setTimeout(() => wrap.remove(), 200); document.removeEventListener('keydown', onKey); if (onClose) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    document.body.append(wrap); requestAnimationFrame(() => wrap.classList.add('show'));
    return { el: wrap, close, $: (s) => $(s, wrap) };
  }

  /* ---------- reciter select ---------- */
  const reciterSelect = (id = 'reciter') => `<label class="field"><span>Reciter</span><select id="${id}">${AUDIO.RECITERS.map((r) => `<option value="${r.id}" ${r.id === settings.reciter ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>`;
  function bindReciter(root, id = 'reciter') { const s = $('#' + id, root); if (s) s.onchange = () => { settings.reciter = s.value; saveSettings(); }; }

  function openSettings() {
    const m = modal(`<h2>Settings</h2>
      ${reciterSelect('set-reciter')}
      <button class="btn small" id="preview">${ICON.play} Preview reciter</button>
      <label class="switch"><input type="checkbox" id="set-auto" ${settings.autoplay ? 'checked' : ''}><span>Auto-play recitation when a question appears</span></label>
      <label class="switch"><input type="checkbox" id="set-sfx" ${settings.sound ? 'checked' : ''}><span>Sound effects</span></label>
      <label class="switch"><input type="checkbox" id="set-art" ${settings.art ? 'checked' : ''}><span>Show illustrations</span></label>
      <p class="muted small">Recitation audio is streamed from <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a> and needs an internet connection. All verse text works offline.</p>
      <div class="row end"><button class="btn primary" data-close>Done</button></div>`, { onClose: () => AUDIO.stop() });
    bindReciter(m.el, 'set-reciter');
    $('#preview', m.el).onclick = () => { AUDIO.play(1, 2, settings.reciter); };
    $('#set-auto', m.el).onchange = (e) => { settings.autoplay = e.target.checked; saveSettings(); };
    $('#set-sfx', m.el).onchange = (e) => { settings.sound = e.target.checked; saveSettings(); SFX.click(); };
    $('#set-art', m.el).onchange = (e) => { settings.art = e.target.checked; saveSettings(); };
  }
  $('#btn-settings').onclick = openSettings;

  /* ---------- illustrations ---------- */
  function artFor(s, a) {
    const text = AR[s - 1][a - 1], scene = THEMES.sceneFor(s, a, text);
    return { id: scene, svg: ART.render(scene, s), label: scene ? ART.label(scene) : 'Islamic geometric pattern' };
  }

  /* ---------- HOME ---------- */
  function modeCard({ href, cls, scene, title, sub, bestKey, tag }) {
    const b = best[bestKey];
    return `<a class="mode-card ${cls}" href="${href}">
      <div class="mc-art">${ART.render(scene, 3)}</div>
      <div class="mc-body"><span class="mc-tag">${tag}</span><h3>${title}</h3><p>${sub}</p>
      <div class="mc-foot"><span class="mc-best">${b ? `Best: <b>${b}</b>` : 'New!'}</span><span class="mc-go">Play ${ICON.arrow}</span></div></div></a>`;
  }
  function viewHome() {
    const v = h(`<div class="home">
      <section class="hero">
        <div class="hero-text">
          <p class="eyebrow">A Quran quiz game</p>
          <h1>Guess the <span>Verse</span></h1>
          <p class="hero-ar" lang="ar" dir="rtl">خَمِّنِ ٱلۡآيَةَ</p>
          <p class="lead">Listen to a verse, read the Bangla meaning and name the Surah before time runs out. Play for fun, learn as you go, and practise any of the 114 Surahs.</p>
          <div class="row"><a class="btn primary big" href="#/general">${ICON.play} Start playing</a><a class="btn big ghost" href="#/surah">Practise a Surah</a></div>
          <ul class="chips"><li>6,236 verses</li><li>Bangla translation</li><li>5 reciters</li><li>Works offline (text)</li></ul>
        </div>
        <div class="hero-art"><div class="hero-frame">${ART.render('elephant')}</div><div class="hero-verse" dir="rtl" lang="ar">أَلَمۡ تَرَ كَيۡفَ فَعَلَ رَبُّكَ بِأَصۡحَٰبِ ٱلۡفِيلِ</div></div>
      </section>
      <section class="modes">
        <h2 class="sec-title">Choose your challenge</h2>
        <div class="mode-grid">
          ${modeCard({ href: '#/general', cls: 'm-general', scene: 'stars', title: 'Guess the Surah', sub: 'Identify the Surah from random verses with recitation and illustrations.', bestKey: 'general', tag: 'General quiz' })}
          ${modeCard({ href: '#/match', cls: 'm-match', scene: 'scale', title: 'Match Mode', sub: 'Four rounds that get harder. Earn points and beat the final round.', bestKey: 'match', tag: 'Round-based' })}
          ${modeCard({ href: '#/jackpot', cls: 'm-jackpot', scene: 'pearls', title: 'Jackpot', sub: 'Answer as many as you can in 2 or 3 minutes. Fast fingers win.', bestKey: 'jackpot', tag: 'Timed' })}
          ${modeCard({ href: '#/surah', cls: 'm-surah', scene: 'book', title: 'Surah Practice', sub: 'Pick any of the 114 Surahs and practise verses, meanings and word recall.', bestKey: 'surah', tag: 'Practise' })}
        </div>
      </section>
      <section class="how">
        <h2 class="sec-title">How it works</h2>
        <ol class="steps">
          <li><b>Read &amp; listen</b><span>A verse appears in Arabic with its Bangla meaning. Tap play to hear it.</span></li>
          <li><b>Beat the clock</b><span>Choose from four answers before the timer runs out.</span></li>
          <li><b>Learn</b><span>See the correct Surah, the verse number and the illustration that goes with it.</span></li>
        </ol>
      </section>
    </div>`);
    setView(v, 'home');
  }

  /* ---------- SETUP: general ---------- */
  function chipGroup(name, items, selected) {
    return `<div class="chip-group" data-name="${name}">${items.map(([val, label, sub]) => `<button type="button" class="chip ${String(val) === String(selected) ? 'on' : ''}" data-val="${val}"><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
  }
  const readChips = (root, name) => { const on = $(`.chip-group[data-name="${name}"] .chip.on`, root); return on ? on.dataset.val : null; };
  function bindChips(root) { $$('.chip-group', root).forEach((g) => g.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c) return; $$('.chip', g).forEach((x) => x.classList.toggle('on', x === c)); SFX.click(); })); }

  function viewGeneral() {
    const v = h(`<div class="setup card">
      <p class="eyebrow">General quiz</p><h1>Guess the Surah</h1>
      <p class="lead">A verse appears with its Bangla meaning. Which Surah is it from?</p>
      <div class="setup-grid">
        <div><h3>Difficulty</h3>${chipGroup('diff', [['easy', 'Easy', 'Well-known surahs'], ['medium', 'Medium', 'Wider range'], ['hard', 'Hard', 'Lookalike answers'], ['mixed', 'Mixed', 'Gets harder']], 'mixed')}</div>
        <div><h3>Time per question</h3>${chipGroup('time', [[10, '10 s'], [15, '15 s'], [20, '20 s']], 15)}<p class="muted small">Long verses get a little bonus reading time.</p></div>
        <div><h3>Questions</h3>${chipGroup('count', [[10, '10'], [15, '15'], [20, '20']], 10)}</div>
        <div>${reciterSelect()}</div>
      </div>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} Start quiz</button><a class="btn ghost" href="#/">Back</a></div>
    </div>`);
    setView(v, 'general'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => {
      const diff = readChips(v, 'diff'), time = +readChips(v, 'time'), count = +readChips(v, 'count');
      startSession({ mode: 'general', label: 'Guess the Surah', bestKey: 'general', rounds: [{ title: '', questions: E.generalQuiz(diff, count, time), mult: 1, lifelines: 2 }] });
    };
  }

  /* ---------- SETUP: match ---------- */
  function viewMatch() {
    const v = h(`<div class="setup card">
      <p class="eyebrow">Round-based</p><h1>Match Mode</h1>
      <p class="lead">Four rounds, each harder than the last. Points are multiplied as you climb, so keep your streak alive.</p>
      <div class="round-list">${E.MATCH_ROUNDS.map((r) => `<div class="round-card r${r.n}"><span class="rn">Round ${r.n}</span><h3>${r.title}</h3><p>${r.blurb}</p><ul><li>${r.count} questions</li><li>${r.time} s base time</li><li>×${r.mult} points</li></ul></div>`).join('')}</div>
      <p class="muted small">Each correct answer: 100 points + up to 50 speed bonus + streak bonus. You get one 50:50 lifeline per round (half points for that question).</p>
      <div class="setup-grid one">${reciterSelect()}</div>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} Start Match</button><a class="btn ghost" href="#/">Back</a></div>
    </div>`);
    setView(v, 'match'); bindReciter(v);
    $('#go', v).onclick = () => startSession({ mode: 'match', label: 'Match Mode', bestKey: 'match', rounds: E.MATCH_ROUNDS.map((r) => ({ title: `Round ${r.n}: ${r.title}`, blurb: r.blurb, mult: r.mult, lifelines: 1, intro: true, questions: E.matchRound(r), n: r.n })) });
  }

  /* ---------- SETUP: jackpot ---------- */
  function viewJackpot() {
    const v = h(`<div class="setup card">
      <p class="eyebrow">Timed challenge</p><h1>Jackpot</h1>
      <p class="lead">One countdown for the whole game. Questions keep coming: answer as many as you can. Short verses, four options each.</p>
      <div class="setup-grid"><div><h3>Duration</h3>${chipGroup('dur', [[120, '2 minutes'], [180, '3 minutes']], 120)}</div><div>${reciterSelect()}</div></div>
      <p class="muted small">Correct: 10 points, +5 if you answer within 4 seconds, plus a streak bonus. A wrong answer breaks your streak. Recitation does not auto-play here, but you can tap play.</p>
      <div class="row"><button class="btn primary big" id="go">${ICON.bolt} Start Jackpot</button><a class="btn ghost" href="#/">Back</a></div>
    </div>`);
    setView(v, 'jackpot'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => startJackpot(+readChips(v, 'dur'));
  }

  /* ---------- SETUP: surah specific ---------- */
  function viewSurah() {
    const v = h(`<div class="surah-page">
      <div class="card head"><p class="eyebrow">Surah practice</p><h1>Choose a Surah</h1>
        <p class="lead">Every question comes from the Surah you pick. Practise meanings, verse numbers, next verses and missing words.</p>
        <input id="q" class="search" type="search" placeholder="Search by name or number (e.g. Fil, 105, الفيل)" autocomplete="off"></div>
      <div class="surah-grid" id="grid">${SURAHS.map((s) => `<button class="surah-tile" data-n="${s.n}" data-search="${esc((s.n + ' ' + s.en + ' ' + s.ar + ' ' + s.bn).toLowerCase())}"><span class="sn"><i>${s.n}</i></span><span class="sar" lang="ar">${esc(s.ar)}</span><span class="sen">${esc(s.en)}</span><span class="sinfo">${s.count} verses · ${s.type === 'meccan' ? 'Makki' : 'Madani'}</span></button>`).join('')}</div>
      <p class="muted center none" id="none" hidden>No Surah matches that search.</p></div>`);
    setView(v, 'surah');
    const q = $('#q', v);
    q.oninput = () => { const t = q.value.trim().toLowerCase(); let n = 0; $$('.surah-tile', v).forEach((b) => { const ok = !t || b.dataset.search.includes(t); b.hidden = !ok; if (ok) n++; }); $('#none', v).hidden = n > 0; };
    $('#grid', v).onclick = (e) => { const b = e.target.closest('.surah-tile'); if (b) openSurahSetup(+b.dataset.n); };
  }
  function openSurahSetup(n) {
    const s = nameOf(n);
    const m = modal(`<p class="eyebrow">Surah ${s.n} · ${s.count} verses</p><h2><span lang="ar" class="ar-inline">${esc(s.ar)}</span> ${esc(s.en)}</h2>
      <p class="muted">${esc(s.bn)}</p>
      <h3>Difficulty</h3>${chipGroup('diff', [['easy', 'Easy', 'Meanings & words'], ['medium', 'Medium', 'Adds verse numbers'], ['hard', 'Hard', 'Next verse & recall']], 'easy')}
      <h3>Questions</h3>${chipGroup('count', [[5, '5'], [10, '10'], [15, '15'], [20, '20']], 10)}
      ${reciterSelect('m-reciter')}
      <div class="row"><button class="btn primary big" id="go">${ICON.play} Start</button><button class="btn ghost" data-close>Cancel</button></div>`, { cls: 'wide' });
    bindChips(m.el); bindReciter(m.el, 'm-reciter');
    $('#go', m.el).onclick = () => {
      const diff = readChips(m.el, 'diff'), count = +readChips(m.el, 'count');
      const qs = E.surahQuiz(n, diff, count); m.close();
      if (!qs.length) { toast('Could not build questions for this Surah.'); return; }
      startSession({ mode: 'surah', label: `${s.en} · ${diff[0].toUpperCase() + diff.slice(1)}`, bestKey: 'surah', surah: n, rounds: [{ title: '', questions: qs, mult: 1, lifelines: 2 }] });
    };
  }

  /* ---------- QUIZ SESSION ---------- */
  const arSize = (w) => (w <= 8 ? 'xl' : w <= 16 ? 'lg' : w <= 30 ? 'md' : w <= 55 ? 'sm' : 'xs');
  function startSession(cfg) {
    const sess = Object.assign({ ri: 0, qi: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], roundScores: [] }, cfg);
    sess.total = sess.rounds.reduce((t, r) => t + r.questions.length, 0);
    location.hash = '#/play';
    runSession(sess);
  }
  function runSession(sess) {
    const shell = h(`<section class="quiz">
      <div class="qtop">
        <button class="btn ghost small" data-act="quit" aria-label="Quit quiz">${ICON.cross} Quit</button>
        <div class="qmeta"><span class="pill" data-label></span><span class="qcount" data-count></span></div>
        <div class="qstats"><span class="stat star">${ICON.star}<b data-score>0</b></span><span class="stat streak" data-streak hidden>${ICON.flame}<b>0</b></span></div>
      </div>
      <div class="progress" aria-hidden="true"><i data-prog></i></div>
      <div class="stage" data-stage></div>
    </section>`);
    setView(shell, 'play');
    $('[data-label]', shell).textContent = sess.label;
    let timer = null, alive = true;
    const stage = $('[data-stage]', shell);
    const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
    cleanup = () => { alive = false; stopTimer(); document.removeEventListener('keydown', onKey); };
    let current = null;
    const onKey = (e) => {
      if (!alive || e.target.closest('input,select,textarea') || document.querySelector('.modal-back')) return;
      if (/^[1-4]$/.test(e.key) && current && !current.answered) { const b = $$('.opt', stage)[+e.key - 1]; if (b && !b.disabled) b.click(); }
      else if ((e.key === 'Enter' || e.key === ' ') && current && current.answered) { const nb = $('[data-next]', stage); if (nb) { e.preventDefault(); nb.click(); } }
      else if (e.key.toLowerCase() === 'p' && current) { const pb = $('[data-play]', stage); if (pb) pb.click(); }
    };
    document.addEventListener('keydown', onKey);
    $('[data-act="quit"]', shell).onclick = () => {
      const m = modal(`<h2>Quit this quiz?</h2><p class="muted">Your progress in this game will be lost.</p><div class="row end"><button class="btn ghost" data-close>Keep playing</button><button class="btn danger" id="yes">Quit</button></div>`);
      $('#yes', m.el).onclick = () => { m.close(); location.hash = '#/'; };
    };
    const updateStats = () => {
      $('[data-score]', shell).textContent = sess.score;
      const st = $('[data-streak]', shell); st.hidden = sess.streak < 2; $('b', st).textContent = sess.streak;
    };
    const done = (qIndex) => { $('[data-prog]', shell).style.width = `${(qIndex / sess.total) * 100}%`; };
    let globalIndex = 0;

    function roundIntro() {
      const r = sess.rounds[sess.ri];
      stage.replaceChildren(h(`<div class="round-intro anim-pop"><span class="rn">${esc(r.title.split(':')[0])}</span><h2>${esc(r.title.split(':')[1] || r.title)}</h2><p class="lead">${esc(r.blurb || '')}</p>
        <ul class="chips"><li>${r.questions.length} questions</li><li>×${r.mult} points</li><li>${r.lifelines} × 50:50</li></ul>
        <button class="btn primary big" data-go>Start round ${ICON.arrow}</button></div>`));
      $('[data-go]', stage).onclick = () => { SFX.click(); sess.qi = 0; r.lifeLeft = r.lifelines; showQuestion(); };
      $('[data-count]', shell).textContent = r.title.split(':')[0];
    }

    function showQuestion() {
      if (!alive) return;
      const r = sess.rounds[sess.ri], q = r.questions[sess.qi];
      if (r.lifeLeft == null) r.lifeLeft = r.lifelines;
      current = { q, answered: false, hidden: [] };
      const art = artFor(q.art.s, q.art.a);
      const hideArt = !settings.art ? 'off' : q.art.hideUntilAnswered ? 'hidden' : 'show';
      const full = q.verse;
      const arHtml = q.show.ar === true ? esc(full.ar) : q.show.ar === 'partial' ? esc(q.partial) : '';
      const bnHtml = q.show.bn === true ? esc(full.bn) : '';
      const optHtml = q.options.map((o, i) => {
        let inner;
        if (o.title) inner = `<span class="o-main"><span class="o-ar" lang="ar">${esc(o.arabic)}</span><span class="o-en">${esc(o.title)}</span></span><span class="o-sub">${esc(o.sub)}</span>`;
        else if (o.bn) inner = `<span class="o-bn">${esc(o.bn)}</span>`;
        else if (o.ar) inner = `<span class="o-arv" lang="ar" dir="rtl">${esc(o.ar)}</span>`;
        else inner = `<span class="o-num">Verse ${o.num}</span>`;
        return `<button class="opt ${o.title ? 'opt-surah' : o.num ? 'opt-num' : 'opt-text'} anim-opt" style="--i:${i}" data-i="${i}"><span class="k">${i + 1}</span>${inner}</button>`;
      }).join('');
      const node = h(`<div class="qwrap anim-slide">
        <div class="qcard ${hideArt}">
          <div class="art ${hideArt}" data-art><div class="art-svg">${art.svg}</div><div class="art-cover" aria-hidden="true"><span>?</span></div><div class="art-cap">${esc(art.label)}</div></div>
          <div class="vbox">
            <div class="prompt">${esc(q.prompt)}</div>
            <div class="arabic ${arSize(Math.max(full.w, 1))} ${q.show.ar ? '' : 'none'}" lang="ar" dir="rtl" data-ar>${arHtml}</div>
            <div class="bangla" lang="bn" data-bn>${bnHtml}</div>
            <div class="audiobar" data-audio><button class="play" data-play aria-label="Play recitation">${ICON.play}</button>
              <div class="ab-mid"><div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="ab-prog"><i data-aprog></i></div></div>
              <span class="ab-name" data-aname>${esc(reciterName())}</span></div>
          </div>
          <div class="timer" data-timer><svg viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="27"/><circle class="fg" cx="32" cy="32" r="27" data-ring/></svg><b data-secs>${q.jackpot ? '' : Math.ceil(q.time)}</b></div>
        </div>
        <div class="options ${q.options[0].title ? 'grid2' : 'stack'}" data-options>${optHtml}</div>
        <div class="lifebar">${r.lifelines && !q.jackpot ? `<button class="btn small ghost" data-5050 ${r.lifeLeft > 0 ? '' : 'disabled'}>${ICON.half} 50:50 <small>(${r.lifeLeft} left)</small></button>` : ''}</div>
        <div class="feedback" data-fb hidden aria-live="polite"></div>
      </div>`);
      stage.replaceChildren(node);
      $('[data-count]', shell).textContent = r.title && sess.rounds.length > 1 ? `${r.title.split(':')[0]} · Q ${sess.qi + 1}/${r.questions.length}` : `Question ${globalIndex + 1} of ${sess.total}`;
      updateStats(); done(globalIndex);
      // audio
      const playBtn = $('[data-play]', node), audioBar = $('[data-audio]', node), prog = $('[data-aprog]', node);
      const sync = () => { const on = AUDIO.playing && AUDIO.current && AUDIO.current.s === q.audio.s && AUDIO.current.a === q.audio.a; audioBar.classList.toggle('playing', !!on); playBtn.innerHTML = on ? ICON.pause : ICON.play; };
      const off = AUDIO.on((type) => {
        if (type === 'error') { audioBar.classList.add('err'); $('[data-aname]', node).textContent = 'Audio unavailable (offline?)'; }
        if (type === 'blocked') $('[data-aname]', node).textContent = 'Tap play to listen';
        if (type === 'play' || type === 'playing') audioBar.classList.remove('err');
        sync();
      });
      const onTime = () => { const a = AUDIO.el; if (a.duration) prog.style.width = `${(a.currentTime / a.duration) * 100}%`; };
      AUDIO.el.addEventListener('timeupdate', onTime);
      const prevCleanup = cleanup;
      current.dispose = () => { off(); AUDIO.el.removeEventListener('timeupdate', onTime); };
      cleanup = () => { current && current.dispose && current.dispose(); prevCleanup(); };
      playBtn.onclick = () => { AUDIO.toggle(q.audio.s, q.audio.a, settings.reciter); };
      if (settings.autoplay && q.audio.auto) { AUDIO.play(q.audio.s, q.audio.a, settings.reciter); }
      // timer
      const ring = $('[data-ring]', node), secs = $('[data-secs]', node), timerEl = $('[data-timer]', node);
      const C = 2 * Math.PI * 27; ring.style.strokeDasharray = C;
      const t0 = performance.now(); let lastTick = -1;
      const timeLeft = () => Math.max(0, q.time - (performance.now() - t0) / 1000);
      current.timeLeft = timeLeft;
      stopTimer();
      timer = setInterval(() => {
        const left = timeLeft(), f = left / q.time;
        ring.style.strokeDashoffset = C * (1 - f); secs.textContent = Math.ceil(left);
        timerEl.dataset.state = f > 0.5 ? 'ok' : f > 0.25 ? 'warn' : 'low';
        if (left <= 3.05 && Math.ceil(left) !== lastTick && left > 0) { lastTick = Math.ceil(left); SFX.tick(); }
        if (left <= 0) { stopTimer(); answer(-1); }
      }, 100);
      ring.style.strokeDashoffset = 0; timerEl.dataset.state = 'ok';
      // options
      $('[data-options]', node).onclick = (e) => { const b = e.target.closest('.opt'); if (b && !b.disabled && !current.answered) answer(+b.dataset.i); };
      const lb = $('[data-5050]', node);
      if (lb) lb.onclick = () => {
        if (r.lifeLeft <= 0 || current.answered) return;
        r.lifeLeft--; current.helped = true; SFX.click();
        const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer); E.shuffle(wrong).slice(0, 2).forEach((i) => { const b = $$('.opt', node)[i]; b.disabled = true; b.classList.add('gone'); });
        lb.disabled = true; lb.querySelector('small').textContent = `(${r.lifeLeft} left)`;
      };
    }

    function reveal(node, q) {
      const full = q.verse;
      $('[data-art]', node).classList.remove('hidden'); $('.qcard', node).classList.remove('hidden');
      const ar = $('[data-ar]', node);
      if (q.show.ar !== true) { ar.classList.remove('none'); ar.textContent = full.ar; ar.classList.add('revealed'); }
      const bn = $('[data-bn]', node); if (q.show.bn !== true) { bn.textContent = full.bn; bn.classList.add('revealed'); }
    }

    function answer(idx) {
      if (!current || current.answered) return;
      stopTimer(); current.answered = true;
      const r = sess.rounds[sess.ri], q = current.q, node = $('.qwrap', stage);
      const timedOut = idx < 0, ok = idx === q.answer, left = current.timeLeft();
      let pts = 0;
      if (ok) { sess.streak++; sess.bestStreak = Math.max(sess.bestStreak, sess.streak); pts = E.score(q, left, sess.streak, r.mult, current.helped); sess.score += pts; sess.correct++; SFX.correct(); }
      else { sess.streak = 0; sess.wrong++; SFX.wrong(); }
      r.pts = (r.pts || 0) + pts; r.right = (r.right || 0) + (ok ? 1 : 0);
      sess.log.push({ q, chosen: idx, ok, pts, timedOut, sec: q.time - left, round: sess.ri });
      $$('.opt', node).forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (i === idx) b.classList.add('wrong'); else b.classList.add('dim'); });
      $('.qcard', node).classList.add(ok ? 'is-ok' : 'is-bad');
      $('[data-timer]', node).dataset.state = ok ? 'ok' : 'low';
      reveal(node, q);
      updateStats();
      const s = nameOf(q.verse.s);
      const isLast = sess.qi + 1 >= r.questions.length && sess.ri + 1 >= sess.rounds.length;
      const fb = $('[data-fb]', node); fb.hidden = false; fb.className = `feedback ${ok ? 'ok' : 'bad'} anim-pop`;
      fb.innerHTML = `<div class="fb-head"><span class="fb-ico">${ok ? ICON.check : ICON.cross}</span><div><b>${ok ? 'Correct!' : timedOut ? "Time's up!" : 'Not quite.'}</b>${ok ? `<span class="pts">+${pts} points${q.time && left / q.time > 0.6 ? ' · quick!' : ''}</span>` : ''}</div></div>
        <p class="fb-ans">This is <b>Surah ${esc(s.en)}</b> <span lang="ar" class="ar-inline">${esc(s.ar)}</span>, verse <b>${q.verse.a}</b> <span class="muted">(${q.verse.s}:${q.verse.a})</span> — “${esc(s.bn)}”.</p>
        <button class="btn primary big" data-next>${isLast ? 'See results' : 'Next'} ${ICON.arrow}</button>`;
      $('[data-next]', node).onclick = next;
      setTimeout(() => { const nb = $('[data-next]', node); if (nb && alive) nb.focus({ preventScroll: true }); }, 50);
      fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function next() {
      if (!alive) return;
      SFX.click();
      current && current.dispose && current.dispose(); current = null; AUDIO.stop();
      globalIndex++; sess.qi++;
      const r = sess.rounds[sess.ri];
      if (sess.qi >= r.questions.length) {
        sess.roundScores.push({ title: r.title, pts: r.pts || 0, right: r.right || 0, total: r.questions.length, mult: r.mult });
        sess.ri++;
        if (sess.ri >= sess.rounds.length) { done(sess.total); finish(sess); return; }
        sess.qi = 0;
        if (sess.rounds[sess.ri].intro) { cleanupDispose(); roundIntro(); return; }
      }
      showQuestion();
    }
    const cleanupDispose = () => { };
    if (sess.rounds[0].intro) roundIntro(); else showQuestion();
  }

  /* ---------- JACKPOT ---------- */
  function startJackpot(duration) {
    location.hash = '#/play';
    const sess = { mode: 'jackpot', duration, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], i: 0 };
    const shell = h(`<section class="quiz jackpot">
      <div class="qtop"><button class="btn ghost small" data-act="quit">${ICON.cross} Quit</button>
        <div class="bigclock" data-clock aria-live="off">${fmtTime(duration)}</div>
        <div class="qstats"><span class="stat star">${ICON.star}<b data-score>0</b></span><span class="stat streak" data-streak hidden>${ICON.flame}<b>0</b></span></div></div>
      <div class="progress clockbar" aria-hidden="true"><i data-prog></i></div>
      <div class="stage" data-stage></div></section>`);
    setView(shell, 'play');
    const stage = $('[data-stage]', shell);
    let alive = true, q = null, qStart = 0, locked = false, timerId = null;
    const t0 = performance.now(); let lastTick = -1;
    const left = () => Math.max(0, duration - (performance.now() - t0) / 1000);
    const onKey = (e) => { if (!alive || document.querySelector('.modal-back')) return; if (/^[1-4]$/.test(e.key) && !locked) { const b = $$('.opt', stage)[+e.key - 1]; if (b) b.click(); } else if (e.key.toLowerCase() === 'p') { const pb = $('[data-play]', stage); if (pb) pb.click(); } };
    document.addEventListener('keydown', onKey);
    cleanup = () => { alive = false; clearInterval(timerId); document.removeEventListener('keydown', onKey); };
    $('[data-act="quit"]', shell).onclick = () => {
      const m = modal(`<h2>Quit Jackpot?</h2><p class="muted">Your score will not be saved.</p><div class="row end"><button class="btn ghost" data-close>Keep playing</button><button class="btn danger" id="yes">Quit</button></div>`);
      $('#yes', m.el).onclick = () => { m.close(); location.hash = '#/'; };
    };
    const clock = $('[data-clock]', shell), prog = $('[data-prog]', shell);
    timerId = setInterval(() => {
      const l = left(); clock.textContent = fmtTime(Math.ceil(l)); prog.style.width = `${(1 - l / duration) * 100}%`;
      clock.classList.toggle('low', l <= 15);
      if (l <= 10 && Math.ceil(l) !== lastTick && l > 0) { lastTick = Math.ceil(l); SFX.tick(); }
      if (l <= 0) { clearInterval(timerId); alive = false; document.removeEventListener('keydown', onKey); AUDIO.stop(); jackpotResults(sess); }
    }, 200);
    const updateStats = () => { $('[data-score]', shell).textContent = sess.score; const st = $('[data-streak]', shell); st.hidden = sess.streak < 2; $('b', st).textContent = sess.streak; };
    function nextQ() {
      if (!alive) return;
      q = E.jackpotNext(sess.i++); locked = false; qStart = performance.now();
      const art = artFor(q.art.s, q.art.a), full = q.verse;
      const node = h(`<div class="qwrap anim-slide fast"><div class="qcard ${settings.art ? 'show' : 'off'}">
        <div class="art ${settings.art ? 'show' : 'off'}"><div class="art-svg">${art.svg}</div></div>
        <div class="vbox"><div class="prompt">Which Surah is this verse from?</div>
          <div class="arabic ${arSize(full.w)}" lang="ar" dir="rtl">${esc(full.ar)}</div>
          <div class="bangla" lang="bn">${esc(full.bn)}</div>
          <div class="audiobar" data-audio><button class="play" data-play aria-label="Play recitation">${ICON.play}</button><div class="ab-mid"><div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="ab-prog"><i></i></div></div><span class="ab-name">${esc(reciterName())}</span></div></div></div>
        <div class="options grid2" data-options>${q.options.map((o, i) => `<button class="opt opt-surah" data-i="${i}"><span class="k">${i + 1}</span><span class="o-main"><span class="o-ar" lang="ar">${esc(o.arabic)}</span><span class="o-en">${esc(o.title)}</span></span><span class="o-sub">${esc(o.sub)}</span></button>`).join('')}</div></div>`);
      stage.replaceChildren(node);
      const pb = $('[data-play]', node), bar = $('[data-audio]', node);
      pb.onclick = () => AUDIO.toggle(q.audio.s, q.audio.a, settings.reciter);
      const off = AUDIO.on(() => { const on = AUDIO.playing; bar.classList.toggle('playing', on); pb.innerHTML = on ? ICON.pause : ICON.play; });
      node.dataset.off = '1'; node._off = off;
      $('[data-options]', node).onclick = (e) => {
        const b = e.target.closest('.opt'); if (!b || locked) return; locked = true;
        const i = +b.dataset.i, ok = i === q.answer, sec = (performance.now() - qStart) / 1000;
        let pts = 0;
        if (ok) { sess.streak++; sess.bestStreak = Math.max(sess.bestStreak, sess.streak); pts = 10 + (sec <= 4 ? 5 : 0) + Math.min(10, Math.max(0, sess.streak - 2) * 2); sess.score += pts; sess.correct++; SFX.correct(); }
        else { sess.streak = 0; sess.wrong++; SFX.wrong(); }
        sess.log.push({ q, chosen: i, ok, pts, sec });
        $$('.opt', node).forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add('correct'); else if (k === i) x.classList.add('wrong'); else x.classList.add('dim'); });
        updateStats();
        const pop = h(`<div class="pop ${ok ? 'ok' : 'bad'}">${ok ? `+${pts}` : `${esc(nameOf(q.verse.s).en)}`}</div>`); b.append(pop);
        setTimeout(() => { off(); AUDIO.stop(); nextQ(); }, ok ? 650 : 1100);
      };
    }
    nextQ();
  }

  /* ---------- RESULTS ---------- */
  function confetti(n = 70) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = h('<div class="confetti" aria-hidden="true"></div>'); const cols = ['#d9b25a', '#1f9d6a', '#f2e6c2', '#2f7fc4', '#c0392b'];
    for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * 0.8}s;animation-duration:${2.2 + Math.random() * 2}s;transform:rotate(${Math.random() * 360}deg)`; box.append(s); }
    document.body.append(box); setTimeout(() => box.remove(), 5200);
  }
  const verdict = (pct) => (pct >= 90 ? ['Outstanding!', 'You know these verses beautifully.'] : pct >= 70 ? ['Great job!', 'Your recognition is strong. Keep going.'] : pct >= 50 ? ['Good effort', 'You are getting there. Practise the surahs you missed.'] : ['Keep learning', 'Every quiz makes the verses more familiar. Try Surah Practice to focus.']);
  const starsFor = (pct) => (pct >= 85 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0);
  function reviewList(log) {
    return `<details class="review"><summary>Review your answers (${log.length})</summary><ol>${log.map((l) => {
      const q = l.q, s = nameOf(q.verse.s);
      const mine = l.chosen >= 0 ? (q.options[l.chosen].title || q.options[l.chosen].num && `Verse ${q.options[l.chosen].num}` || '—') : 'No answer';
      return `<li class="${l.ok ? 'ok' : 'bad'}"><span class="ri">${l.ok ? ICON.check : ICON.cross}</span><div><b>${esc(s.en)} ${q.verse.s}:${q.verse.a}</b> <span class="muted">${esc(q.prompt)}</span>${l.ok ? '' : `<div class="muted small">Your answer: ${esc(mine)}</div>`}<div class="rv" lang="ar" dir="rtl">${esc(q.verse.ar.length > 140 ? q.verse.ar.slice(0, 140) + '…' : q.verse.ar)}</div><div class="rb" lang="bn">${esc(q.verse.bn)}</div></div><button class="btn small ghost" data-listen="${q.verse.s}:${q.verse.a}">${ICON.play}</button></li>`;
    }).join('')}</ol></details>`;
  }
  function bindReview(root) { root.addEventListener('click', (e) => { const b = e.target.closest('[data-listen]'); if (!b) return; const [s, a] = b.dataset.listen.split(':').map(Number); AUDIO.toggle(s, a, settings.reciter); }); }
  function resultsView({ title, sess, extra, again, accKey }) {
    const total = sess.log.length, pct = total ? Math.round((sess.correct / total) * 100) : 0, [vt, vs] = verdict(pct), st = starsFor(pct);
    const avg = total ? (sess.log.reduce((t, l) => t + (l.sec || 0), 0) / total).toFixed(1) : '0';
    const v = h(`<div class="results card anim-pop">
      <p class="eyebrow">${esc(title)}</p><h1>${vt}</h1><p class="lead">${vs}</p>
      <div class="stars">${[0, 1, 2].map((i) => `<span class="${i < st ? 'on' : ''}" style="--d:${i * 0.2}s">${ICON.star}</span>`).join('')}</div>
      <div class="bigscore"><span>${sess.score}</span><small>points</small>${extra && extra.newBest ? '<em class="newbest">New best!</em>' : best[accKey] ? `<em>Best: ${best[accKey]}</em>` : ''}</div>
      <div class="stat-grid">
        <div><b>${sess.correct}</b><span>Correct</span></div><div><b>${sess.wrong}</b><span>Incorrect</span></div>
        <div><b>${pct}%</b><span>Accuracy</span></div><div><b>${sess.bestStreak}</b><span>Best streak</span></div>
        <div><b>${avg}s</b><span>Avg. time</span></div><div><b>${total}</b><span>Answered</span></div></div>
      ${extra && extra.html || ''}
      <div class="row center"><button class="btn primary big" data-again>${ICON.play} Play again</button><a class="btn big ghost" href="#/">${ICON.home} Home</a></div>
      ${reviewList(sess.log)}</div>`);
    setView(v, 'results'); bindReview(v);
    $('[data-again]', v).onclick = again;
    if (pct >= 60) { SFX.fanfare(); confetti(pct >= 85 ? 110 : 60); }
  }
  function finish(sess) {
    location.hash = '#/results';
    if (sess.mode === 'match') {
      const nb = setBest('match', sess.score);
      const rows = sess.roundScores.map((r) => `<tr><td>${esc(r.title)}</td><td>${r.right}/${r.total}</td><td>×${r.mult}</td><td><b>${r.pts}</b></td></tr>`).join('');
      resultsView({ title: 'Match Mode complete', sess, accKey: 'match', extra: { newBest: nb, html: `<table class="rounds"><thead><tr><th>Round</th><th>Correct</th><th>Multiplier</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table>` }, again: viewMatch });
    } else if (sess.mode === 'surah') {
      const key = 'surah'; const nb = setBest(key, sess.score);
      resultsView({ title: sess.label, sess, accKey: key, extra: { newBest: nb, html: `<p class="center"><a class="btn small" href="#/surah">Practise another Surah</a></p>` }, again: () => { startSession(Object.assign({}, sess, { ri: 0, qi: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], roundScores: [], rounds: [{ title: '', questions: E.surahQuiz(sess.surah, sess.rounds[0].questions[0].diff, sess.rounds[0].questions.length), mult: 1, lifelines: 2 }] })); } });
    } else {
      const nb = setBest('general', sess.score);
      resultsView({ title: 'Guess the Surah', sess, accKey: 'general', extra: { newBest: nb }, again: viewGeneral });
    }
  }
  function jackpotResults(sess) {
    location.hash = '#/results';
    const key = sess.duration === 180 ? 'jackpot3' : 'jackpot2';
    const nb = setBest(key, sess.score); setBest('jackpot', sess.score);
    resultsView({ title: `Jackpot · ${sess.duration / 60} minutes`, sess, accKey: key, extra: { newBest: nb, html: '<p class="muted center small">Time is up! Here is how you did.</p>' }, again: viewJackpot });
  }

  /* ---------- router ---------- */
  const routes = { '': viewHome, '#/': viewHome, '#/general': viewGeneral, '#/match': viewMatch, '#/jackpot': viewJackpot, '#/surah': viewSurah };
  let lastHash = null;
  function route() {
    const hsh = location.hash;
    if (hsh === '#/play' || hsh === '#/results') {
      if (app.firstElementChild && (app.firstElementChild.classList.contains('quiz') || app.firstElementChild.classList.contains('results'))) return;   // our own navigation
      location.hash = '#/'; return;
    }
    // leaving a running quiz via browser back/nav: just switch
    (routes[hsh] || viewHome)();
  }
  window.addEventListener('hashchange', route);
  $('#nav-toggle').onclick = () => document.body.classList.toggle('nav-open');
  $$('.nav a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('nav-open')));
  document.addEventListener('click', (e) => { if (e.target.closest('.brand')) SFX.click(); });
  G.APP = { route };
  route();
  document.body.classList.add('ready');
})((window.GTV = window.GTV || {}));
