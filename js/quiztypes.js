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

  /* =============================================================== 2. WHO IS SPEAKING? */
  const SPK = {
    allah: { ic: '✨', c: '#e0a82e' }, prophet: { ic: '🧑‍🏫', c: '#2a8fcb' }, angel: { ic: '🪽', c: '#9b8cf0' },
  };
  function viewSpeaker() { setup('speaker', 'smile', countOpts([6, 10, 15], 10), (v) => playSpeaker(+readChips(v, 'count')), { noteKey: 'adv.sp.note' }); }
  function playSpeaker(count) {
    const f = frame('smile', T('m.adv.speaker.title'), 'adv-sp'), pool = shuffle(D.SPEAKERS).slice(0, count); let i = 0, score = 0, right = 0;
    const next = () => {
      if (!f.alive()) return; if (i >= pool.length) { finish(f, { id: 'adv_speaker', icon: 'smile', title: T('adv.sp.done'), score, stars: right >= pool.length * 0.9 ? 3 : right >= pool.length * 0.65 ? 2 : right ? 1 : 0, win: right > 0, lines: [T('adv.det.solved', { a: N(right), b: N(pool.length) })], xp: right * 6 + 8, coins: right * 2, again: () => playSpeaker(count) }); return; }
      const [s, a, who, name, nameBn] = pool[i], v = E.verse(s, a); f.count(T('adv.q.of', { a: N(i + 1), t: N(pool.length) }), (i / pool.length) * 100);
      f.stage.innerHTML = `<div class="adv-hero small">${ART.scene('speaker')}</div><div class="adv-spcard"><div class="adv-ar" lang="ar" dir="rtl">${esc(clipAr(v.ar, 22))}</div>${ADV.trv(v, 22)}<p class="adv-trline">${esc(ADV.clip(tr(v), 220))}</p>${ADV.sayRow(s, a)}</div>
        <p class="adv-prompt center">${T('adv.sp.q')}</p><div class="adv-spbtns">${['allah', 'prophet', 'angel'].map((k) => `<button class="adv-spbtn" data-k="${k}" style="--c:${SPK[k].c}"><span class="e">${SPK[k].ic}</span><b>${T('adv.sp.' + k)}</b></button>`).join('')}</div><p class="adv-ex" data-ex hidden></p><div class="row center" data-nx></div>`;
      $$('.adv-spbtn', f.stage).forEach((b) => { b.onclick = () => {
        $$('.adv-spbtn', f.stage).forEach((x) => { x.disabled = true; if (x.dataset.k === who) x.classList.add('ok'); }); const ok = b.dataset.k === who; if (!ok) b.classList.add('bad');
        if (ok) { right++; score += 10; SFX.correct(); burstAt(b, 14); } else SFX.wrong(); i++;
        const who2 = who === 'prophet' && name ? (ADV.lang() === 'bn' ? nameBn : T('adv.sp.prophetN', { n: name })) : T('adv.sp.' + who), ex = $('[data-ex]', f.stage);
        ex.innerHTML = `${ic(ok ? 'check' : 'info')} ${T('adv.sp.fb', { who: esc(who2), ref: esc(sn(s)) + ' ' + N(s + ':' + a) })}`; ex.classList.toggle('bad', !ok); ex.hidden = false;
        const nx = h(`<button class="btn primary">${i >= pool.length ? T('adv.finish') : T('next')} ${UI.ICON.arrow}</button>`); $('[data-nx]', f.stage).append(nx); nx.onclick = next; nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }; });
    };
    next();
  }
  route('speaker', viewSpeaker);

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
      if (!f.alive()) return; if (i >= rounds) { finish(f, { id: 'adv_puzzle', icon: 'puzzle', title: T('adv.pz.done'), score: total, stars: right >= rounds ? 3 : right >= rounds * 0.6 ? 2 : right ? 1 : 0, win: right > 0, lines: [T('adv.det.solved', { a: N(right), b: N(rounds) })], xp: right * 10 + 6, coins: right * 3, again: () => playPuzzle(diff, rounds) }); return; }
      const v = puzzleVerse(diff), ws = v.ar.split(/\s+/).filter(Boolean); let order = shuffle(ws.map((w, k) => ({ w, k }))); if (order.every((x, j) => x.w === ws[j])) order.reverse();
      let tries = 0, hint = diff !== 'hard', lockd = false; f.count(T('adv.q.of', { a: N(i + 1), t: N(rounds) }), (i / rounds) * 100);
      f.stage.innerHTML = `<div class="adv-pzref"><span class="pill">${ic('book')} <span>${esc(sn(v.s))} ${N(v.s + ':' + v.a)}</span></span></div>
        <div class="adv-pztr ${hint ? '' : 'hid'}" data-tr><p>${esc(ADV.clip(tr(v), 200))}</p><button class="btn small ghost" data-hint>${ic('bulb')} ${T('adv.pz.hint')}</button></div>
        <p class="muted small center">${T('adv.pz.drag')}</p><div class="adv-pzrow" dir="rtl" data-row>${order.map((x, j) => `<div class="sortable-i adv-word" data-id="${x.k}" data-w="${esc(x.w)}" tabindex="0" lang="ar">${esc(x.w)}</div>`).join('')}</div>
        <div class="row center"><button class="btn primary big" data-check>${ic('check')} ${T('adv.ch.check')}</button></div><p class="adv-ex" data-msg hidden></p>`;
      const row = $('[data-row]', f.stage), msg = $('[data-msg]', f.stage), sort = sortable(row, { lock: () => lockd });
      $('[data-hint]', f.stage).onclick = (e) => { hint = true; $('[data-tr]', f.stage).classList.remove('hid'); e.target.closest('button').hidden = true; };
      if (hint) $('[data-hint]', f.stage).hidden = true;
      const done = (okFlag) => { lockd = true; const b = $('[data-check]', f.stage); b.innerHTML = `${i + 1 >= rounds ? T('adv.finish') : T('next')} ${UI.ICON.arrow}`; b.onclick = () => { i++; next(); }; };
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

  /* =============================================================== 5. PROPHET TIMELINE */
  function viewTimeline() { setup('timeline', 'layers', `<div class="setup-grid"><div><h3>${ic('play')} ${T('adv.tl.how')}</h3>${chipGroup('tm', [['order', T('adv.tl.order'), T('adv.tl.order.s'), 'list'], ['match', T('adv.tl.match'), T('adv.tl.match.s'), 'puzzle']], 'order')}</div></div>`, (v) => (readChips(v, 'tm') === 'match' ? playTLMatch() : playTLOrder(+readChips(v, 'n'))), { noteKey: 'adv.tl.note' }); }
  function playTLOrder() {
    const f = frame('layers', T('m.adv.timeline.title'), 'adv-tl'); let r = 0, total = 0, perfect = 0; const SIZES = [4, 6, 8];
    const round = () => {
      if (!f.alive()) return; if (r >= SIZES.length) { finish(f, { id: 'adv_timeline', icon: 'layers', title: T('adv.tl.done'), score: total, stars: perfect >= 3 ? 3 : perfect >= 2 ? 2 : 1, lines: [T('adv.ch.l1', { a: N(perfect), b: N(3) })], xp: 12 * SIZES.length + perfect * 6, coins: 4 * SIZES.length, again: playTLOrder }); return; }
      const ids = [...D.PROPHETS.keys()], chosen = shuffle(ids).slice(0, SIZES[r]).sort((a, b) => a - b); let items = shuffle(chosen); if (items.every((x, j) => x === chosen[j])) items.reverse(); let tries = 0, lockd = false;
      f.count(T('adv.q.of', { a: N(r + 1), t: N(SIZES.length) }), (r / SIZES.length) * 100);
      f.stage.innerHTML = `<div class="adv-hero small">${ART.scene('timeline')}</div><p class="adv-prompt center">${T('adv.tl.q')}</p><div class="adv-tlends"><span>${T('adv.tl.oldest')}</span><i></i><span>${T('adv.tl.newest')}</span></div>
        <div class="adv-tlrow" data-row>${items.map((x) => { const p = D.PROPHETS[x]; return `<div class="sortable-i adv-pchip" data-id="${x}" tabindex="0"><span class="e">${p.ic}</span><b>${esc(L(p))}</b></div>`; }).join('')}</div>
        <div class="row center"><button class="btn primary big" data-check>${ic('check')} ${T('adv.ch.check')}</button></div><p class="adv-ex" data-msg hidden></p>`;
      const row = $('[data-row]', f.stage), msg = $('[data-msg]', f.stage), sort = sortable(row, { lock: () => lockd });
      const doneBtn = (e) => { lockd = true; e.target.innerHTML = `${r + 1 >= SIZES.length ? T('adv.finish') : T('next')} ${UI.ICON.arrow}`; e.target.onclick = () => { r++; round(); }; };
      $('[data-check]', f.stage).onclick = (e) => {
        if (lockd) return; tries++; const cur = $$('.adv-pchip', row).map((el) => +el.dataset.id), ok = cur.every((x, j) => x === chosen[j]);
        $$('.adv-pchip', row).forEach((el, j) => { el.classList.remove('ok', 'bad'); el.classList.add(+el.dataset.id === chosen[j] ? 'ok' : 'bad'); });
        if (ok) { SFX.correct(); confetti(40); total += Math.max(20, 100 - (tries - 1) * 30); if (tries === 1) perfect++; msg.hidden = false; msg.classList.remove('bad'); msg.innerHTML = `${ic('check')} ${T('adv.tl.ok')}`; doneBtn(e); }
        else { SFX.wrong(); row.classList.add('shake'); setTimeout(() => row.classList.remove('shake'), 500); msg.hidden = false; msg.classList.add('bad'); msg.innerHTML = `${ic('info')} ${T('adv.ch.no', { n: N($$('.adv-pchip.ok', row).length) })}`; if (tries >= 3) { chosen.forEach((x) => row.append($(`.adv-pchip[data-id="${x}"]`, row))); $$('.adv-pchip', row).forEach((el) => { el.classList.remove('bad'); el.classList.add('ok'); }); msg.innerHTML = `${ic('info')} ${T('adv.ch.reveal')}`; doneBtn(e); } }
      };
    };
    round();
  }
  function playTLMatch() {
    const f = frame('layers', T('m.adv.timeline.title'), 'adv-tl'), P = shuffle(D.PROPHETS).slice(0, 6), right = shuffle(P); let sel = null, matched = 0, moves = 0;
    f.stage.innerHTML = `<p class="adv-prompt center">${T('adv.tl.mq')}</p><div class="adv-tlmatch"><div class="col" data-l>${P.map((p, k) => `<button class="adv-mchip" data-p="${k}"><span class="e">${p.ic}</span><b>${esc(L(p))}</b></button>`).join('')}</div><div class="col" data-r>${right.map((p) => `<button class="adv-mchip story" data-id="${p.id}"><span>${esc(L(p.h))}</span></button>`).join('')}</div></div>`;
    f.count(T('adv.mm.moves.n', { n: N(0) }), 0); let selL = null, selR = null;
    const colors = ['#ff9ec3', '#ffd166', '#7fd1b0', '#7fc4ff', '#b79cf5', '#ffa66b'];
    const tryPair = () => {
      if (!selL || !selR) return; moves++; const p = P[+selL.dataset.p], ok = p.id === selR.dataset.id;
      if (ok) { const c = colors[matched++ % colors.length]; [selL, selR].forEach((x) => { x.classList.remove('sel'); x.classList.add('done'); x.style.setProperty('--mc', c); x.disabled = true; }); SFX.correct(); burstAt(selR, 10); f.count(T('adv.mm.moves.n', { n: N(moves) }), (matched / P.length) * 100);
        if (matched === P.length) setTimeout(() => { if (!f.alive()) return; const extra = Math.max(0, moves - P.length); finish(f, { id: 'adv_timeline', icon: 'layers', title: T('adv.tl.done'), score: Math.max(20, P.length * 20 - extra * 8), stars: extra <= 1 ? 3 : extra <= 4 ? 2 : 1, lines: [T('adv.mm.l1', { n: N(moves) })], xp: 30, coins: 10, again: playTLMatch }); }, 800); }
      else { SFX.wrong(); [selL, selR].forEach((x) => { x.classList.add('miss'); setTimeout(() => x.classList.remove('miss', 'sel'), 600); }); }
      selL = selR = null;
    };
    f.stage.addEventListener('click', (e) => { const b = e.target.closest('.adv-mchip'); if (!b || b.disabled) return; SFX.click(); const left = b.closest('[data-l]'); const cur = left ? selL : selR; if (cur) cur.classList.remove('sel'); b.classList.add('sel'); if (left) selL = b; else selR = b; tryPair(); });
  }
  route('timeline', viewTimeline);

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

  /* =============================================================== 7. DAILY STORY CARD */
  const dayNo = () => Math.floor(new Date(ADV.today() + 'T00:00:00').getTime() / 864e5);
  function viewStory() {
    const c = D.CHAINS[dayNo() % D.CHAINS.length], ds = adv.dstory = adv.dstory || { done: {}, streak: 0, last: '' }, t = ADV.today(), done = !!ds.done[t];
    const v = h(`<div class="adv-setup card"><div class="adv-hero">${ART.scene('story')}</div><p class="eyebrow">${ic('calendar')} ${T('adv.eyebrow.quiz')}</p><h1>${T('m.adv.story.title')}</h1><p class="lead">${T('adv.story.lead')}</p>
      <div class="adv-todaycard"><span class="e">${c.ic}</span><div><small>${T('adv.story.today')}</small><b>${esc(L(c.who))}</b></div>${done ? `<span class="adv-done">${ic('check')} ${T('adv.story.done')}</span>` : ''}</div>
      <p class="adv-gstats"><span>${ic('flame')} ${T('adv.story.streak', { n: N(storyStreak()) })}</span></p><p class="note">${ic('info')} <span>${T('adv.story.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${UI.ICON.play} ${done ? T('adv.story.replay') : T('adv.story.read')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, 'story'); $('#go', v).onclick = () => playStory(c);
  }
  function storyStreak() { const ds = adv.dstory; if (!ds || !ds.last) return 0; const gap = Math.round((new Date(ADV.today() + 'T00:00:00') - new Date(ds.last + 'T00:00:00')) / 864e5); return gap <= 1 ? ds.streak : 0; }
  function playStory(c) {
    const f = frame('calendar', T('m.adv.story.title'), 'adv-story'); let k = 0;
    const slide = () => {
      if (!f.alive()) return; if (k >= c.ev.length) { quiz(); return; } const e = c.ev[k]; f.count(T('adv.q.of', { a: N(k + 1), t: N(c.ev.length) }), (k / c.ev.length) * 50);
      f.stage.innerHTML = `<div class="adv-slide"><div class="adv-slidearc"><span class="e big">${e.ic}</span></div><small>${T('adv.story.part', { a: N(k + 1), t: N(c.ev.length) })}</small><h3>${esc(L(c.who))}</h3><p class="adv-storytext">${esc(L(e))}</p>
        <div class="adv-dots">${c.ev.map((_, j) => `<i class="${j <= k ? 'on' : ''}"></i>`).join('')}</div><div class="row center">${k ? `<button class="btn ghost" data-prev>${ic('back')}</button>` : ''}<button class="btn primary big" data-n>${k + 1 >= c.ev.length ? T('adv.story.toquiz') : T('next')} ${UI.ICON.arrow}</button></div></div>`;
      $('[data-n]', f.stage).onclick = () => { k++; slide(); }; const pv = $('[data-prev]', f.stage); if (pv) pv.onclick = () => { k--; slide(); };
    };
    const quiz = () => {
      const evs = c.ev.map((e) => L(e)), qs = []; const others = (keep) => shuffle(evs.filter((x) => x !== keep)).slice(0, 3);
      const j = 1 + Math.floor(Math.random() * (c.ev.length - 2));
      const o1 = withAns(evs[0], others(evs[0])); qs.push({ p: T('adv.story.q1'), opts: o1.opts.map(esc), a: o1.a, ex: T('adv.story.fb1', { e: esc(evs[0]) }) });
      const o2 = withAns(evs[j + 1], others(evs[j + 1]).filter((x) => x !== evs[j])); qs.push({ p: T('adv.story.q2'), sub: `${c.ev[j].ic} ${esc(evs[j])}`, opts: o2.opts.map(esc), a: o2.a, ex: T('adv.story.fb2', { e: esc(evs[j + 1]) }) });
      const o3 = withAns(c.s[0], shuffle(D.FAMOUS_SURAHS.filter((x) => !c.s.includes(x))).slice(0, 3)); qs.push({ p: T('adv.story.q3', { who: esc(L(c.who)) }), opts: o3.opts.map(NAMEHTML), a: o3.a, ex: T('adv.story.fb3', { s: esc(c.s.slice(0, 3).map(sn).join(', ')) }) });
      let qi = 0, right = 0;
      const nextQ = () => {
        if (!f.alive()) return; if (qi >= qs.length) { endQuiz(); return; } f.count(T('adv.q.of', { a: N(qi + 1), t: N(qs.length) }), 50 + (qi / qs.length) * 50);
        f.stage.innerHTML = `<div class="adv-hero small">${ART.scene('story')}</div><div data-q class="adv-qhost"></div><div class="row center" data-nx></div>`;
        ask($('[data-q]', f.stage), qs[qi], { onDone: (ok) => { if (ok) right++; qi++; const b = h(`<button class="btn primary">${qi >= qs.length ? T('adv.finish') : T('next')} ${UI.ICON.arrow}</button>`); $('[data-nx]', f.stage).append(b); b.onclick = nextQ; b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
      };
      const endQuiz = () => {
        const ds = adv.dstory = adv.dstory || { done: {}, streak: 0, last: '' }, t = ADV.today(), first = !ds.done[t];
        if (first) { const gap = ds.last ? Math.round((new Date(t + 'T00:00:00') - new Date(ds.last + 'T00:00:00')) / 864e5) : 99; ds.streak = gap === 1 ? ds.streak + 1 : 1; ds.last = t; ds.done[t] = right; save(); }
        finish(f, { id: 'adv_story', icon: 'calendar', title: T('adv.story.end'), score: right * 30 + (first ? 10 : 0), stars: right, lines: [T('adv.det.solved', { a: N(right), b: N(qs.length) }), first ? T('adv.story.streak', { n: N(ds.streak) }) : T('adv.story.again.note')], xp: first ? 20 + right * 5 : right, coins: first ? 8 + right * 2 : 0, again: () => playStory(c) });
      };
      nextQ();
    };
    slide();
  }
  route('story', viewStory);

  G.QUIZTYPES = { claimQ, claim };
  G.APP.route();
})((window.GTV = window.GTV || {}));
