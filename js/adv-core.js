/* Guess the Verse - shared pieces of the Adventure modes and the new quiz types:
 * question bank, multiple-choice widget, drag-to-reorder helper, game frame, rewards and result screen. Exposes GTV.ADV. */
(function (G) {
  'use strict';
  const { ENGINE: E, PROG: PR, I18N, UI, SFX, AUDIO } = G;
  const { T, N, $, $$, h, esc, ic, setView, toast, modal, setBest, confetti, burstAt, store } = UI;
  const { shuffle, pick, V } = E, D = G.ADVDATA, SURAHS = G.SURAHS;
  const lang = () => I18N.lang;
  const L = (o) => (o && (o[lang()] || o.en)) || '';
  const sn = (n) => I18N.sName(n);
  const today = () => PR.today();
  const reduced = () => UI.reduced();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const tr = (v) => (lang() === 'bn' ? v.bn : v.en);
  const clip = (t, n) => (t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t);
  /** English pronunciation (transliteration) line for a verse v, shown under its Arabic; `clip` = number of Arabic words shown when the verse is cut short */
  const trv = (v, clip = 0) => {
    if (!UI.trOn() || !v || !v.s) return ''; UI.trLine(v.s, v.a); const t = G.TR && G.TR[v.s - 1] && G.TR[v.s - 1][v.a - 1]; if (!t) return '';
    let x = t; const aw = v.ar.split(/\s+/).length;
    if (clip && aw > clip) { const w = t.split(/\s+/); x = w.slice(0, Math.max(1, Math.round(w.length * clip / aw))).join(' ') + ' …'; }
    return `<div class="adv-tr" lang="en" dir="ltr">${esc(x)}</div>`;
  };
  /** pronunciation of a single Arabic word from the vocabulary table, or '' */
  const wtr = (ar) => { const w = D.WORDS.find((x) => x[0] === ar); return w && w[3] && UI.trOn() ? w[3] : ''; };
  const wtrHtml = (ar) => { const t = wtr(ar); return t ? `<div class="adv-tr" lang="en" dir="ltr">${esc(t)}</div>` : ''; };
  const clipAr = (t, n) => { const w = t.split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + ' …' : t; };

  /* ---------- persistent state of the adventure modes ---------- */

  /* ---------- verse recitation button (user-initiated only, never autoplays, so it cannot give answers away) ---------- */
  const sayBtn = (s, a) => (s && a ? `<button type="button" class="btn small ghost adv-say" data-sv="${s}" data-av="${a}" aria-label="${esc(T('play.aria'))}">${UI.ICON.play} <span>${T('learn.listen')}</span></button>` : '');
  const sayRow = (s, a) => (s && a ? `<div class="adv-sayrow">${sayBtn(s, a)}</div>` : '');
  if (AUDIO && !G.__advSay) {
    G.__advSay = true;
    const sync = () => $$('.adv-say').forEach((b) => { const on = AUDIO.playing && AUDIO.current && AUDIO.current.s === +b.dataset.sv && AUDIO.current.a === +b.dataset.av; b.classList.toggle('on', !!on); if (b.firstElementChild) b.firstElementChild.outerHTML = on ? UI.ICON.pause : UI.ICON.play; });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('.adv-say'); if (!b) return;
      if (!navigator.onLine) { toast(T('audio.err')); return; }
      AUDIO.toggle(+b.dataset.sv, +b.dataset.av, UI.settings.reciter);
    });
    AUDIO.on((type) => { if (type === 'error') toast(T('audio.err')); sync(); });
  }
  const adv = store.get('adv', {});
  const save = () => store.set('adv', adv);

  /* ---------- game frame (same shell the other game screens use, so Quit and the phone back gesture are handled) ---------- */
  function frame(icon, label, cls = '') {
    location.hash = '#/play';
    const shell = h(`<section class="quiz advgame ${cls}"><div class="qtop"><button class="btn ghost small" data-act="quit">${ic('logout')} ${T('quit')}</button>
      <div class="qmeta"><span class="pill">${ic(icon)}<span>${esc(label)}</span></span><span class="qcount" data-count></span></div></div>
      <div class="progress" aria-hidden="true"><i data-prog></i></div><div class="stage adv-stage" data-stage></div></section>`);
    setView(shell, 'play');
    $('[data-act="quit"]', shell).onclick = () => {
      const m = modal(`<h2>${ic('logout')} ${T('quit.t')}</h2><p class="muted">${T('quit.s')}</p><div class="row end"><button class="btn ghost" data-close>${T('quit.keep')}</button><button class="btn danger" id="yes">${T('quit')}</button></div>`);
      $('#yes', m.el).onclick = () => { m.close(); G.quitOK = true; location.hash = '#/'; };
    };
    return { shell, stage: $('[data-stage]', shell), count: (t, pct) => { $('[data-count]', shell).textContent = t; $('[data-prog]', shell).style.width = `${Math.max(0, Math.min(100, pct))}%`; }, alive: () => shell.isConnected };
  }

  /* ---------- rewards ---------- */
  function reward(xp, coins) {
    const res = PR.award(xp, () => { PR.st.coins += Math.max(0, coins | 0); });
    (res.ach || []).forEach((id, i) => setTimeout(() => toast(`${T('ach.' + id)} · ${T('ach.' + id + '.d')}`), i * 600));
    if (res.levelUp) { SFX.fanfare(); toast(T('rw.level', { n: res.levelUp }) + ' ' + G.TITLES.titleOf(res.levelUp, lang())); }
    return res;
  }

  /* ---------- finish screen: stars, score, rewards, play again ---------- */
  function finish(f, { id, icon, title, score, stars, lines = [], xp = 0, coins = 0, again, extraHtml = '', win = true, next }) {
    const r = (xp || coins) ? reward(xp, coins) : null;
    const nb = id ? setBest(id, score) : false;
    if (win) { SFX.fanfare(); confetti(80); }
    const st = Math.max(0, Math.min(3, stars == null ? 0 : stars));
    const v = h(`<div class="adv-end card"><div class="adv-end-art">${ic(icon)}</div><h2>${esc(title)}</h2>
      <div class="adv-stars" aria-label="${st}/3">${[0, 1, 2].map((i) => `<i class="${i < st ? 'on' : ''}" style="--d:${i * 0.25}s">★</i>`).join('')}</div>
      <p class="adv-score"><b>${N(score)}</b> ${T('adv.points')}${nb ? ` <span class="adv-newbest">${T('adv.newbest')}</span>` : ''}</p>
      ${lines.length ? `<ul class="adv-lines">${lines.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}${extraHtml}
      <p class="adv-rw">${xp ? `<span>+${N(xp)} ${T('adv.xp')}</span>` : ''}${coins ? `<span>${ic('coin')} +${N(coins)}</span>` : ''}</p>
      <div class="row center">${next ? `<button class="btn primary big" data-next>${UI.ICON.arrow} <span>${esc(next.label)}</span></button>` : ''}${again ? `<button class="btn primary big" data-again>${ic('again')} ${T('res.again')}</button>` : ''}<a class="btn big ghost" href="#/">${UI.ICON.home} ${T('res.home')}</a></div></div>`);
    f.stage.replaceChildren(v);
    f.count('', 100);
    G.quitOK = true;                                  // the game is over: Home, nav links and the Back button must leave without the Quit prompt
    const q = f.shell.querySelector('[data-act="quit"]'); if (q) { q.removeAttribute('data-act'); q.hidden = true; }
    const a = $('[data-again]', v); if (a) a.onclick = again;
    const nx = $('[data-next]', v);
    if (nx && next) {   /* auto-continue: count down, then go; a tap goes at once; leaving the screen cancels it */
      let left = next.secs || 4, tm = null; const go = () => { clearInterval(tm); if (f.alive()) next.go(); };
      const tick = () => { if (!f.alive()) { clearInterval(tm); return; } $('span', nx).textContent = next.text(left); if (left-- <= 0) go(); };
      nx.onclick = go; tick(); tm = setInterval(tick, 1000);
    }
    return r;
  }

  /* ---------- keywords of a Surah (tf-idf over all 114 Surahs of the translation); used by Word Cloud and Detective ---------- */
  const KW = { en: null, bn: null, ar: null };
  const tokenizers = {
    en: (t) => t.toLowerCase().replace(/\[[^\]]*\]/g, ' ').match(/[a-z']{3,}/g) || [],
    bn: (t) => t.match(/[\u0980-\u09FF]{2,}/g) || [],
    ar: (t) => E.norm(t).split(/\s+/).filter((w) => w.length >= 3),
  };
  function buildKw(l) {
    if (KW[l]) return KW[l];
    const tok = tokenizers[l], docs = [], df = new Map(), raw = new Map();
    const src = l === 'ar' ? G.AR : l === 'bn' ? G.BN : G.EN;
    for (let s = 0; s < 114; s++) {
      const tf = new Map();
      src[s].forEach((txt) => { tok(txt).forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); if (l === 'ar') txt.split(/\s+/).forEach((w) => { const k = E.norm(w); if (!raw.has(k) && k.length >= 3) raw.set(k, w.replace(/[\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, '')); }); });
      docs.push(tf); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1));
    }
    const out = docs.map((tf) => {
      const len = [...tf.values()].reduce((a, b) => a + b, 0) || 1;
      return [...tf.entries()].filter(([w]) => df.get(w) <= 14).map(([w, c]) => ({ w, sc: (c / Math.sqrt(len)) * Math.log(115 / df.get(w)), c })).sort((a, b) => b.sc - a.sc);
    });
    KW[l] = { out, raw }; return KW[l];
  }
  /** top keyword objects of surah n for language l ('en' | 'bn' | 'ar') */
  function keywords(n, l, count = 14) {
    const { out, raw } = buildKw(l); let list = out[n - 1].slice(0, count);
    if (l === 'ar') list = list.map((o) => ({ ...o, w: raw.get(o.w) || o.w }));
    return list;
  }

  /* ---------- question bank: small multiple-choice questions used by Escape Room, Boss, Treasure, Speed Run, Garden, Daily Story ---------- */
  const NAMEHTML = (n) => `${esc(sn(n))} <small class="adv-arn" lang="ar">${esc(SURAHS[n - 1].ar)}</small>`;
  const distinctSurahs = (ans, pool, k = 3) => shuffle(pool.filter((x) => x !== ans)).slice(0, k);
  const withAns = (correct, others) => { const opts = shuffle([correct, ...others]); return { opts, a: opts.indexOf(correct) }; };
  const numOpts = (real) => { const s = new Set([real]); let g = 0; while (s.size < 4 && g++ < 40) { const d = pick([-3, -2, -1, 1, 2, 3, 5, -5, 10, -10]) * Math.max(1, Math.round(real / 40)); if (real + d >= 3) s.add(real + d); } return [...s]; };
  const gens = {
    surah(d) {
      const by = E.POOL_BY[d === 'hard' ? 'hard' : d === 'medium' ? 'medium' : 'easy']; let v, g = 0;
      do { v = E.pickFromPool(by); } while ((v.w > 24 || v.w < 3) && ++g < 30);
      const pool = d === 'easy' ? [...E.EASY_S] : Array.from({ length: 114 }, (_, i) => i + 1), o = withAns(v.s, distinctSurahs(v.s, pool));
      return { k: 'surah', key: `${v.s}:${v.a}`, p: T('adv.q.surah'), ar: clipAr(v.ar, 20), tr: trv(v, 20), opts: o.opts.map(NAMEHTML), a: o.a, ex: T('adv.fb.surah', { name: esc(sn(v.s)), ref: N(v.s + ':' + v.a) }), v };
    },
    meaning() {
      const by = E.POOL_BY.fast; let v = E.pickFromPool(by), g = 0; while (tr(v).length > 120 && g++ < 20) v = E.pickFromPool(by);
      const others = []; let k = 0; while (others.length < 3 && k++ < 40) { const o = E.pickFromPool(by); if (o.s !== v.s && !others.includes(tr(o)) && tr(o).length < 130) others.push(tr(o)); }
      const o = withAns(tr(v), others);
      return { k: 'meaning', key: `${v.s}:${v.a}`, p: T('adv.q.meaning'), ar: v.ar, tr: trv(v), opts: o.opts.map(esc), a: o.a, ex: T('adv.fb.surah', { name: esc(sn(v.s)), ref: N(v.s + ':' + v.a) }), v };
    },
    type() {
      const n = pick(D.FAMOUS_SURAHS), mk = SURAHS[n - 1].type === 'meccan';
      return { k: 'type', key: 't' + n, p: T('adv.q.type', { name: esc(sn(n)) }), opts: [T('adv.makki'), T('adv.madani')], a: mk ? 0 : 1, ex: T('adv.fb.type', { name: esc(sn(n)), t: T(mk ? 'adv.makki' : 'adv.madani') }), wide: false };
    },
    count() {
      const n = pick(D.FAMOUS_SURAHS), c = SURAHS[n - 1].count, o = withAns(c, numOpts(c).filter((x) => x !== c).slice(0, 3));
      return { k: 'count', key: 'c' + n, p: T('adv.q.count', { name: esc(sn(n)) }), opts: o.opts.map((x) => N(x)), a: o.a, ex: T('adv.fb.count', { name: esc(sn(n)), n: N(c) }) };
    },
    next() {
      const n = pick([1, 2, 3, 4, 5, 6, 7, 12, 17, 18, 19, 20, 21, 36, 54, 55, 56, 66, 67, 68, 72, 75, 77, 78, 85, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113]);
      const o = withAns(n + 1, distinctSurahs(n + 1, Array.from({ length: 114 }, (_, i) => i + 1).filter((x) => x !== n)));
      return { k: 'next', key: 'n' + n, p: T('adv.q.next', { name: esc(sn(n)) }), opts: o.opts.map(NAMEHTML), a: o.a, ex: T('adv.fb.next', { a: esc(sn(n)), b: esc(sn(n + 1)) }) };
    },
    word() {
      const w = pick(D.WORDS), idx = lang() === 'bn' ? 2 : 1, o = withAns(w[idx], shuffle(D.WORDS.filter((x) => x !== w)).slice(0, 3).map((x) => x[idx]));
      return { k: 'word', key: 'w' + w[0], p: T('adv.q.word'), ar: w[0], tr: wtrHtml(w[0]), opts: o.opts.map(esc), a: o.a, ex: T('adv.fb.word', { ar: w[0] + (wtr(w[0]) ? ' (' + wtr(w[0]) + ')' : ''), m: esc(w[idx]) }), word: true };
    },
    story() {
      const c = pick(D.CHAINS), e = pick(c.ev), others = shuffle(D.CHAINS.filter((x) => x !== c)).slice(0, 3).map((x) => L(x.who)), o = withAns(L(c.who), others);
      return { k: 'story', key: 's' + c.id + e.en.length, p: T('adv.q.story'), sub: `${e.ic} ${esc(L(e))}`, opts: o.opts.map(esc), a: o.a, ex: T('adv.fb.story', { who: esc(L(c.who)), s: esc(c.s.slice(0, 2).map(sn).join(', ')) }) };
    },
  };
  const MIX = { easy: ['surah', 'surah', 'word', 'word', 'story', 'type', 'next'], medium: ['surah', 'meaning', 'word', 'story', 'type', 'count', 'next', 'surah'], hard: ['surah', 'meaning', 'count', 'next', 'story', 'surah', 'type', 'word'] };
  const bank = {
    make(d = 'easy') { return gens[pick(MIX[d] || MIX.easy)](d); },
    list(n, d = 'easy') {
      const out = [], seen = new Set(); let g = 0;
      while (out.length < n && g++ < n * 12) {
        const dd = d === 'mixed' ? (out.length < n * 0.4 ? 'easy' : out.length < n * 0.75 ? 'medium' : 'hard') : d, q = bank.make(dd);
        if (seen.has(q.k + q.key)) continue; seen.add(q.k + q.key); out.push(q);
      }
      return out;
    },
  };

  /* ---------- multiple-choice widget ---------- */
  function ask(host, q, { onDone, onWrong, multi = false, time = 0, onTick, noEx = false } = {}) {
    const n = q.opts.length;
    host.innerHTML = `<div class="adv-q">${q.p ? `<p class="adv-prompt">${q.p}</p>` : ''}${q.sub ? `<div class="adv-sub">${q.sub}</div>` : ''}${q.ar ? `<div class="adv-ar ${q.word ? 'big' : ''}" lang="ar" dir="rtl">${esc(q.ar)}</div>${q.tr || ''}${q.sa ? sayRow(q.sa[0], q.sa[1]) : q.v ? sayRow(q.v.s, q.v.a) : ''}` : ''}
      <div class="adv-opts n${n}${q.opts.some((o) => o.length > 60) ? ' long' : ''}">${q.opts.map((o, i) => `<button type="button" class="adv-opt" data-i="${i}"><i class="k">${String.fromCharCode(65 + i)}</i><span>${o}</span></button>`).join('')}</div>
      <p class="adv-ex" hidden></p></div>`;
    const btns = $$('.adv-opt', host); let done = false, left = time, tm = null;
    const finishQ = (i, timeout) => {
      if (done) return; done = true; clearInterval(tm);
      const ok = i === q.a;
      btns.forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
      if (ok) { SFX.correct(); burstAt(btns[i], 12); } else if (!timeout) SFX.wrong();
      const ex = $('.adv-ex', host); if (q.ex && !noEx) { ex.innerHTML = `${ic(ok ? 'check' : 'info')} ${q.ex}`; ex.hidden = false; ex.classList.toggle('bad', !ok); }
      onDone && onDone(ok, i, timeout);
    };
    btns.forEach((b) => { b.onclick = () => {
      if (done) return; const i = +b.dataset.i;
      if (multi && i !== q.a) { SFX.wrong(); b.disabled = true; b.classList.add('bad'); onWrong && onWrong(i); return; }
      finishQ(i, false);
    }; });
    if (time) { tm = setInterval(() => { left--; onTick && onTick(left); if (left <= 0) finishQ(-1, true); }, 1000); }
    return { stop() { done = true; clearInterval(tm); }, answer: finishQ, btns, isDone: () => done };
  }

  /* ---------- drag-to-reorder (pointer events: mouse, touch and pen) + tap-to-swap + keyboard ---------- */
  function sortable(box, { onChange, handle = null, lock = () => false } = {}) {
    let sel = null;
    const items = () => [...box.children].filter((c) => c.classList.contains('sortable-i'));
    const order = () => items().map((c) => c.dataset.id);
    const mark = () => items().forEach((c) => c.classList.toggle('sel', c === sel));
    const swap = (a, b) => { const na = a.nextSibling === b ? a : a.nextSibling; box.insertBefore(a, b); box.insertBefore(b, na); };
    function down(e) {
      if (lock() || (e.button && e.button !== 0)) return;
      const el = e.target.closest('.sortable-i'); if (!el || !box.contains(el)) return;
      if (handle && !e.target.closest(handle) && e.pointerType === 'mouse') { /* whole card is draggable anyway */ }
      const r0 = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY; let ghost = null, moved = false, ph = null;
      const rtl = getComputedStyle(box).direction === 'rtl';
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 7) return;
        if (!moved) {
          moved = true; ghost = el.cloneNode(true); ghost.classList.add('drag-ghost'); ghost.style.cssText = `position:fixed;left:${r0.left}px;top:${r0.top}px;width:${r0.width}px;height:${r0.height}px;margin:0;z-index:300;pointer-events:none`;
          document.body.append(ghost); el.classList.add('ph'); ph = el; SFX.click(); document.body.classList.add('adv-dragging');
        }
        ghost.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-6, Math.min(6, dx / 20))}deg) scale(1.04)`;
        const px = ev.clientX, py = ev.clientY;
        const tgt = items().find((c) => { if (c === el) return false; const r = c.getBoundingClientRect(); return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom; });
        if (tgt) {
          const r = tgt.getBoundingClientRect(), sameRow = Math.abs(py - (r.top + r.height / 2)) < r.height / 2 && box.clientWidth > r.width * 1.6;
          const before = sameRow ? (rtl ? px > r.left + r.width / 2 : px < r.left + r.width / 2) : py < r.top + r.height / 2;
          const idxT = items().indexOf(tgt), idxE = items().indexOf(el);
          if (before) { if (idxE !== idxT - 1) box.insertBefore(el, tgt); } else if (idxE !== idxT + 1) box.insertBefore(el, tgt.nextSibling);
        }
        // auto-scroll near the edges
        const sc = box.closest('.stage') || document.scrollingElement; if (sc && sc.scrollBy) { const rr = sc.getBoundingClientRect ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }; if (py < rr.top + 50) sc.scrollBy(0, -12); else if (py > rr.bottom - 50) sc.scrollBy(0, 12); }
        ev.preventDefault();
      };
      const up = () => {
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        document.body.classList.remove('adv-dragging');
        if (moved) { ghost.remove(); el.classList.remove('ph'); sel = null; mark(); onChange && onChange(order()); return; }
        // a tap: select, or swap with the selected one
        SFX.click();
        if (!sel) sel = el; else if (sel === el) sel = null; else { swap(sel, el); sel = null; onChange && onChange(order()); }
        mark();
      };
      document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    }
    box.addEventListener('pointerdown', down);
    box.addEventListener('keydown', (e) => {
      const el = e.target.closest('.sortable-i'); if (!el || lock()) return;
      const its = items(), i = its.indexOf(el), rtl = getComputedStyle(box).direction === 'rtl';
      let to = null; if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' && !rtl || e.key === 'ArrowRight' && rtl) to = i - 1; else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' && !rtl || e.key === 'ArrowLeft' && rtl) to = i + 1;
      if (to == null || to < 0 || to >= its.length) return;
      e.preventDefault(); box.insertBefore(el, to > i ? its[to].nextSibling : its[to]); el.focus(); onChange && onChange(order());
    });
    box.addEventListener('dragstart', (e) => e.preventDefault());
    return { order, clearSel() { sel = null; mark(); } };
  }

  /* ---------- little shared illustrations ---------- */
  const heart = (on) => `<svg class="adv-heart ${on ? 'on' : 'off'}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 018-3 4.6 4.6 0 018 3c0 5.800-8 11-8 11z"/></svg>`;
  const hearts = (n, max = 3) => Array.from({ length: max }, (_, i) => heart(i < n)).join('');
  const timerBar = () => h('<div class="adv-timer"><i></i></div>');

  G.ADV = { sayBtn, sayRow, adv, save, frame, finish, reward, ask, bank, sortable, keywords, L, sn, tr, today, sleep, reduced, hearts, heart, timerBar, NAMEHTML, clip, clipAr, trv, wtr, wtrHtml, lang, gens, withAns, tokenizers };
})((window.GTV = window.GTV || {}));
