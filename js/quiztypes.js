/* Guess the Verse - new quiz types: True or False, Who is Speaking, Meaning Match, Verse Puzzle, Prophet Timeline, Speed Run, Daily Story Card.
 * Built on GTV.ADV (adv-core.js). */
(function (G) {
  'use strict';
  const { UI, ENGINE: E, PROG: PR, I18N, SFX, ADV, ADVDATA: D, ADVART: ART } = G;
  const { T, N, $, $$, h, esc, ic, setView, toast, chipGroup, bindChips, readChips, confetti, burstAt } = UI;
  const { frame, finish, ask, bank, sortable, L, sn, tr, clipAr, trv, wtr, wtrHtml, NAMEHTML, adv, save, withAns } = ADV;
  const { shuffle, pick } = E, SURAHS = G.SURAHS;

  function setup(id, icon, optsHtml, onStart, { noteKey } = {}) {
    const v = h(`<div class="adv-setup card"><div class="adv-hero">${ART.scene(id)}</div><p class="eyebrow">${ic(icon)} ${T('adv.eyebrow.quiz')}</p><h1>${T('m.adv.' + id + '.title')}</h1><p class="lead">${T('adv.' + id + '.lead')}</p>
      ${optsHtml || ''}${noteKey ? `<p class="note">${ic('info')} <span>${T(noteKey)}</span></p>` : ''}
      <div class="row"><button class="btn primary big" id="go">${UI.ICON.play} ${T('n.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, id); bindChips(v); $('#go', v).onclick = () => onStart(v); return v;
  }
  const route = (id, fn) => { UI.routes['#/' + id] = fn; };
  const diffOpts = (sel = 'easy') => `<div class="setup-grid"><div><h3>${ic('flame')} ${T('common.diff')}</h3>${chipGroup('diff', ['easy', 'medium', 'hard'].map((d) => [d, T('diff.' + d), '', { easy: 'sprout', medium: 'mountain', hard: 'flame' }[d]]), sel)}</div></div>`;
  const countOpts = (vals, sel) => `<div class="setup-grid"><div><h3>${ic('list')} ${T('common.count')}</h3>${chipGroup('count', vals.map((c) => [c, N(c), '', 'hash']), sel)}</div></div>`;
  const fig = (id) => (G.STORIES && G.STORIES.FIGURES && G.STORIES.FIGURES[id]) || null;

  /* =============================================================== 1. TRUE OR FALSE: claims (also used by Speed Run) */
  const claimGens = {
    type() { const n = pick(D.FAMOUS_SURAHS), real = SURAHS[n - 1].type, say = Math.random() < 0.5 ? real : (real === 'meccan' ? 'medinan' : 'meccan'); return { text: T('adv.tf.type', { name: esc(sn(n)), t: T(say === 'meccan' ? 'adv.makki' : 'adv.madani') }), ok: say === real, ex: T('adv.fb.type', { name: esc(sn(n)), t: T(real === 'meccan' ? 'adv.makki' : 'adv.madani') }) }; },
    count() { const n = pick(D.FAMOUS_SURAHS), c = SURAHS[n - 1].count, t = Math.random() < 0.5, say = t ? c : c + pick([-3, -2, 2, 3, 5, 10, -5]); return { text: T('adv.tf.count', { name: esc(sn(n)), n: N(say) }), ok: t, ex: T('adv.fb.count', { name: esc(sn(n)), n: N(c) }) }; },
    verse() {
      let v, g = 0; do { v = E.pickFromPool(E.POOL_BY.easy); } while ((v.w > 16 || v.w < 3) && ++g < 30);
      const t = Math.random() < 0.5, other = pick(D.FAMOUS_SURAHS.filter((x) => x !== v.s)), say = t ? v.s : other;
      return { ar: v.ar, sa: [v.s, v.a], tr: trv(v), text: T('adv.tf.verse', { name: esc(sn(say)) }), ok: t, ex: T('adv.fb.surah', { name: esc(sn(v.s)), ref: N(v.s + ':' + v.a) }) };
    },
    next() { const n = pick([1, 2, 3, 12, 18, 19, 36, 55, 56, 67, 78, 93, 94, 96, 97, 108, 109, 110, 111, 112, 113]), t = Math.random() < 0.5, say = t ? n + 1 : pick(for_(114).filter((x) => x !== n + 1 && x !== n)); return { text: T('adv.tf.next', { a: esc(sn(n)), b: esc(sn(say)) }), ok: t, ex: T('adv.fb.next', { a: esc(sn(n)), b: esc(sn(n + 1)) }) }; },
    word() { const w = pick(D.WORDS), i = ADV.lang() === 'bn' ? 2 : 1, t = Math.random() < 0.5, say = t ? w[i] : pick(D.WORDS.filter((x) => x !== w))[i]; return { ar: w[0], tr: wtrHtml(w[0]), text: T('adv.tf.word', { m: esc(say) }), ok: t, ex: T('adv.fb.word', { ar: w[0] + (wtr(w[0]) ? ' (' + wtr(w[0]) + ')' : ''), m: esc(w[i]) }) }; },
    story() {
      const c = pick(D.CHAINS), e = pick(c.ev), t = Math.random() < 0.5, who = t ? c : pick(D.CHAINS.filter((x) => x !== c));
      return { text: T('adv.tf.story', { e: `${e.ic} ${esc(L(e))}`, who: esc(L(who.who)) }), ok: t, ex: T('adv.fb.story', { who: esc(L(c.who)), s: esc(c.s.slice(0, 2).map(sn).join(', ')) }) };
    },
  };
  function for_(n) { return Array.from({ length: n }, (_, i) => i + 1); }
  const claim = () => claimGens[pick(['type', 'count', 'verse', 'next', 'word', 'story', 'verse', 'word'])]();
  const claimQ = () => { const c = claim(); return { p: c.text, ar: c.ar, sa: c.sa, tr: c.tr, opts: [T('adv.true'), T('adv.false')], a: c.ok ? 0 : 1, ex: c.ex, tf: true }; };

  function viewTF() { setup('tf', 'target', countOpts([8, 12, 20], 12), (v) => playTF(+readChips(v, 'count')), { noteKey: 'adv.tf.note' }); }
  function playTF(count) {
    const f = frame('target', T('m.adv.tf.title'), 'adv-tf'); let i = 0, score = 0, right = 0, streak = 0, best = 0, tm = null, left = 0, busy = false; const TIME = 9;
    f.stage.innerHTML = `<div class="adv-tfhud"><span class="adv-pts">${ic('star')} <i data-score>0</i></span><span class="adv-streak">${ic('flame')} <i data-streak>0</i></span></div><div class="adv-timer"><i data-t></i></div>
      <div class="adv-tfstage"><div class="adv-tfhint l">${ic('cross')} ${T('adv.false')}</div><div class="adv-tfhint r">${T('adv.true')} ${ic('check')}</div><div class="adv-tfcard" data-card></div></div>
      <div class="adv-tfbtns"><button class="btn bad-btn big" data-a="0">${ic('cross')} ${T('adv.false')}</button><button class="btn ok-btn big" data-a="1">${ic('check')} ${T('adv.true')}</button></div><p class="adv-ex" data-ex hidden></p>`;
    const card = $('[data-card]', f.stage), tbar = $('[data-t]', f.stage), ex = $('[data-ex]', f.stage); let cur = null;
    const hud = () => { $('[data-score]', f.stage).textContent = N(score); $('[data-streak]', f.stage).textContent = N(streak); };
    const show = () => {
      if (!f.alive()) return; if (i >= count) { clearInterval(tm); finish(f, { id: 'adv_tf', icon: 'target', title: T('adv.tf.done'), score, stars: right >= count * 0.9 ? 3 : right >= count * 0.7 ? 2 : right >= count * 0.4 ? 1 : 0, win: right >= count * 0.4, lines: [T('adv.det.solved', { a: N(right), b: N(count) }), T('adv.sr.beststreak', { n: N(best) })], xp: right * 5 + 8, coins: right + Math.floor(best / 3), again: () => playTF(count) }); return; }
      cur = claim(); busy = false; ex.hidden = true; f.count(T('adv.q.of', { a: N(i + 1), t: N(count) }), (i / count) * 100);
      card.className = 'adv-tfcard in'; card.style.transform = ''; card.innerHTML = `${cur.ar ? `<div class="adv-ar" lang="ar" dir="rtl">${esc(cur.ar)}</div>${cur.tr || ''}${cur.sa ? ADV.sayRow(cur.sa[0], cur.sa[1]) : ''}` : ''}<p>${cur.text}</p><span class="stamp"></span>`;
      left = TIME; tbar.style.transition = 'none'; tbar.style.width = '100%'; void tbar.offsetWidth; tbar.style.transition = `width ${TIME}s linear`; tbar.style.width = '0%';
      clearInterval(tm); tm = setInterval(() => { if (!f.alive()) { clearInterval(tm); return; } left--; if (left <= 0) { clearInterval(tm); answer(-1, 0); } }, 1000);
    };
    const answer = (a, dir) => {
      if (busy) return; busy = true; clearInterval(tm); const ok = a === (cur.ok ? 1 : 0); i++;
      const gain = ok ? 10 + Math.max(0, left) + (streak >= 4 ? 5 : 0) : 0; if (ok) { right++; streak++; best = Math.max(best, streak); score += gain; SFX.correct(); } else { streak = 0; SFX.wrong(); }
      card.classList.add(ok ? 'good' : 'bad'); card.querySelector('.stamp').textContent = ok ? '✓' : '✗'; card.style.transform = `translateX(${dir * 140}px) rotate(${dir * 14}deg)`; card.style.opacity = '.9';
      ex.innerHTML = `${ic(ok ? 'check' : 'info')} ${cur.ex}`; ex.classList.toggle('bad', !ok); ex.hidden = false; hud(); tbar.style.transition = 'none';
      setTimeout(show, ok ? 1100 : 2000);
    };
    $$('[data-a]', f.stage).forEach((b) => { b.onclick = () => answer(+b.dataset.a, +b.dataset.a ? 1 : -1); });
    // swipe: right = True, left = False
    let sx = null;
    card.addEventListener('pointerdown', (e) => { if (busy) return; sx = e.clientX; card.setPointerCapture(e.pointerId); card.classList.add('drag'); });
    card.addEventListener('pointermove', (e) => { if (sx == null) return; const dx = e.clientX - sx; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; f.stage.classList.toggle('lean-r', dx > 40); f.stage.classList.toggle('lean-l', dx < -40); });
    const up = (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; card.classList.remove('drag'); f.stage.classList.remove('lean-r', 'lean-l'); if (Math.abs(dx) > 90) answer(dx > 0 ? 1 : 0, dx > 0 ? 1 : -1); else card.style.transform = ''; };
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', () => { sx = null; card.style.transform = ''; card.classList.remove('drag'); });
    hud(); show();
  }
  route('tf', viewTF);

  /* =============================================================== 3. MEANING MATCH (flip cards) */
  function viewMeaning() { setup('meaning', 'brain', `<div class="setup-grid"><div><h3>${ic('layers')} ${T('adv.mm.pairs')}</h3>${chipGroup('pairs', [4, 6, 8].map((c) => [c, N(c), T('diff.' + { 4: 'easy', 6: 'medium', 8: 'hard' }[c]), 'hash']), 6)}</div></div>`, (v) => playMeaning(+readChips(v, 'pairs')), { noteKey: 'adv.mm.note' }); }
  function playMeaning(pairs) {
    const f = frame('brain', T('m.adv.meaning.title'), 'adv-mm'), idx = ADV.lang() === 'bn' ? 2 : 1, words = shuffle(D.WORDS).slice(0, pairs);
    const cards = shuffle(words.flatMap((w, p) => [{ p, t: w[0], ar: true }, { p, t: w[idx], ar: false }])); let moves = 0, matched = 0, first = null, lock = false;
    f.stage.innerHTML = `<div class="adv-mmtop"><span>${ic('shuffle')} <b data-moves>${N(0)}</b> ${T('adv.mm.moves')}</span><span>${ic('check')} <b data-m>${N(0)}</b>/${N(pairs)}</span></div><div class="adv-mmgrid c${pairs}" data-grid>${cards.map((c, k) => `<button type="button" class="adv-flip-card" data-k="${k}" aria-label="${esc(T('adv.mm.card'))}"><span class="in"><span class="bk"><svg viewBox="0 0 40 40"><path d="M20 4l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff" opacity=".8"/></svg></span><span class="fr ${c.ar ? 'ar' : ''}" ${c.ar ? 'lang="ar" dir="rtl"' : ''}>${esc(c.t)}${c.ar ? wtrHtml(c.t) : ''}</span></span></button>`).join('')}</div>`;
    const els = $$('.adv-flip-card', f.stage), mv = $('[data-moves]', f.stage), mm = $('[data-m]', f.stage);
    f.count(T('adv.mm.moves.n', { n: N(0) }), 0);
    els.forEach((el) => { el.onclick = () => {
      if (lock || el.classList.contains('on') || el.classList.contains('done')) return; el.classList.add('on'); SFX.click();
      if (first == null) { first = el; return; }
      const a = cards[+first.dataset.k], b = cards[+el.dataset.k]; moves++; mv.textContent = N(moves);
      if (a.p === b.p) { matched++; mm.textContent = N(matched); [first, el].forEach((x) => { x.classList.add('done'); burstAt(x, 8); }); SFX.correct(); first = null; f.count(T('adv.mm.moves.n', { n: N(moves) }), (matched / pairs) * 100);
        if (matched === pairs) setTimeout(() => { if (!f.alive()) return; const extra = Math.max(0, moves - pairs); finish(f, { id: 'adv_meaning', icon: 'brain', title: T('adv.mm.done'), score: Math.max(20, pairs * 20 - extra * 6), stars: extra <= pairs * 0.4 ? 3 : extra <= pairs ? 2 : 1, lines: [T('adv.mm.l1', { n: N(moves) })], xp: pairs * 4 + 6, coins: pairs + 2, again: () => playMeaning(pairs) }); }, 900);
      } else { lock = true; const x = first; first = null; setTimeout(() => { x.classList.remove('on'); el.classList.remove('on'); lock = false; }, 950); x.classList.add('miss'); el.classList.add('miss'); setTimeout(() => { x.classList.remove('miss'); el.classList.remove('miss'); }, 700); SFX.wrong(); }
    }; });
  }
  route('meaning', viewMeaning);

  /* =============================================================== 4. VERSE PUZZLE (drag words into the right order) */
  const PZ = { easy: [4, 6], medium: [7, 10], hard: [11, 16] };
  function puzzleVerse(d) {
    const [lo, hi] = PZ[d], pool = E.POOLS[d === 'easy' ? 'easy' : d === 'medium' ? 'medium' : 'hard'].filter((v) => v.w >= lo && v.w <= hi);
    return pick(pool.length ? pool : E.V.filter((v) => v.w >= lo && v.w <= hi && E.uniqueToSurah(v)));
  }
  function viewPuzzle() { setup('puzzle', 'puzzle', diffOpts('easy') + countOpts([3, 5, 8], 5), (v) => playPuzzle(readChips(v, 'diff'), +readChips(v, 'count')), { noteKey: 'adv.pz.note' }); }
  function playPuzzle(diff, rounds) {
    const f = frame('puzzle', T('m.adv.puzzle.title'), 'adv-pz'); let i = 0, total = 0, right = 0;
    const next = () => {
      if (!f.alive()) return; if (G.AUDIO) G.AUDIO.stop(); if (i >= rounds) { finish(f, { id: 'adv_puzzle', icon: 'puzzle', title: T('adv.pz.done'), score: total, stars: right >= rounds ? 3 : right >= rounds * 0.6 ? 2 : right ? 1 : 0, win: right > 0, lines: [T('adv.det.solved', { a: N(right), b: N(rounds) })], xp: right * 10 + 6, coins: right * 3, again: () => playPuzzle(diff, rounds) }); return; }
      const v = puzzleVerse(diff), ws = v.ar.split(/\s+/).filter(Boolean); let order = shuffle(ws.map((w, k) => ({ w, k }))); if (order.every((x, j) => x.w === ws[j])) order.reverse();
      let tries = 0, hint = diff !== 'hard', lockd = false; f.count(T('adv.q.of', { a: N(i + 1), t: N(rounds) }), (i / rounds) * 100);
      f.stage.innerHTML = `<div class="adv-pzref"><span class="pill">${ic('book')} <span>${esc(sn(v.s))} ${N(v.s + ':' + v.a)}</span></span></div>
        <div data-say ${diff === 'hard' ? 'hidden' : ''}>${ADV.sayRow(v.s, v.a)}</div>
        <div class="adv-pztr ${hint ? '' : 'hid'}" data-tr><p>${esc(ADV.clip(tr(v), 200))}</p><button class="btn small ghost" data-hint>${ic('bulb')} ${T('adv.pz.hint')}</button></div>
        <p class="muted small center">${T('adv.pz.drag')}</p><div class="adv-pzrow" dir="rtl" data-row>${order.map((x, j) => `<div class="sortable-i adv-word" data-id="${x.k}" data-w="${esc(x.w)}" tabindex="0" lang="ar">${esc(x.w)}</div>`).join('')}</div>
        <div class="row center"><button class="btn primary big" data-check>${ic('check')} ${T('adv.ch.check')}</button></div><p class="adv-ex" data-msg hidden></p>`;
      const row = $('[data-row]', f.stage), msg = $('[data-msg]', f.stage), sort = sortable(row, { lock: () => lockd });
      $('[data-hint]', f.stage).onclick = (e) => { hint = true; $('[data-tr]', f.stage).classList.remove('hid'); e.target.closest('button').hidden = true; };
      if (hint) $('[data-hint]', f.stage).hidden = true;
      const done = (okFlag) => { lockd = true; $('[data-say]', f.stage).hidden = false; const b = $('[data-check]', f.stage); b.innerHTML = `${i + 1 >= rounds ? T('adv.finish') : T('next')} ${UI.ICON.arrow}`; b.onclick = () => { i++; next(); }; };
      $('[data-check]', f.stage).onclick = () => {
        if (lockd) return; tries++; const cur = $$('.adv-word', row).map((el) => el.dataset.w), ok = cur.every((w, j) => w === ws[j]);
        $$('.adv-word', row).forEach((el, j) => { el.classList.remove('ok', 'bad'); el.classList.add(el.dataset.w === ws[j] ? 'ok' : 'bad'); });
        if (ok) { SFX.correct(); confetti(40); right++; total += Math.max(20, 100 - (tries - 1) * 30 - (diff === 'hard' ? 0 : 0)); msg.hidden = false; msg.classList.remove('bad'); msg.innerHTML = `${ic('check')} ${T('adv.fb.surah', { name: esc(sn(v.s)), ref: N(v.s + ':' + v.a) })}${ADV.trv(v)}`; done(true); }
        else { SFX.wrong(); row.classList.add('shake'); setTimeout(() => row.classList.remove('shake'), 500); msg.hidden = false; msg.classList.add('bad'); msg.innerHTML = `${ic('info')} ${T('adv.ch.no', { n: N($$('.adv-word.ok', row).length) })}`;
          if (tries >= 3) { ws.forEach((w, j) => { const el = $$('.adv-word', row).find((x) => x.dataset.w === w && !x.dataset.p); if (el) { el.dataset.p = 1; row.append(el); } }); $$('.adv-word', row).forEach((el) => { el.classList.remove('bad'); el.classList.add('ok'); }); msg.innerHTML = `${ic('info')} ${T('adv.ch.reveal')}`; done(false); } }
      };
    };
    next();
  }
  route('puzzle', viewPuzzle);

  /* =============================================================== 6. SPEED RUN */
  function viewSpeed() { setup('speed', 'bolt', '', () => playSpeed(), { noteKey: 'adv.sr.note' }); }
  function playSpeed() {
    const f = frame('bolt', T('m.adv.speed.title'), 'adv-sr'); let left = 60, score = 0, streak = 0, best = 0, right = 0, wrong = 0, over = false, qn = 0;
    f.stage.innerHTML = `<div class="adv-srtop"><div class="adv-clock big"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" stroke-width="4"/><circle data-ring cx="18" cy="18" r="15" fill="none" stroke="#ff8a3d" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" transform="rotate(-90 18 18)"/></svg><b data-left>60</b></div>
      <div class="adv-srstats"><span class="adv-pts">${ic('star')} <i data-score>0</i></span><span class="adv-streak">${ic('flame')} <i data-streak>0</i> <small data-mult></small></span></div></div><div data-q class="adv-qhost"></div><div class="adv-bonus" data-bonus></div>`;
    const ring = $('[data-ring]', f.stage), lt = $('[data-left]', f.stage);
    const hud = () => { $('[data-score]', f.stage).textContent = N(score); $('[data-streak]', f.stage).textContent = N(streak); $('[data-mult]', f.stage).textContent = streak >= 10 ? '×3' : streak >= 5 ? '×2' : ''; f.count(T('adv.sr.cnt', { n: N(right) }), 100 - (left / 60) * 100); };
    const end = () => { if (over) return; over = true; clearInterval(tm); finish(f, { id: 'adv_speed', icon: 'bolt', title: T('adv.sr.done'), score, stars: score >= 400 ? 3 : score >= 200 ? 2 : score >= 60 ? 1 : 0, win: score >= 60, lines: [T('adv.sr.l1', { a: N(right), b: N(right + wrong) }), T('adv.sr.beststreak', { n: N(best) })], xp: Math.min(80, right * 3 + 5), coins: Math.min(30, Math.floor(score / 25)), again: playSpeed }); };
    const tm = setInterval(() => { if (!f.alive()) { clearInterval(tm); return; } left--; lt.textContent = N(Math.max(0, left)); ring.style.strokeDashoffset = (94.2 * (1 - left / 60)).toFixed(1); if (left <= 10) { lt.parentNode.classList.add('hurry'); if (left > 0) SFX.tick(); } if (left <= 0) end(); }, 1000);
    const nextQ = () => {
      if (over) return; qn++; const q = Math.random() < 0.28 ? claimQ() : bank.make(pick(['easy', 'easy', 'medium', 'hard']));
      ask($('[data-q]', f.stage), q, { noEx: false, onDone: (ok) => {
        if (over) return;
        if (ok) { right++; streak++; best = Math.max(best, streak); const mult = streak >= 10 ? 3 : streak >= 5 ? 2 : 1; score += 10 * mult; if (streak % 5 === 0) { left += 3; lt.textContent = N(left); const b = $('[data-bonus]', f.stage); b.textContent = T('adv.sr.bonus'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); } }
        else { wrong++; streak = 0; } hud(); setTimeout(nextQ, ok ? 420 : 1100);
      } });
    };
    hud(); nextQ();
  }
  route('speed', viewSpeed);

  G.QUIZTYPES = { claimQ, claim };
  G.APP.route();
})((window.GTV = window.GTV || {}));
