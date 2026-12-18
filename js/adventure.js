/* Guess the Verse - Adventure modes: Mystery Detective, Surah Escape Room, Boss Battles, Treasure Hunt, Garden, Story Chain, Word Cloud.
 * Built on GTV.ADV (adv-core.js). Each mode registers a route; screens are drawn with inline SVG and CSS animation. */
(function (G) {
  'use strict';
  const { UI, ENGINE: E, PROG: PR, I18N, SFX, ADV, ADVDATA: D, ADVART: ART } = G;
  const { T, N, $, $$, h, esc, ic, setView, toast, modal, chipGroup, bindChips, readChips, confetti, burstAt } = UI;
  const { frame, finish, ask, bank, sortable, keywords, L, sn, tr, sleep, hearts, NAMEHTML, adv, save, trv } = ADV;
  const { shuffle, pick } = E, SURAHS = G.SURAHS;

  /* ---------- shared setup page ---------- */
  function setup(id, icon, optsHtml, onStart, { noteKey } = {}) {
    const v = h(`<div class="adv-setup card"><div class="adv-hero">${ART.scene(id)}</div><p class="eyebrow">${ic(icon)} ${T('adv.eyebrow.adventure')}</p><h1>${T('m.adv.' + id + '.title')}</h1><p class="lead">${T('adv.' + id + '.lead')}</p>
      ${optsHtml || ''}${noteKey ? `<p class="note">${ic('info')} <span>${T(noteKey)}</span></p>` : ''}
      <div class="row"><button class="btn primary big" id="go">${UI.ICON.play} ${T('n.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, id); bindChips(v);
    $('#go', v).onclick = () => onStart(v);
    return v;
  }
  const diffOpts = (sel = 'easy') => `<div class="setup-grid"><div><h3>${ic('flame')} ${T('common.diff')}</h3>${chipGroup('diff', ['easy', 'medium', 'hard'].map((d) => [d, T('diff.' + d), '', { easy: 'sprout', medium: 'mountain', hard: 'flame' }[d]]), sel)}</div></div>`;
  const route = (id, fn) => { UI.routes['#/' + id] = fn; };
  const sceneBanner = (id, extra = '') => `<div class="adv-hero small ${extra}">${ART.scene(id)}</div>`;

  /* =============================================================== 1. MYSTERY VERSE DETECTIVE */
  function detectiveCase() {
    const THEMES = (G.STORIES && G.STORIES.THEMES) || [], TALES = (G.STORIES && G.STORIES.TALES) || [], FIG = (G.STORIES && G.STORIES.FIGURES) || {};
    for (let tries = 0; tries < 40; tries++) {
      const n = pick(D.FAMOUS_SURAHS), w = keywords(n, ADV.lang(), 6);
      if (w.length < 3) continue;
      const clues = [{ ic: '🔤', t: T('adv.det.c.word', { a: esc(w[0].w), b: esc(w[1].w) }) },
        { ic: '📍', t: T('adv.det.c.type', { t: T(SURAHS[n - 1].type === 'meccan' ? 'adv.makki' : 'adv.madani') }) },
        { ic: '🔢', t: T('adv.det.c.count', { n: N(SURAHS[n - 1].count) }) }];
      const th = THEMES.find((x) => x.s === n), tale = TALES.find((x) => x.s.includes(n));
      if (th) clues.push({ ic: '💡', t: T('adv.det.c.theme', { t: esc(L(th)) }) });
      else if (tale) clues.push({ ic: '🧑‍🦱', t: T('adv.det.c.prophet', { who: esc(L(FIG[tale.w])) }) });
      else clues.push({ ic: '🔤', t: T('adv.det.c.word2', { a: esc(w[2].w), b: esc((w[3] || w[2]).w) }) });
      clues.push({ ic: '📖', t: T('adv.det.c.start'), ar: E.verse(n, 1).ar.split(/\s+/).slice(0, 6).join(' ') + ' …', trh: trv(E.verse(n, 1), 6), sa: [n, 1] });
      const opts = shuffle([n, ...shuffle(D.FAMOUS_SURAHS.filter((x) => x !== n)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3)]);
      return { n, clues, opts };
    }
    return null;
  }
  function viewDetective() {
    setup('detective', 'target', `<div class="setup-grid"><div><h3>${ic('list')} ${T('adv.det.cases')}</h3>${chipGroup('count', [3, 5, 8].map((c) => [c, N(c), '', 'hash']), 5)}</div></div>`, (v) => playDetective(+readChips(v, 'count')), { noteKey: 'adv.det.note' });
  }
  function playDetective(rounds) {
    const f = frame('target', T('m.adv.detective.title'), 'adv-det'); let i = 0, total = 0, solved = 0, used = 0;
    const next = () => {
      if (!f.alive()) return;
      if (i >= rounds) { const st = solved >= rounds ? 3 : solved >= Math.ceil(rounds * 0.6) ? 2 : solved ? 1 : 0; finish(f, { id: 'adv_detective', icon: 'target', title: T('adv.det.done'), score: total, stars: st, win: solved > 0, lines: [T('adv.det.solved', { a: N(solved), b: N(rounds) }), T('adv.det.avg', { n: solved ? N((used / solved).toFixed(1).replace(/\.0$/, '')) : N(0) })], xp: solved * 12 + 10, coins: solved * 3, again: () => playDetective(rounds) }); return; }
      const c = detectiveCase(); let shown = 0, over = false;
      f.count(T('adv.case', { n: N(i + 1), t: N(rounds) }), (i / rounds) * 100);
      f.stage.innerHTML = `${sceneBanner('detective', 'det')}<div class="adv-det-top"><b>${T('adv.det.case', { n: N(i + 1) })}</b><span class="adv-pts" data-pts>${ic('star')} <i>100</i></span></div>
        <div class="adv-notes" data-notes></div><div class="row center"><button class="btn small" data-more>${ic('eye')} ${T('adv.det.more')}</button></div><div data-q class="adv-qhost"></div>`;
      const notes = $('[data-notes]', f.stage), pts = $('[data-pts] i', f.stage), more = $('[data-more]', f.stage);
      const cur = () => 120 - 20 * shown;
      const reveal = () => {
        if (shown >= c.clues.length || over) return; const cl = c.clues[shown++];
        const n = h(`<div class="adv-note"><span class="e">${cl.ic}</span><div><small>${T('adv.det.clue', { n: N(shown) })}</small><p>${cl.t}</p>${cl.ar ? `<div class="adv-ar" lang="ar" dir="rtl">${esc(cl.ar)}</div>${cl.trh || ''}${cl.sa ? ADV.sayRow(cl.sa[0], cl.sa[1]) : ''}` : ''}</div></div>`);
        notes.append(n); SFX.click(); pts.textContent = N(cur()); if (shown >= c.clues.length) more.hidden = true; n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      reveal(); more.onclick = reveal;
      const q = { p: T('adv.det.who'), opts: c.opts.map(NAMEHTML), a: c.opts.indexOf(c.n), ex: T('adv.det.fb', { name: esc(sn(c.n)) }) };
      const ctl = ask($('[data-q]', f.stage), q, {
        multi: true,
        onWrong: () => { if (shown < c.clues.length) { reveal(); toast(T('adv.det.wrong')); } else { over = true; ctl.answer(-1); } },
        onDone: (ok) => {
          over = true; more.hidden = true; if (ok) { total += cur(); solved++; used += shown; $('[data-pts]', f.stage).classList.add('pop'); f.stage.querySelector('.adv-hero').classList.add('solved'); }
          const row = h(`<div class="row center"><span class="adv-stamp ${ok ? 'ok' : 'bad'}">${ok ? T('adv.det.stamp.ok') : T('adv.det.stamp.bad')}</span><button class="btn primary" data-n>${i + 1 >= rounds ? T('adv.finish') : T('next')} ${UI.ICON.arrow}</button></div>`);
          f.stage.append(row); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('[data-n]', row).onclick = () => { i++; next(); };
        },
      });
    };
    next();
  }
  route('detective', viewDetective);

  /* =============================================================== 2. SURAH ESCAPE ROOM */
  const ROOMS = { wood: { time: 90, d: 'easy', c: '#8a6038' }, iron: { time: 75, d: 'medium', c: '#7b8794' }, gold: { time: 60, d: 'hard', c: '#e0a82e' } };
  const lockSvg = (open) => `<svg class="adv-pad ${open ? 'open' : ''}" viewBox="0 0 40 48" aria-hidden="true"><path class="sh" d="M10 22v-7a10 10 0 0120 0v7" fill="none" stroke="#a97a14" stroke-width="5" stroke-linecap="round"/><rect x="5" y="22" width="30" height="22" rx="6" fill="#f0c24a" stroke="#a97a14" stroke-width="3"/><circle cx="20" cy="32" r="3.500" fill="#6b4a2f"/><path d="M20 34v5" stroke="#6b4a2f" stroke-width="3" stroke-linecap="round"/></svg>`;
  function viewEscape() {
    setup('escape', 'puzzle', `<div class="setup-grid"><div><h3>${ic('lock')} ${T('adv.esc.room')}</h3>${chipGroup('room', Object.keys(ROOMS).map((k) => [k, T('adv.esc.room.' + k), T('sec', { n: ROOMS[k].time }), 'clock']), 'wood')}</div></div>`, (v) => playEscape(readChips(v, 'room')), { noteKey: 'adv.esc.note' });
  }
  function playEscape(room) {
    const R = ROOMS[room], f = frame('puzzle', T('m.adv.escape.title'), 'adv-esc'); let streak = 0, left = R.time, wrong = 0, correct = 0, over = false, tm = null;
    f.stage.innerHTML = `<div class="adv-esc-top"><div class="adv-clock"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" stroke-width="4"/><circle data-ring cx="18" cy="18" r="15" fill="none" stroke="var(--green)" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" transform="rotate(-90 18 18)"/></svg><b data-left>${N(left)}</b></div>
      <div class="adv-door" data-door style="--dc:${R.c}"><div class="dl"></div><div class="dr"></div><div class="glowlight"></div><div class="locks" data-locks>${Array.from({ length: 5 }, () => lockSvg(false)).join('')}</div></div></div><p class="adv-streaktxt" data-st></p><div data-q class="adv-qhost"></div>`;
    const door = $('[data-door]', f.stage), locks = () => $$('.adv-pad', f.stage), ring = $('[data-ring]', f.stage), lt = $('[data-left]', f.stage), st = $('[data-st]', f.stage);
    const setLocks = () => { locks().forEach((l, i) => l.classList.toggle('open', i < streak)); st.textContent = T('adv.esc.streak', { n: N(streak), t: N(5) }); f.count(T('adv.esc.streak', { n: N(streak), t: N(5) }), (streak / 5) * 100); };
    const end = (win) => {
      if (over) return; over = true; clearInterval(tm);
      if (win) { door.classList.add('opened'); SFX.fanfare(); confetti(60); }
      else { door.classList.add('stuck'); SFX.wrong(); }
      setTimeout(() => { if (!f.alive()) return; finish(f, { id: 'adv_escape', icon: 'puzzle', title: T(win ? 'adv.esc.win' : 'adv.esc.lose'), score: win ? correct * 10 + left * 2 : correct * 5, stars: win ? (wrong <= 1 ? 3 : wrong <= 3 ? 2 : 1) : 0, win, lines: [T('adv.esc.l1', { n: N(correct) }), T('adv.esc.l2', { n: N(wrong) }), win ? T('adv.esc.l3', { n: N(left) }) : T('adv.esc.l4')], xp: win ? 25 + correct * 3 : correct * 3, coins: win ? 10 + Math.ceil(left / 10) : 0, again: () => playEscape(room) }); }, win ? 1500 : 1100);
    };
    tm = setInterval(() => { if (!f.alive()) { clearInterval(tm); return; } left--; lt.textContent = N(Math.max(0, left)); ring.style.strokeDashoffset = (94.2 * (1 - left / R.time)).toFixed(1); if (left <= 10 && left > 0) { SFX.tick(); lt.parentNode.classList.add('hurry'); } if (left <= 0) end(false); }, 1000);
    const ask1 = () => {
      if (over) return; const q = bank.make(R.d);
      ask($('[data-q]', f.stage), q, { onDone: (ok) => {
        if (ok) { correct++; streak++; setLocks(); } else { wrong++; streak = 0; door.classList.add('shake'); setTimeout(() => door.classList.remove('shake'), 500); setLocks(); }
        if (streak >= 5) { end(true); return; } setTimeout(ask1, ok ? 750 : 1700);
      } });
    };
    setLocks(); ask1();
  }
  route('escape', viewEscape);

  /* =============================================================== 3. BOSS BATTLES */
  const BOSSES = [
    { en: 'The Forgetful Dragon', bn: 'ভুলোমনা ড্রাগন', hue: 0 }, { en: 'Lazy Ogre', bn: 'অলস দানব', hue: 80 }, { en: 'Doubt Golem', bn: 'সন্দেহের পাথর-দানব', hue: 160 },
    { en: 'Pride Giant', bn: 'অহংকারী দৈত্য', hue: 220 }, { en: 'Shadow Beast', bn: 'ছায়া-জন্তু', hue: 290 },
  ];
  function viewBoss() {
    const st = adv.boss = adv.boss || { lvl: 1 }; const cur = st.lvl, upto = Math.max(20, Math.ceil((cur + 4) / 10) * 10);
    const cells = Array.from({ length: upto }, (_, k) => k + 1).map((l) => `<button class="adv-lvl ${l % 10 === 0 ? 'boss' : ''} ${l < cur ? 'done' : l === cur ? 'cur' : 'lock'}" data-l="${l}" ${l > cur ? 'disabled' : ''}>${l % 10 === 0 ? '👹' : N(l)}${l < cur ? '<i>✓</i>' : ''}</button>`).join('');
    const v = h(`<div class="adv-setup card"><div class="adv-hero">${ART.scene('boss')}</div><p class="eyebrow">${ic('trophy')} ${T('adv.eyebrow.adventure')}</p><h1>${T('m.adv.boss.title')}</h1><p class="lead">${T('adv.boss.lead')}</p>
      <div class="adv-lvlgrid" data-grid>${cells}</div><p class="note">${ic('info')} <span>${T('adv.boss.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${UI.ICON.play} ${T('adv.boss.play', { n: N(cur) })}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, 'boss'); let sel = cur;
    $('[data-grid]', v).onclick = (e) => { const b = e.target.closest('.adv-lvl'); if (!b || b.disabled) return; sel = +b.dataset.l; $$('.adv-lvl', v).forEach((x) => x.classList.toggle('sel', x === b)); $('#go', v).lastChild.textContent = ' ' + T('adv.boss.play', { n: N(sel) }); SFX.click(); };
    $('#go', v).onclick = () => playBoss(sel);
    const c = $('.adv-lvl.cur', v); if (c) c.scrollIntoView({ block: 'nearest' });
  }
  function playBoss(lvl) {
    const isBoss = lvl % 10 === 0, B = BOSSES[(lvl / 10 - 1 + BOSSES.length) % BOSSES.length], d = lvl < 4 ? 'easy' : lvl < 9 ? 'medium' : 'hard';
    const f = frame('trophy', isBoss ? L(B) : T('adv.lvl', { n: N(lvl) }), 'adv-boss'); let hp = isBoss ? 8 : 5, maxHp = hp, lives = 3, correct = 0, asked = 0, over = false;
    f.stage.innerHTML = `<div class="adv-bosshead ${isBoss ? 'is-boss' : ''}" ${isBoss ? `style="--hue:${B.hue}deg"` : ''}>${isBoss ? ART.scene('boss') : ART.scene('detective').replace('adv-scene', 'adv-scene')}<div class="adv-bossbar"><span>${isBoss ? esc(L(B)) : T('adv.lvl', { n: N(lvl) })}</span><div class="hp"><i data-hp></i></div></div></div>
      <div class="adv-lives" data-lives></div><div data-q class="adv-qhost"></div>`;
    if (!isBoss) $('.adv-bosshead', f.stage).innerHTML = `<div class="adv-lvlbanner"><span>${N(lvl)}</span><div class="hp"><i data-hp></i></div></div>`;
    const hpEl = $('[data-hp]', f.stage), lv = $('[data-lives]', f.stage), head = $('.adv-bosshead', f.stage);
    const paint = () => { hpEl.style.width = `${(hp / maxHp) * 100}%`; lv.innerHTML = hearts(lives); f.count(isBoss ? T('adv.boss.hp', { n: N(hp) }) : T('adv.q.of', { a: N(Math.min(asked + 1, maxHp)), t: N(maxHp) }), ((maxHp - hp) / maxHp) * 100); };
    const end = (win) => {
      if (over) return; over = true;
      const first = lvl === adv.boss.lvl; if (win && first) { adv.boss.lvl = lvl + 1; adv.boss.best = Math.max(adv.boss.best || 0, lvl); save(); }
      finish(f, { id: 'adv_boss', icon: 'trophy', title: T(win ? (isBoss ? 'adv.boss.win' : 'adv.lvl.win') : 'adv.boss.lose'), score: correct * 10 + (win ? lives * 10 + (isBoss ? 100 : 20) : 0), stars: win ? lives : 0, win, lines: [T('adv.esc.l1', { n: N(correct) }), win ? T('adv.boss.l2', { n: N(lives) }) : T('adv.boss.l3'), win && first ? T('adv.boss.unlocked', { n: N(lvl + 1) }) : ''].filter(Boolean), xp: win ? (first ? (isBoss ? 70 : 20) : 8) : correct, coins: win ? (first ? (isBoss ? 40 : 6) : 2) : 0, again: () => playBoss(lvl), next: win && first ? { secs: 4, text: (s) => T('adv.boss.auto', { n: N(lvl + 1), s: N(Math.max(s, 0)) }), label: T('adv.boss.nextlvl', { n: N(lvl + 1) }), go: () => playBoss(lvl + 1) } : null });
    };
    const nextQ = () => {
      if (over) return; paint(); asked++; const q = bank.make(isBoss ? 'hard' : d);
      ask($('[data-q]', f.stage), q, { time: isBoss ? 25 : 0, onDone: (ok) => {
        if (ok) { correct++; hp--; head.classList.add('hit'); setTimeout(() => head.classList.remove('hit'), 500); } else { lives--; head.classList.add('hurt'); setTimeout(() => head.classList.remove('hurt'), 500); }
        paint(); if (hp <= 0) { setTimeout(() => end(true), 900); return; } if (lives <= 0) { setTimeout(() => end(false), 1200); return; }
        if (!isBoss && asked >= maxHp) { setTimeout(() => end(lives > 0 && correct >= 3), 900); return; }
        setTimeout(nextQ, ok ? 800 : 1700);
      } });
    };
    nextQ();
  }
  route('boss', viewBoss);

  /* =============================================================== 4. TREASURE HUNT MAP */
  const PATH = [[30, 150], [62, 122], [96, 140], [132, 112], [108, 74], [150, 54], [198, 78], [238, 58], [276, 36]];
  function viewTreasure() { setup('treasure', 'globe', diffOpts('easy'), (v) => playTreasure(readChips(v, 'diff')), { noteKey: 'adv.tr.note' }); }
  function playTreasure(diff) {
    const f = frame('globe', T('m.adv.treasure.title'), 'adv-tr'); let step = 0, asked = 0, correct = 0, over = false; const MAXQ = 11, NEED = 8;
    const poly = PATH.map((p) => p.join(',')).join(' ');
    f.stage.innerHTML = `<div class="adv-map"><svg viewBox="0 0 320 180" aria-hidden="true"><defs><linearGradient id="mp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3b0"/><stop offset="1" stop-color="#ecce86"/></linearGradient></defs>
      <rect x="2" y="2" width="316" height="176" rx="14" fill="url(#mp)" stroke="#b58a3c" stroke-width="3"/><path d="M0 160q40-14 80 0t80 0 80 0 80 0v20H0z" fill="#7fc4e8" opacity=".55" class="adv-wave"/>
      <g fill="#7fd1a0" opacity=".9"><ellipse cx="70" cy="130" rx="60" ry="30"/><ellipse cx="170" cy="76" rx="70" ry="34"/><ellipse cx="262" cy="56" rx="48" ry="34"/></g><path d="M118 40l16-26 16 26zM130 40l8-12 8 12z" fill="#9a8a7a"/>
      <g class="adv-sway" style="transform-origin:46px 118px"><rect x="44" y="96" width="4" height="26" fill="#7a5a3a"/><path d="M46 98c-12-3-18 4-20 10 10-6 16-3 20-2zM46 98c10-6 20-2 24 5-9-4-16-3-24 0z" fill="#2fa36b"/></g>
      <text x="296" y="164" font-size="22">🧭</text><polyline points="${poly}" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".8"/>
      ${PATH.slice(1, -1).map(([x, y], k) => `<g data-stop="${k + 1}"><circle cx="${x}" cy="${y}" r="5.500" fill="#fff" stroke="#c0392b" stroke-width="2"/><text x="${x}" y="${y + 3.500}" font-size="8" font-weight="800" text-anchor="middle" fill="#c0392b">${k + 1}</text></g>`).join('')}
      <g class="chest" data-chest transform="translate(${PATH[8][0] - 14} ${PATH[8][1] - 22})"><rect x="0" y="12" width="28" height="18" rx="3" fill="#a8744a" stroke="#6b4423" stroke-width="2"/><g class="lid"><path d="M0 14a14 11 0 0128 0z" fill="#c08a58" stroke="#6b4423" stroke-width="2"/></g><rect x="11" y="16" width="6" height="8" rx="1" fill="#ffd166" stroke="#a97a14"/></g>
      <g data-hero style="transform:translate(${PATH[0][0]}px,${PATH[0][1]}px)"><g class="adv-hop"><circle cx="0" cy="-12" r="6" fill="#f2c9a0"/><path d="M-6.500 -14q6.500-10 13 0z" fill="#e0504a"/><path d="M-7 -6h14l3 14h-20z" fill="#2a8fcb"/><circle cx="-2" cy="-12" r=".9" fill="#333"/><circle cx="2" cy="-12" r=".9" fill="#333"/></g></g></svg></div>
      <div class="adv-trinfo"><span data-step></span><span data-left></span></div><div data-q class="adv-qhost"></div>`;
    const hero = $('[data-hero]', f.stage), chest = $('[data-chest]', f.stage);
    const info = () => { $('[data-step]', f.stage).textContent = T('adv.tr.steps', { a: N(step), t: N(NEED) }); $('[data-left]', f.stage).textContent = T('adv.tr.qleft', { n: N(MAXQ - asked) }); f.count(T('adv.tr.steps', { a: N(step), t: N(NEED) }), (step / NEED) * 100); };
    const move = () => { const [x, y] = PATH[step]; hero.style.transform = `translate(${x}px,${y}px)`; };
    const end = (win) => {
      over = true; if (win) { chest.classList.add('open'); SFX.fanfare(); confetti(70); }
      setTimeout(() => { if (!f.alive()) return; finish(f, { id: 'adv_treasure', icon: 'globe', title: T(win ? 'adv.tr.win' : 'adv.tr.lose'), score: correct * 10 + (win ? 50 + (MAXQ - asked) * 5 : 0), stars: win ? (asked <= NEED + 1 ? 3 : asked <= NEED + 2 ? 2 : 1) : 0, win, lines: [T('adv.tr.l1', { n: N(step) }), win ? T('adv.tr.l2') : T('adv.tr.l3')], xp: correct * 4 + (win ? 20 : 0), coins: correct + (win ? 15 : 0), again: () => playTreasure(diff) }); }, win ? 1800 : 600);
    };
    const nextQ = () => {
      if (over) return; info(); asked++; const q = bank.make(diff);
      ask($('[data-q]', f.stage), q, { onDone: (ok) => {
        if (ok) { correct++; step++; move(); hero.classList.add('walk'); setTimeout(() => hero.classList.remove('walk'), 800); const dot = $(`[data-stop="${step}"] circle`, f.stage); if (dot) dot.setAttribute('fill', '#ffd166'); } else { f.stage.querySelector('.adv-map').classList.add('storm'); setTimeout(() => f.stage.querySelector('.adv-map').classList.remove('storm'), 700); }
        info(); if (step >= NEED) { end(true); return; } if (asked >= MAXQ) { setTimeout(() => end(false), 1500); return; } setTimeout(nextQ, ok ? 1000 : 1700);
      } });
    };
    nextQ();
  }
  route('treasure', viewTreasure);

  /* =============================================================== 5. GARDEN (a plant that grows with each day you play) */
  const STAGES = [0, 1, 3, 6, 10, 15, 21, 30];      // days of care needed for stage 0..7
  const KINDS = { rose: ['#ff7b9c', '#ffd166'], sun: ['#ffc83d', '#8a5a2b'], lily: ['#b79cf5', '#fff3c4'], tulip: ['#ff8a3d', '#ffd166'] };
  const dayDiff = (a, b) => Math.round((new Date(a + 'T00:00:00') - new Date(b + 'T00:00:00')) / 864e5);
  function gardenDays() { const g = adv.garden = adv.garden || { days: [], kind: 'rose' }; const set = new Set([...(g.days || []), ...Object.keys(PR.st.daily || {})]); return [...set].sort(); }
  function gardenStatus() {
    const days = gardenDays(), n = days.length, stage = STAGES.reduce((s, need, i) => (n >= need && n > 0 || (i === 0) ? i : s), 0), last = days[days.length - 1];
    const gap = last ? dayDiff(ADV.today(), last) : 99, mood = !last ? 'seed' : gap <= 1 ? 'happy' : gap <= 3 ? 'thirsty' : 'wilted';
    return { days, n, stage: n === 0 ? 0 : Math.min(7, STAGES.findIndex((s, i) => n < (STAGES[i + 1] || 1e9))), mood, gap, doneToday: days.includes(ADV.today()), next: STAGES.find((s) => s > n) };
  }
  function plantSvg(stage, kind, mood) {
    const [pc, cc] = KINDS[kind] || KINDS.rose, droop = mood === 'wilted' ? 24 : mood === 'thirsty' ? 10 : 0, H = 14 + stage * 17;
    const leaf = (y, side, s) => `<path d="M100 ${y}c${side * 8 * s} -${10 * s} ${side * 30 * s} -${10 * s} ${side * 36 * s} -${2 * s}-${side * 10 * s} ${12 * s}-${side * 28 * s} ${12 * s}-${side * 36 * s} ${2 * s}z" fill="${mood === 'wilted' ? '#a9b36a' : '#3fbb6d'}" stroke="${mood === 'wilted' ? '#8a9448' : '#2a9457'}" stroke-width="1.500"/>`;
    let body = '';
    if (stage === 0) body = `<ellipse cx="100" cy="176" rx="9" ry="6" fill="#7a5a3a"/><circle cx="100" cy="171" r="3" fill="#a8744a"/>`;
    else {
      const top = 180 - H, leaves = Math.min(6, 1 + stage);
      body += `<path d="M100 182C100 ${182 - H / 2} ${100 + droop / 2} ${top + 10} ${100 + droop} ${top}" stroke="#2f9a58" stroke-width="${3 + stage * .5}" fill="none" stroke-linecap="round"/>`;
      for (let k = 0; k < leaves; k++) { const y = 176 - k * (H / (leaves + 0.5)); body += leaf(y, k % 2 ? 1 : -1, 0.5 + stage * .07); }
      const fx = 100 + droop, fy = top;
      if (stage === 3) body += `<ellipse cx="${fx}" cy="${fy - 4}" rx="6" ry="9" fill="#7fd68f" stroke="#2a9457" stroke-width="1.500"/>`;
      if (stage >= 4) {
        const r = 6 + (stage - 3) * 3.4, n = stage >= 7 ? 3 : 1;
        for (let k = 0; k < n; k++) {
          const cx = fx + (k === 1 ? -30 : k === 2 ? 28 : 0), cy = fy + (k ? 26 : 0), rr = k ? r * .75 : r;
          body += `<g class="adv-bloom">${Array.from({ length: 7 }, (_, j) => `<ellipse cx="${cx}" cy="${cy - rr * .95}" rx="${rr * .55}" ry="${rr}" fill="${mood === 'wilted' ? '#c9bfa0' : pc}" transform="rotate(${j * 51.4} ${cx} ${cy})" opacity=".95"/>`).join('')}<circle cx="${cx}" cy="${cy}" r="${rr * .5}" fill="${mood === 'wilted' ? '#a89a70' : cc}"/></g>`;
        }
      }
    }
    return `<svg class="adv-plant ${mood}" viewBox="0 0 200 220" aria-hidden="true"><ellipse cx="100" cy="206" rx="70" ry="9" fill="#000" opacity=".08"/><path d="M52 184h96l-12 26a8 8 0 01-8 5H72a8 8 0 01-8-5z" fill="#d9825a" stroke="#a75a37" stroke-width="3"/><rect x="46" y="176" width="108" height="14" rx="6" fill="#e59a72" stroke="#a75a37" stroke-width="3"/><ellipse cx="100" cy="178" rx="48" ry="5" fill="#6b4a2f"/>${body}</svg>`;
  }
  function viewGarden() {
    const g = adv.garden = adv.garden || { days: [], kind: 'rose' }, S = gardenStatus();
    const week = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); const s = d.toISOString().slice(0, 10); const lo = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); return S.days.includes(lo) ? 1 : 0; });
    const v = h(`<div class="adv-setup card adv-garden"><div class="adv-hero">${ART.scene('garden')}</div><p class="eyebrow">${ic('sparkles')} ${T('adv.eyebrow.adventure')}</p><h1>${T('m.adv.garden.title')}</h1><p class="lead">${T('adv.garden.lead')}</p>
      <div class="adv-plotwrap"><div class="adv-plot" data-plot><div class="adv-sunbeam"></div>${plantSvg(S.stage, g.kind, S.mood)}<div class="adv-drops" data-drops></div>${S.stage >= 5 && S.mood === 'happy' ? '<span class="bf b1">🦋</span><span class="bf b2">🐝</span>' : ''}</div>
      <button class="adv-can" data-can type="button" aria-label="${esc(T('adv.garden.water'))}"><svg viewBox="0 0 64 48"><path d="M10 14h30v26a4 4 0 01-4 4H14a4 4 0 01-4-4z" fill="#4fb3e8" stroke="#1c6fa5" stroke-width="3"/><path d="M40 20l18-10v10l-18 8z" fill="#4fb3e8" stroke="#1c6fa5" stroke-width="3"/><path d="M10 20c-8 0-8 12 0 12" fill="none" stroke="#1c6fa5" stroke-width="3"/></svg><span>${T('adv.garden.drag')}</span></button></div>
      <p class="adv-gmood ${S.mood}">${T('adv.garden.m.' + S.mood)}</p>
      <div class="adv-gstats"><span>${ic('calendar')} ${T('adv.garden.days', { n: N(S.n) })}</span><span>${ic('sprout')} ${T('adv.garden.stage', { n: N(S.stage + 1), t: N(8) })}</span>${S.next ? `<span>${T('adv.garden.next', { n: N(S.next - S.n) })}</span>` : `<span>${T('adv.garden.max')}</span>`}</div>
      <div class="adv-week" aria-label="${esc(T('adv.garden.week'))}">${week.map((w, k) => `<i class="${w ? 'on' : ''}" title="${6 - k}">${w ? '💧' : ''}</i>`).join('')}</div>
      <div class="setup-grid"><div><h3>${ic('palette')} ${T('adv.garden.flower')}</h3>${chipGroup('kind', Object.keys(KINDS).map((k) => [k, T('adv.garden.k.' + k), '', null]), g.kind)}</div></div>
      <p class="note">${ic('info')} <span>${T('adv.garden.note')}</span></p>
      <div class="row"><button class="btn primary big" id="water">${ic('sparkles')} ${S.doneToday ? T('adv.garden.again') : T('adv.garden.water')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, 'garden'); bindChips(v);
    $('.chip-group[data-name="kind"]', v).addEventListener('click', () => { g.kind = readChips(v, 'kind'); save(); const old = $('.adv-plant', v); old.outerHTML = plantSvg(S.stage, g.kind, S.mood); });
    const plot = $('[data-plot]', v), can = $('[data-can]', v);
    const water = () => { if (v.dataset.busy) return; v.dataset.busy = 1; rain(plot); setTimeout(() => { delete v.dataset.busy; careQuestion(S); }, 1100); };
    $('#water', v).onclick = water;
    // drag the can onto the plant (tap works too)
    let drag = null;
    can.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: false }; can.setPointerCapture(e.pointerId); });
    can.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) drag.moved = true; if (drag.moved) { can.style.transform = `translate(${dx}px,${dy}px) rotate(-18deg)`; can.classList.add('pour'); } });
    const drop = (e) => { if (!drag) return; const was = drag.moved; drag = null; can.style.transform = ''; can.classList.remove('pour'); const r = plot.getBoundingClientRect(); if (!was || (e.clientX >= r.left - 20 && e.clientX <= r.right + 20 && e.clientY >= r.top - 40 && e.clientY <= r.bottom + 20)) water(); };
    can.addEventListener('pointerup', drop); can.addEventListener('pointercancel', () => { drag = null; can.style.transform = ''; can.classList.remove('pour'); });
  }
  function rain(plot) { const box = $('[data-drops]', plot); SFX.click(); box.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${10 + Math.random() * 80}%;animation-delay:${(i * 0.045).toFixed(2)}s"></i>`).join(''); box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); setTimeout(() => { box.innerHTML = ''; }, 1700); }
  function careQuestion(S) {
    const q = bank.make('easy'), m = modal(`<h2>${ic('sprout')} ${T('adv.garden.q')}</h2><p class="muted small">${T('adv.garden.q.s')}</p><div data-q class="adv-qhost"></div>`, { cls: 'adv-modal' });
    ask($('[data-q]', m.el), q, { onDone: (ok) => {
      setTimeout(() => {
        m.close(); const g = adv.garden, t = ADV.today(); let grew = false;
        if (!S.doneToday) { g.days = [...new Set([...(g.days || []), t])]; save(); const S2 = gardenStatus(); grew = S2.stage > S.stage; reward(S2, grew, ok); } else { toast(T('adv.garden.already')); }
        viewGarden(); if (grew) { confetti(60); SFX.fanfare(); toast(T('adv.garden.grew')); }
      }, 1400);
    } });
  }
  function reward(S2, grew, ok) { ADV.reward(10 + (ok ? 5 : 0), 3 + (grew ? 10 : 0)); }
  route('garden', viewGarden);

  /* =============================================================== 6. STORY CHAIN */
  function viewChain() {
    const tiles = D.CHAINS.map((c, i) => `<button class="adv-storytile" data-i="${i}" style="--d:${i * .06}s"><span class="e">${c.ic}</span><b>${esc(L(c.who))}</b><small>${T('adv.ch.events', { n: N(c.ev.length) })}</small></button>`).join('');
    const v = h(`<div class="adv-setup card"><div class="adv-hero">${ART.scene('chain')}</div><p class="eyebrow">${ic('layers')} ${T('adv.eyebrow.adventure')}</p><h1>${T('m.adv.chain.title')}</h1><p class="lead">${T('adv.chain.lead')}</p>
      <h3>${ic('book')} ${T('adv.ch.pick')}</h3><div class="adv-storygrid">${tiles}</div>
      <div class="row"><button class="btn primary big" id="go">${UI.ICON.shuffleIc || ic('shuffle')} ${T('adv.ch.random')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, 'chain');
    $('.adv-storygrid', v).onclick = (e) => { const b = e.target.closest('.adv-storytile'); if (b) playChain([+b.dataset.i]); };
    $('#go', v).onclick = () => playChain(shuffle(D.CHAINS.map((_, i) => i)).slice(0, 3));
  }
  function playChain(list) {
    const f = frame('layers', T('m.adv.chain.title'), 'adv-chain'); let k = 0, total = 0, perfect = 0;
    const round = () => {
      if (!f.alive()) return;
      if (k >= list.length) { finish(f, { id: 'adv_chain', icon: 'layers', title: T('adv.ch.done'), score: total, stars: perfect >= list.length ? 3 : perfect ? 2 : 1, lines: [T('adv.ch.l1', { a: N(perfect), b: N(list.length) })], xp: 10 * list.length + perfect * 10, coins: 4 * list.length + perfect * 3, again: () => playChain(list.length === 1 ? list : shuffle(D.CHAINS.map((_, i) => i)).slice(0, 3)) }); return; }
      const c = D.CHAINS[list[k]]; let tries = 0, lockd = false;
      const items = shuffle(c.ev.map((e, i) => ({ e, i }))); if (items.every((x, j) => x.i === j)) items.reverse();
      f.count(T('adv.q.of', { a: N(k + 1), t: N(list.length) }), (k / list.length) * 100);
      f.stage.innerHTML = `<div class="adv-chainhead"><span class="e">${c.ic}</span><div><h3>${esc(L(c.who))}</h3><p class="muted small">${T('adv.ch.hint')}</p></div></div>
        <div class="adv-chainlist" data-list>${items.map((x, j) => `<div class="sortable-i adv-ccard" data-id="${x.i}" tabindex="0" role="listitem"><span class="n">${N(j + 1)}</span><span class="e">${x.e.ic}</span><p>${esc(L(x.e))}</p><span class="grip" aria-hidden="true">⠿</span></div>`).join('')}</div>
        <div class="row center"><button class="btn primary big" data-check>${ic('check')} ${T('adv.ch.check')}</button></div><p class="adv-ex" data-msg hidden></p>`;
      const list$ = $('[data-list]', f.stage), msg = $('[data-msg]', f.stage), num = () => $$('.adv-ccard', list$).forEach((el, j) => { el.querySelector('.n').textContent = N(j + 1); });
      const sort = sortable(list$, { lock: () => lockd, onChange: num });
      $('[data-check]', f.stage).onclick = (e) => {
        if (lockd) return; tries++; const ord = sort.order().map(Number), ok = ord.every((x, j) => x === j);
        $$('.adv-ccard', list$).forEach((el, j) => { el.classList.remove('ok', 'bad'); el.classList.add(+el.dataset.id === j ? 'ok' : 'bad'); });
        if (ok) { lockd = true; SFX.correct(); confetti(50); list$.classList.add('linked'); const pts = Math.max(20, 100 - (tries - 1) * 30); total += pts; if (tries === 1) perfect++; msg.hidden = false; msg.classList.remove('bad'); msg.innerHTML = `${ic('check')} ${T('adv.ch.ok', { s: esc(c.s.slice(0, 2).map(sn).join(', ')) })}`; e.target.innerHTML = `${k + 1 >= list.length ? T('adv.finish') : T('next')} ${UI.ICON.arrow}`; e.target.onclick = () => { k++; round(); }; }
        else { SFX.wrong(); list$.classList.add('shake'); setTimeout(() => list$.classList.remove('shake'), 500); msg.hidden = false; msg.classList.add('bad'); msg.innerHTML = `${ic('info')} ${T('adv.ch.no', { n: N($$('.adv-ccard.ok', list$).length) })}`;
          if (tries >= 3) { lockd = true; c.ev.forEach((_, j) => { const el = $(`.adv-ccard[data-id="${j}"]`, list$); list$.append(el); el.classList.remove('bad'); el.classList.add('ok'); }); num(); msg.innerHTML = `${ic('info')} ${T('adv.ch.reveal')}`; e.target.innerHTML = `${k + 1 >= list.length ? T('adv.finish') : T('next')} ${UI.ICON.arrow}`; e.target.onclick = () => { k++; round(); }; } }
      };
    };
    round();
  }
  route('chain', viewChain);

  /* =============================================================== 7. CLOUD VERSE QUIZ (word cloud) */
  const CLOUDCOL = ['#2a8fcb', '#d9468f', '#23924f', '#e08a1a', '#6f5fd6', '#e0504a', '#1f9a8a'];
  function viewCloud() { setup('cloud', 'sparkles', diffOpts('easy') + `<div class="setup-grid"><div><h3>${ic('list')} ${T('common.count')}</h3>${chipGroup('count', [5, 8, 12].map((c) => [c, N(c), '', 'hash']), 8)}</div></div>`, (v) => playCloud(readChips(v, 'diff'), +readChips(v, 'count')), { noteKey: 'adv.cloud.note' }); }
  function playCloud(diff, rounds) {
    const f = frame('sparkles', T('m.adv.cloud.title'), 'adv-cloud'); let i = 0, total = 0, right = 0; const used = new Set(), cands = D.FAMOUS_SURAHS.filter((n, j, a) => a.indexOf(n) === j);
    const next = () => {
      if (!f.alive()) return;
      if (i >= rounds) { finish(f, { id: 'adv_cloud', icon: 'sparkles', title: T('adv.cloud.done'), score: total, stars: right >= rounds * 0.9 ? 3 : right >= rounds * 0.6 ? 2 : right ? 1 : 0, win: right > 0, lines: [T('adv.det.solved', { a: N(right), b: N(rounds) })], xp: right * 8 + 10, coins: right * 2, again: () => playCloud(diff, rounds) }); return; }
      let n; for (let t = 0; t < 40; t++) { n = pick(cands); if (!used.has(n) && keywords(n, ADV.lang(), 12).length >= 8) break; } used.add(n);
      const wl = keywords(n, ADV.lang(), 14), ar = keywords(n, 'ar', 5); let hinted = false;
      const words = shuffle(wl.map((o, r) => ({ w: o.w, r, ar: false })));
      f.count(T('adv.q.of', { a: N(i + 1), t: N(rounds) }), (i / rounds) * 100);
      const cloudHtml = (showAr) => [...words, ...(showAr ? ar.slice(0, 4).map((o, r) => ({ w: o.w, r: r * 2, ar: true })) : [])].map((o, j) => `<span class="cw ${o.ar ? 'ar' : ''}" ${o.ar ? 'lang="ar"' : ''} style="--s:${(o.ar ? 1.5 : 2.3) - o.r * (o.ar ? .1 : .1)};--c:${CLOUDCOL[j % CLOUDCOL.length]};--d:${(j * .07).toFixed(2)}s;--r:${(Math.sin(j * 2.1) * 5).toFixed(1)}deg">${esc(o.w)}</span>`).join('');
      f.stage.innerHTML = `<div class="adv-cloudbox"><div class="adv-cloudart">${ART.scene('cloud')}</div><div class="adv-words" data-words>${cloudHtml(false)}</div></div>
        <div class="row center"><button class="btn small" data-hint>${ic('bulb')} ${T('adv.cloud.hint')}</button><span class="adv-pts">${ic('star')} <i data-pts>100</i></span></div><div data-q class="adv-qhost"></div>`;
      const pool = diff === 'easy' ? cands.filter((x) => x !== n && x > 70) : cands.filter((x) => x !== n), n4 = diff === 'hard' ? 5 : 3;
      const o = ADV.withAns(n, shuffle(pool).slice(0, n4)), pts = () => (hinted ? 60 : 100);
      const q = { p: T('adv.cloud.q'), opts: o.opts.map(NAMEHTML), a: o.a, ex: T('adv.cloud.fb', { name: esc(sn(n)) }) };
      $('[data-hint]', f.stage).onclick = (e) => { if (hinted) return; hinted = true; e.target.closest('button').hidden = true; $('[data-words]', f.stage).innerHTML = cloudHtml(true); $('[data-pts]', f.stage).textContent = N(pts()); SFX.click(); };
      ask($('[data-q]', f.stage), q, { multi: true, onWrong: () => { hinted = hinted || false; }, onDone: (ok) => {
        if (ok) { total += pts(); right++; } $('[data-hint]', f.stage).hidden = true;
        const row = h(`<div class="row center"><button class="btn primary" data-n>${i + 1 >= rounds ? T('adv.finish') : T('next')} ${UI.ICON.arrow}</button></div>`); f.stage.append(row); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); $('[data-n]', row).onclick = () => { i++; next(); };
      } });
    };
    next();
  }
  route('cloud', viewCloud);

  G.ADVENTURE = { viewDetective, viewEscape, viewBoss, viewTreasure, viewGarden, viewChain, viewCloud, plantSvg, gardenStatus };
})((window.GTV = window.GTV || {}));
