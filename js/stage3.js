/* Guess the Verse - Stage 3 UI: Learn Mode (flashcards), Juz Mode, Memorisation Test, Duel Mode, Kids Mode.
 * Plugs into app.js through GTV.UI (routes, MODES) and uses GTV.ENGINE.S3 for the logic. */
(function (G) {
  'use strict';
  const { ENGINE: E, PROG: PR, I18N, UI, AUDIO, SFX } = G;
  const { T, N, $, $$, h, esc, ic, ICON, setView, toast, modal, startSession, bindChips, readChips, diffChips, countChips, reciterSelect, bindReciter, resultsView, setBest, mean, mcls, arText, trLine, settings, MODES, confetti } = UI;
  const S3 = E.S3, sn = (n) => I18N.sName(n), SURAHS = G.SURAHS;
  const back = () => `<a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a>`;
  const arSz = (w) => (w <= 8 ? 'xl' : w <= 16 ? 'lg' : w <= 30 ? 'md' : w <= 55 ? 'sm' : 'xs');
  const ref = (s, a) => `${sn(s)} ${N(s + ':' + a)}`;
  const chips = (name, vals, sel, fmt) => `<div class="chip-group" data-name="${name}">${vals.map((v) => `<button type="button" class="chip ${String(v) === String(sel) ? 'on' : ''}" data-val="${v}">${fmt ? fmt(v) : N(v)}</button>`).join('')}</div>`;
  const trFillSoon = (root) => { if (G.trReady) setTimeout(G.trReady, 50); return root; };
  /** toast new achievements / level-ups earned outside a quiz */
  function notify(res) {
    if (!res) return;
    (res.ach || []).forEach((id, i) => setTimeout(() => toast(`${T('ach.' + id)} · ${T('ach.' + id + '.d')}`), i * 600));
    if (res.levelUp) { SFX.fanfare(); toast(T('rw.level', { n: res.levelUp }) + ' ' + GTV.TITLES.titleOf(res.levelUp, I18N.lang)); }
  }
  /** the shared frame of the game screens: top bar with a quit button, a label and a counter */
  function gameShell(icon, labelText, kids) {
    location.hash = '#/play';
    const shell = h(`<section class="quiz s3game"><div class="qtop"><button class="btn ghost small" data-act="quit">${ic('logout')} ${T('quit')}</button>
      <div class="qmeta"><span class="pill">${ic(icon)}<span>${esc(labelText)}</span></span><span class="qcount" data-count></span></div></div>
      <div class="progress" aria-hidden="true"><i data-prog></i></div><div class="stage" data-stage></div></section>`);
    setView(shell, 'play'); if (kids) document.body.classList.add('kids');
    $('[data-act="quit"]', shell).onclick = () => {
      const m = modal(`<h2>${ic('logout')} ${T('quit.t')}</h2><p class="muted">${T('quit.s')}</p><div class="row end"><button class="btn ghost" data-close>${T('quit.keep')}</button><button class="btn danger" id="yes">${T('quit')}</button></div>`);
      $('#yes', m.el).onclick = () => { m.close(); G.quitOK = true; location.hash = '#/'; };
    };
    return { shell, stage: $('[data-stage]', shell), count: (t, pct) => { $('[data-count]', shell).textContent = t; $('[data-prog]', shell).style.width = `${pct}%`; } };
  }
  const audioBtn = (s, a, cls = '') => `<button type="button" class="btn small ghost play-btn ${cls}" data-say="${s}:${a}" aria-label="${esc(T('play.aria'))}">${ICON.play} ${T('learn.listen')}</button>`;
  function bindSay(root) { root.addEventListener('click', (e) => { const b = e.target.closest('[data-say]'); if (!b) return; const [s, a] = b.dataset.say.split(':').map(Number); AUDIO.toggle(s, a, settings.reciter); }); }

  /* =============================================================== LEARN MODE (flashcards) */
  const LEARN_ROUND = 10;
  const knownIn = (s) => { let k = 0; const pre = s + ':'; for (const key in PR.st.learn) if (key.startsWith(pre)) k++; return k; };
  function viewLearn() {
    const total = Object.keys(PR.st.learn).length;
    const v = h(`<div class="surah-page learn-page"><div class="card head"><p class="eyebrow">${ic('layers')} ${T('learn.eyebrow')}</p><h1>${T('m.learn.title')}</h1><p class="lead">${T('learn.lead')}</p>
      <p class="note">${ic('info')} <span>${T('learn.note', { xp: PR.CFG.xpLearn })}</span></p>
      <input id="q" class="search" type="search" placeholder="${esc(T('s.search'))}" autocomplete="off"></div>
      <div class="surah-grid" id="grid">${SURAHS.map((s) => { const k = knownIn(s.n), p = Math.round((k / s.count) * 100); return `<button class="surah-tile ${k === s.count ? 'done' : ''}" data-n="${s.n}" data-search="${esc((s.n + ' ' + s.en + ' ' + s.ar + ' ' + s.bn + ' ' + sn(s.n)).toLowerCase())}"><span class="sn"><i>${N(s.n)}</i></span><span class="sar" lang="ar">${esc(s.ar)}</span><span class="sen">${esc(sn(s.n))}</span><span class="sinfo">${T('learn.progress', { k, n: s.count })}</span><span class="lbar" aria-hidden="true"><i style="width:${p}%"></i></span></button>`; }).join('')}</div>
      <p class="muted center none" id="none" hidden>${T('s.none')}</p>${total ? '' : ''}</div>`);
    setView(v, 'learn');
    const q = $('#q', v);
    q.oninput = () => { const t = q.value.trim().toLowerCase(); let n = 0; $$('.surah-tile', v).forEach((b) => { const ok = !t || b.dataset.search.includes(t); b.hidden = !ok; if (ok) n++; }); $('#none', v).hidden = n > 0; };
    $('#grid', v).onclick = (e) => { const b = e.target.closest('.surah-tile'); if (b) studySurah(+b.dataset.n); };
  }
  function studySurah(n) {
    const s = SURAHS[n - 1], unknown = Array.from({ length: s.count }, (_, i) => i + 1).filter((a) => !PR.isKnown(n, a));
    const known = s.count - unknown.length;
    if (!unknown.length) {
      const v = h(`<div class="card setup learn-done"><p class="eyebrow">${ic('layers')} ${esc(sn(n))}</p><h1>${T('learn.allknown')}</h1>
        <div class="row center"><button class="btn primary big" id="restart">${ic('again')} ${T('learn.restart')}</button><a class="btn big ghost" href="#/learn">${ic('back')} ${T('learn.surahs')}</a></div></div>`);
      setView(v, 'learn'); $('#restart', v).onclick = () => { for (let a = 1; a <= s.count; a++) PR.learnMark(n, a, false); studySurah(n); }; return;
    }
    const queue = unknown.slice(0, LEARN_ROUND), size = queue.length, stat = { known: 0, again: new Set() };
    const v = h(`<div class="learn-study"><div class="learn-top"><a class="btn ghost small" href="#/learn">${ic('back')} ${T('learn.surahs')}</a><span class="pill">${ic('layers')}<span>${esc(sn(n))}</span></span><span class="qcount" data-count></span></div>
      <div class="progress" aria-hidden="true"><i data-prog></i></div><div data-card></div></div>`);
    setView(v, 'learn'); bindSay(v);
    let done = 0;
    function card() {
      if (!queue.length) { finish(); return; }
      const a = queue[0], verse = E.verse(n, a);
      $('[data-count]', v).textContent = T('learn.card', { i: Math.min(done + 1, size), n: size }); $('[data-prog]', v).style.width = `${(done / size) * 100}%`;
      const c = h(`<div class="flash anim-pop"><div class="flash-ref">${ref(n, a)}${known + stat.known ? '' : ''}</div>
        <div class="arabic ${arSz(verse.w)}" lang="ar" dir="rtl">${arText(verse.ar)}</div>${trLine(n, a, 'q-tr')}
        <div class="flash-mean${mcls()}" lang="${I18N.lang}" hidden>${mean(verse)}</div>
        <div class="row center flash-tools">${audioBtn(n, a)}<button class="btn small" data-show>${ic('eye')} ${T('learn.show')}</button></div>
        <div class="flash-actions"><button class="btn big again" data-no>${ic('again')} ${T('learn.again')}</button><button class="btn primary big" data-yes>${ic('check')} ${T('learn.know')}</button></div></div>`);
      $('[data-card]', v).replaceChildren(c); trFillSoon(c);
      $('[data-show]', c).onclick = () => { $('.flash-mean', c).hidden = false; $('[data-show]', c).hidden = true; };
      if (settings.autoplay) AUDIO.play(n, a, settings.reciter);
      $('[data-yes]', c).onclick = () => { SFX.correct(); notify(PR.learnMark(n, a, true)); stat.known++; queue.shift(); done++; stat.again.delete(a); card(); };
      $('[data-no]', c).onclick = () => { SFX.click(); stat.again.add(a); queue.push(queue.shift()); card(); };
    }
    function finish() {
      const left = s.count - knownIn(n);
      $('[data-prog]', v).style.width = '100%'; AUDIO.stop(); confetti(40); SFX.fanfare();
      $('[data-card]', v).replaceChildren(h(`<div class="card setup learn-done anim-pop"><p class="eyebrow">${ic('award')} ${T('learn.done')}</p><h1>${T('learn.progress', { k: s.count - left, n: s.count })}</h1>
        <p class="lead">${T('learn.done.s', { k: stat.known, r: size - stat.known })}</p>
        <div class="row center">${left ? `<button class="btn primary big" id="more">${ICON.play} ${T('learn.more')}</button>` : ''}<a class="btn big ghost" href="#/learn">${ic('back')} ${T('learn.surahs')}</a></div></div>`));
      const mb = $('#more', v); if (mb) mb.onclick = () => studySurah(n);
    }
    card();
  }

  /* =============================================================== JUZ MODE */
  function viewJuz() {
    const list = Array.from({ length: 30 }, (_, i) => i + 1);
    const v = h(`<div class="setup card"><p class="eyebrow">${ic('juz')} ${T('m.juz.title')}</p><h1>${T('m.juz.title')}</h1><p class="lead">${T('juz.lead')}</p>
      <h3>${ic('juz')} ${T('juz.pick')}</h3>${chips('juz', list, 1, (j) => N(j))}
      <p class="juz-info" id="jinfo" aria-live="polite"></p>
      <div class="setup-grid"><div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('s2', true, 'mixed')}</div><div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15, 20], 10)}</div><div>${reciterSelect()}</div></div>
      <p class="note">${ic('info')} <span>${T('juz.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('n.start')}</button>${back()}</div></div>`);
    setView(v, 'juz'); bindChips(v); bindReciter(v);
    const info = () => { const j = +readChips(v, 'juz'), r = S3.juzRange(j); $('#jinfo', v).innerHTML = `<b>${T('juz.n', { n: j })}</b> · ${T('juz.range', { a: ref(...r.from), b: ref(...r.to) })} · ${T('juz.verses', { n: r.count })}`; };
    $('.chip-group[data-name="juz"]', v).addEventListener('click', info); info();
    $('#go', v).onclick = () => {
      const j = +readChips(v, 'juz'), diff = readChips(v, 'diff'), count = +readChips(v, 'count'), qs = S3.juzQuiz(j, diff, count);
      if (!qs.length) { toast(T('s.err')); return; }
      startSession({ mode: 'juz', icon: 'juz', labelFn: () => `${T('juz.n', { n: j })} · ${T('diff.' + diff)}`, bestKey: 'juz', juz: j, diff, count, rounds: [{ questions: qs, mult: 1, lifelines: 2 }] });
    };
  }
  MODES.juz = { finish(sess) { const nb = setBest('juz', sess.score); resultsView({ title: () => `${T('juz.n', { n: sess.juz })} · ${T('diff.' + sess.diff)}`, sess, accKey: 'juz', extra: { newBest: nb, html: () => `<p class="center"><a class="btn small" href="#/juz">${ic('juz')} ${T('juz.pick')}</a></p>` }, again: () => startSession(Object.assign({}, sess, { ri: 0, qi: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: 0, log: [], roundScores: [], reward: null, rounds: [{ questions: S3.juzQuiz(sess.juz, sess.diff, sess.count), mult: 1, lifelines: 2 }] })) }); } };

  /* =============================================================== MEMORISATION TEST */
  const dayText = (due) => { const d = Math.round((new Date(due + 'T00:00') - new Date(PR.today() + 'T00:00')) / 864e5); return d <= 0 ? T('memo.today') : d === 1 ? T('memo.tomorrow') : T('memo.days', { n: d }); };
  function viewMemo() {
    const due = PR.memDue(), scopes = ['amma'].concat(Array.from({ length: 114 }, (_, i) => i + 1));
    const v = h(`<div class="setup card"><p class="eyebrow">${ic('brain')} ${T('memo.eyebrow')}</p><h1>${T('m.memo.title')}</h1><p class="lead">${T('memo.lead')}</p>
      <div class="setup-grid"><div><label class="field"><span>${ic('book')} ${T('memo.scope')}</span><select id="scope">${scopes.map((s) => `<option value="${s}" ${s === 'amma' ? 'selected' : ''}>${s === 'amma' ? esc(T('memo.amma')) : `${N(s)}. ${esc(sn(s))}`}</option>`).join('')}</select></label></div>
        <div><h3>${ic('flame')} ${T('memo.level')}</h3>${chipsLevel()}</div><div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15], 5)}</div><div>${reciterSelect()}</div></div>
      <p class="note">${ic('info')} <span>${T('memo.sr')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('n.start')}</button>
        ${due.length ? `<button class="btn big" id="rev">${ic('again')} ${T('memo.review', { n: due.length })}</button>` : `<span class="muted small">${T('memo.noreview')}</span>`}${back()}</div></div>`);
    setView(v, 'memo'); bindChips(v); bindReciter(v);
    const begin = (items) => { if (!items.length) { toast(T('memo.none')); return; } memoRun(items, readChips(v, 'level')); };
    $('#go', v).onclick = () => { const lv = readChips(v, 'level'); begin(S3.memSet($('#scope', v).value, lv, +readChips(v, 'count'), [])); };
    const rv = $('#rev', v); if (rv) rv.onclick = () => begin(S3.memSet(null, readChips(v, 'level'), +readChips(v, 'count'), due));
  }
  const chipsLevel = () => chips('level', ['easy', 'medium', 'hard'], 'easy', (l) => `${ic({ easy: 'sprout', medium: 'mountain', hard: 'flame' }[l])} ${T('memo.l.' + l)}`);
  function memoRun(items, level) {
    const g = gameShell('brain', T('m.memo.title')); let i = 0, right = 0, xp = 0;
    function show() {
      if (i >= items.length) { memoResult(items.length, right, xp, level); return; }
      const it = items[i], st = { slots: it.hidden.map(() => null), checked: false }, hset = new Map(it.hidden.map((w, k) => [w, k]));
      g.count(T('memo.qn', { i: i + 1, n: items.length }), (i / items.length) * 100);
      const words = it.words.map((w, k) => (hset.has(k) ? `<button type="button" class="gap" data-slot="${hset.get(k)}" aria-label="${esc(T('memo.q'))}"><span lang="ar"></span></button>` : `<span class="mw" lang="ar">${arText(w)}</span>`)).join(' ');
      const node = h(`<div class="qwrap anim-slide s3memo"><div class="qcard"><div class="prompt">${ic('brain')} <span>${T('memo.q')}</span></div>
        <div class="memo-verse arabic ${arSz(it.words.length)}" lang="ar" dir="rtl">${words}</div>
        <div class="memo-after" hidden></div><p class="ord-tip" data-tip>${ic('info')} ${T('memo.tip')}</p></div>
        <div class="memo-chips" data-chips>${it.chips.map((c, k) => `<button type="button" class="wchip" data-c="${k}" lang="ar">${arText(c.w)}</button>`).join('')}</div>
        <div class="ord-actions"><button type="button" class="btn ghost" data-reset>${ic('again')} ${T('memo.reset')}</button><button type="button" class="btn primary" data-check disabled>${ic('check')} ${T('memo.check')}</button></div></div>`);
      g.stage.replaceChildren(node);
      const gaps = $$('.gap', node), cs = $$('.wchip', node), chk = $('[data-check]', node);
      const paint = () => {
        gaps.forEach((gp, k) => { const c = st.slots[k]; $('span', gp).innerHTML = c != null ? arText(it.chips[c].w) : '&nbsp;'; gp.classList.toggle('filled', c != null); });
        cs.forEach((b, k) => { b.disabled = st.checked || st.slots.includes(k); b.classList.toggle('used', st.slots.includes(k)); });
        const left = st.slots.filter((x) => x == null).length; chk.disabled = st.checked || left > 0; chk.innerHTML = `${ic('check')} ${left ? T('memo.left', { n: left }) : T('memo.check')}`;
      };
      cs.forEach((b, k) => { b.onclick = () => { if (st.checked) return; const f = st.slots.indexOf(null); if (f < 0) return; st.slots[f] = k; SFX.click(); paint(); }; });
      gaps.forEach((gp, k) => { gp.onclick = () => { if (st.checked || st.slots[k] == null) return; st.slots[k] = null; SFX.click(); paint(); }; });
      $('[data-reset]', node).onclick = () => { if (st.checked) return; st.slots = st.slots.map(() => null); paint(); };
      chk.onclick = () => {
        if (st.checked || chk.disabled) return; st.checked = true;
        const res = S3.memCheck(it, st.slots.map((c) => it.chips[c].w)), ok = res.every(Boolean);
        gaps.forEach((gp, k) => { gp.disabled = true; gp.classList.add(res[k] ? 'ok' : 'bad'); $('span', gp).innerHTML = arText(it.words[it.hidden[k]]); });
        const r = PR.memGrade(it.s, it.a, ok); notify(r); xp += r.xp || 0; if (ok) { right++; SFX.correct(); } else SFX.wrong();
        const m = PR.st.mem[`${it.s}:${it.a}`], after = $('.memo-after', node);
        after.hidden = false; after.className = `memo-after feedback ${ok ? 'ok' : 'bad'} anim-pop`;
        after.innerHTML = `<div class="fb-head"><span class="fb-ico">${ok ? ICON.check : ICON.cross}</span><div><b>${ok ? T('memo.ok') : T('memo.bad')}</b>${ok && r.xp ? `<span class="pts">${T('memo.xp', { n: r.xp })}</span>` : ''}</div></div>
          ${trLine(it.s, it.a)}<p class="fb-ans${mcls()}">${mean(it.verse)}</p><p class="muted small">${esc(ref(it.s, it.a))} · ${ok ? T('memo.box', { d: dayText(m.due) }) : T('memo.back')}</p>
          <div class="row">${audioBtn(it.s, it.a)}<button class="btn primary big" data-next>${i + 1 >= items.length ? T('memo.finish') : T('memo.next')} ${ICON.arrow}</button></div>`;
        $('[data-tip]', node).hidden = true; $('.ord-actions', node).hidden = true; $('[data-chips]', node).classList.add('dim'); trFillSoon(node);
        after.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        $('[data-next]', node).onclick = () => { AUDIO.stop(); i++; show(); };
        if (ok && !UI.reduced()) UI.burstAt($('[data-next]', node));
      };
      bindSay(node); paint();
    }
    show();
  }
  function memoResult(n, right, xp, level) {
    location.hash = '#/results'; const pct = n ? Math.round((right / n) * 100) : 0;
    const v = h(`<div class="results card anim-pop"><p class="eyebrow">${ic('brain')} ${T('memo.done')}</p><h1>${T('memo.res', { k: right, n })}</h1>
      <div class="bigscore"><span>${N(pct)}%</span><small>${T('res.acc')}</small></div>${xp ? `<p class="lead">${ic('sparkles')} ${T('memo.xp', { n: xp })}</p>` : ''}
      <div class="row center"><button class="btn primary big" data-again>${ic('again')} ${T('memo.again')}</button><a class="btn big" href="#/">${ICON.home} ${T('nav.home')}</a></div></div>`);
    setView(v, 'results'); $('[data-again]', v).onclick = viewMemo; if (pct >= 60) { SFX.fanfare(); confetti(60); }
  }

  /* =============================================================== DUEL MODE */
  function viewDuel(prev) {
    const nm = prev && prev.names || ['', ''];
    const v = h(`<div class="setup card"><p class="eyebrow">${ic('duel')} ${T('duel.eyebrow')}</p><h1>${T('m.duel.title')}</h1><p class="lead">${T('duel.lead')}</p>
      <div class="setup-grid"><div class="duel-names"><label class="field"><span>${ic('user')} ${T('duel.name', { n: 1 })}</span><input id="p1" maxlength="16" value="${esc(nm[0])}" placeholder="${esc(T('duel.p', { n: 1 }))}" autocomplete="off"></label>
        <label class="field"><span>${ic('user')} ${T('duel.name', { n: 2 })}</span><input id="p2" maxlength="16" value="${esc(nm[1])}" placeholder="${esc(T('duel.p', { n: 2 }))}" autocomplete="off"></label></div>
        <div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('s2', true, prev ? prev.diff : 'mixed')}</div><div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15], prev ? prev.count : 5)}</div><div>${reciterSelect()}</div></div>
      <p class="note">${ic('info')} <span>${T('duel.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('n.start')}</button>${back()}</div></div>`);
    setView(v, 'duel'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => {
      const names = [$('#p1', v).value.trim() || T('duel.p', { n: 1 }), $('#p2', v).value.trim() || T('duel.p', { n: 2 })], diff = readChips(v, 'diff'), count = +readChips(v, 'count');
      const qs = S3.duelQuiz(diff, count); if (!qs.length) { toast(T('s.err')); return; }
      duelRun({ names, diff, count, qs });
    };
  }
  function duelRun(cfg) {
    const { names, qs } = cfg, score = [0, 0], g = gameShell('duel', T('m.duel.title')); let i = 0;
    const scoreBar = () => `<div class="duel-score"><span class="ds p0"><b>${esc(names[0])}</b><i>${N(score[0])}</i></span><span class="ds p1"><b>${esc(names[1])}</b><i>${N(score[1])}</i></span></div>`;
    const qCard = (q) => { const v = q.verse; return `<div class="qcard"><div class="prompt">${ic('help')} <span>${T(q.pk)}</span></div><div class="vbox"><div class="arabic ${arSz(v.w)}" lang="ar" dir="rtl">${arText(v.ar)}</div>${trLine(v.s, v.a, 'q-tr')}<div class="bangla${mcls()}" lang="${I18N.lang}">${mean(v)}</div></div><div class="cfoot">${audioBtn(v.s, v.a)}</div></div>`; };
    const optBtns = (q) => `<div class="options grid2" data-options>${q.options.map((o, k) => `<div class="optw" style="--i:${k}"><button type="button" class="opt" data-i="${k}"><span class="k">${N(k + 1)}</span><span class="o-main"><span class="o-en">${esc(sn(o.id))}</span><span class="o-ar" lang="ar">${esc(o.arabic)}</span></span></button></div>`).join('')}</div>`;
    function pass(who, then, textKey) {
      g.stage.replaceChildren(h(`<div class="card setup duel-pass anim-pop">${scoreBar()}<div class="big-ico">${ic('duel')}</div><h2>${T(textKey || 'duel.turn', { name: esc(names[who]) })}</h2><p class="lead">${T('duel.pass', { name: esc(names[who]) })}</p><button class="btn primary big" data-go>${T('duel.ready')} ${ICON.arrow}</button></div>`));
      $('[data-go]', g.stage).onclick = () => { SFX.click(); then(); };
    }
    function ask(who, q, then) {
      g.count(T('duel.q', { i: i + 1, n: qs.length }), (i / qs.length) * 100);
      const node = h(`<div class="qwrap anim-slide s3duel p${who}"><div class="duel-turn">${ic('user')} ${esc(names[who])}</div>${qCard(q)}${optBtns(q)}</div>`);
      g.stage.replaceChildren(node); bindSay(node); trFillSoon(node);
      if (settings.autoplay) AUDIO.play(q.verse.s, q.verse.a, settings.reciter);
      $('[data-options]', node).addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (!b) return; $$('.opt', node).forEach((x) => { x.disabled = true; }); b.classList.add('locked'); SFX.click(); AUDIO.stop(); setTimeout(() => then(+b.dataset.i), 450); });
    }
    function reveal(q, ans, first) {
      const ok = ans.map((a) => a === q.answer); ok.forEach((o, w) => { if (o) score[w]++; });
      const right = q.options[q.answer], last = i + 1 >= qs.length;
      if (ok.some(Boolean)) SFX.correct(); else SFX.wrong();
      g.stage.replaceChildren(h(`<div class="qwrap anim-pop s3duel">${scoreBar()}${qCard(q).replace('<div class="cfoot">', '<div class="cfoot" hidden>')}
        <div class="duel-result">${[0, 1].map((w) => `<div class="dr ${ok[w] ? 'ok' : 'bad'}"><span class="fb-ico">${ok[w] ? ICON.check : ICON.cross}</span><b>${esc(names[w])}</b><span>${ans[w] >= 0 ? esc(sn(q.options[ans[w]].id)) : '—'}</span><em>${ok[w] ? T('duel.correct') : T('duel.wrong')}</em></div>`).join('')}</div>
        <div class="feedback ok"><p class="fb-ans">${T('duel.is', { name: `<b>${esc(sn(right.id))}</b> <span lang="ar" class="ar-inline">${esc(right.arabic)}</span> (${N(q.verse.s + ':' + q.verse.a)})` })}</p>
        <div class="row">${audioBtn(q.verse.s, q.verse.a)}<button class="btn primary big" data-next>${last ? T('duel.see') : T('duel.nextq')} ${ICON.arrow}</button></div></div></div>`));
      bindSay(g.stage); $('[data-next]', g.stage).onclick = () => { AUDIO.stop(); i++; if (i >= qs.length) winner(); else turn(); };
    }
    function turn() {
      const q = qs[i], first = i % 2, second = 1 - first, ans = [-1, -1];
      pass(first, () => ask(first, q, (a1) => { ans[first] = a1; pass(second, () => ask(second, q, (a2) => { ans[second] = a2; reveal(q, ans, first); }), 'duel.turn'); }));
    }
    function winner() {
      location.hash = '#/results'; const res = PR.duelDone(); notify(res);
      const w = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1;
      const v = h(`<div class="results card anim-pop duel-final"><p class="eyebrow">${ic('trophy')} ${T('m.duel.title')}</p><div class="big-ico">${ic(w < 0 ? 'duel' : 'crown')}</div>
        <h1>${w < 0 ? T('duel.draw') : T('duel.win', { name: esc(names[w]) })}</h1><p class="lead">${T('duel.final')}</p>
        <div class="duel-score big">${[0, 1].map((p) => `<span class="ds p${p} ${w === p ? 'win' : ''}"><b>${esc(names[p])}</b><i>${N(score[p])}</i></span>`).join('')}</div>
        <div class="row center"><button class="btn primary big" data-again>${ic('again')} ${T('duel.rematch')}</button><a class="btn big" href="#/">${ICON.home} ${T('duel.home')}</a></div></div>`);
      setView(v, 'results'); SFX.fanfare(); confetti(w < 0 ? 40 : 100);
      $('[data-again]', v).onclick = () => viewDuel({ names, diff: cfg.diff, count: cfg.count });
    }
    turn();
  }

  /* =============================================================== KIDS MODE */
  function viewKids() {
    const v = h(`<div class="setup card kids-setup"><p class="eyebrow">${ic('smile')} ${T('kids.eyebrow')}</p><h1>${T('m.kids.title')}</h1><p class="lead">${T('kids.lead')}</p>
      <div class="kids-faces" aria-hidden="true">${['star', 'smile', 'sprout', 'sparkles', 'star'].map((k, n) => `<span style="--i:${n}">${ic(k)}</span>`).join('')}</div>
      <div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 8, 10], 5)}</div>
      <p class="note">${ic('info')} <span>${T('kids.note', { a: N(S3.KIDS_SURAHS[0]), b: N(S3.KIDS_SURAHS[S3.KIDS_SURAHS.length - 1]) })}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('kids.start')}</button>${back()}</div></div>`);
    setView(v, 'kids'); document.body.classList.add('kids'); bindChips(v);
    $('#go', v).onclick = () => {
      const qs = S3.kidsQuiz(+readChips(v, 'count')); if (!qs.length) { toast(T('s.err')); return; }
      startSession({ mode: 'kids', icon: 'smile', labelKey: 'm.kids.title', bestKey: 'kids', kids: true, noTimer: true, rounds: [{ questions: qs, mult: 1, lifelines: 0 }] });
    };
  }
  MODES.kids = { finish(sess) { const nb = setBest('kids', sess.score); resultsView({ title: () => T('m.kids.title'), sess, accKey: 'kids', extra: { newBest: nb, html: () => `<p class="kids-res lead center">${ICON.star} ${T('kids.res', { n: sess.reward ? sess.reward.stars : 0 })}</p>` }, again: viewKids }); document.body.classList.add('kids'); } };

  /* ---------- routes ---------- */
  Object.assign(UI.routes, { '#/learn': viewLearn, '#/juz': viewJuz, '#/memo': viewMemo, '#/duel': () => viewDuel(), '#/kids': viewKids });
  G.APP.route();
})((window.GTV = window.GTV || {}));
