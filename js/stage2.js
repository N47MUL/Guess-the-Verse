/* Guess the Verse - Stage 2 UI: setup pages, routes and special question kinds (Order the Verses, Makki/Madani, Surah Facts, Listen & Guess).
 * Plugs into app.js through GTV.UI (routes, MODES, KINDS). Uses the generators in GTV.ENGINE.S2. */
(function (G) {
  'use strict';
  const { ENGINE: E, PROG: PR, I18N, UI } = G;
  const { T, N, $, $$, h, esc, ic, ICON, setView, toast, startSession, chipGroup, bindChips, readChips, diffChips, countChips, reciterSelect, bindReciter, resultsView, setBest, mean, mcls, arText, MODES, KINDS } = UI;
  const S2 = E.S2, sn = (n) => I18N.sName(n);

  /* ---------- Order the Verses: tap verses in order, then check ---------- */
  KINDS.order = {
    options(q) {
      const cards = q.items.map((it, i) => `<div class="optw ord-item" data-k="${i}" style="--i:${i}"><button type="button" class="ord-card" data-k="${i}"><span class="ord-n" aria-hidden="true"></span><span class="ord-body"><span class="o-arv" lang="ar" dir="rtl">${arText(it.ar)}</span>${UI.trLine(it.s, it.a)}${q.diff === 'easy' ? `<span class="ord-mean${mcls()}">${mean(it)}</span>` : ''}</span></button><button type="button" class="opt-play" data-ps="${it.s}" data-pa="${it.a}" aria-label="${esc(T('opt.play'))}">${ICON.play}</button></div>`).join('');
      return `<div class="ord" data-options><p class="ord-tip">${ic('info')} ${T('ord.tip')}</p><div class="ord-list">${cards}</div>
        <div class="ord-actions"><button type="button" class="btn ghost" data-ord-reset>${ic('again')} ${T('ord.reset')}</button><button type="button" class="btn primary" data-ord-check disabled>${ic('check')} ${T('ord.check')}</button></div></div>`;
    },
    mount(node, q, ctx) {
      const st = (node._ord = { sel: [] }), cards = $$('.ord-card', node), chk = $('[data-ord-check]', node);
      const paint = () => {
        cards.forEach((c, k) => { const i = st.sel.indexOf(k); c.classList.toggle('sel', i >= 0); $('.ord-n', c).textContent = i >= 0 ? N(i + 1) : ''; });
        chk.disabled = st.sel.length < q.items.length;
        const left = q.items.length - st.sel.length; chk.innerHTML = `${ic('check')} ${left ? T('ord.left', { n: left }) : T('ord.check')}`;
      };
      st.paint = paint;
      $('.ord-list', node).addEventListener('click', (e) => {
        const c = e.target.closest('.ord-card'); if (!c || ctx.current.answered) return;
        const k = +c.dataset.k, i = st.sel.indexOf(k); if (i >= 0) st.sel.splice(i, 1); else st.sel.push(k);
        G.SFX.click(); paint();
      });
      $('[data-ord-reset]', node).onclick = () => { if (ctx.current.answered) return; st.sel = []; paint(); };
      chk.onclick = () => { if (ctx.current.answered || chk.disabled) return; ctx.answer(st.sel.every((k, i) => q.items[k].pos === i) ? q.answer : -3); };
      paint();
    },
    /* lifelines: keep the correct start of the player's order, then place the next n verses */
    help(node, q, n) {
      const st = node._ord; if (!st) return;
      let keep = 0; while (keep < st.sel.length && q.items[st.sel[keep]].pos === keep) keep++;
      st.sel = st.sel.slice(0, keep);
      for (let i = 0; i < n && st.sel.length < q.items.length; i++) st.sel.push(q.items.findIndex((x) => x.pos === st.sel.length));
      st.paint(); st.sel.forEach((k) => $$('.ord-card', node)[k].classList.add('hinted'));
    },
    reveal(node, q) {
      const st = node._ord || { sel: [] }, list = $('.ord-list', node);
      const rows = $$('.ord-item', node).map((el) => ({ el, k: +el.dataset.k })).sort((a, b) => q.items[a.k].pos - q.items[b.k].pos);
      rows.forEach(({ el, k }) => {
        const pos = q.items[k].pos, mine = st.sel.indexOf(k), c = $('.ord-card', el);
        c.disabled = true; c.classList.remove('sel'); c.classList.add(mine === pos ? 'ord-ok' : 'ord-bad'); $('.ord-n', c).textContent = N(pos + 1);
        if (!$('.ord-mean', c)) $('.ord-body', c).insertAdjacentHTML('beforeend', `<span class="ord-mean${mcls()}">${mean(q.items[k])}</span>`);
        $('.ord-body', c).insertAdjacentHTML('beforeend', `<span class="ord-ref">${esc(sn(q.items[k].s))} ${N(q.items[k].s + ':' + q.items[k].a)}</span>`);
        list.append(el);
      });
      $('.ord-actions', node).hidden = true; $('.ord-tip', node).hidden = true;
    },
    explain: (q) => T('fb.order', { name: esc(sn(q.verse.s)), a: N(q.verse.a), b: N(q.verse.a + 3) }),
  };
  /* ---------- Makki / Madani and Surah Facts: the card shows only the Surah name ---------- */
  KINDS.makki = { reveal() {}, explain: (q) => T('fb.makki.' + G.SURAHS[q.src.s - 1].type, { name: esc(sn(q.src.s)) }) };
  KINDS.fact = {
    reveal() {},
    explain(q) {
      const s = q.src.s, o = q.options[q.answer];
      if (q.fact === 'count') return T('fb.fcount', { name: esc(sn(s)), c: N(q.fb.c) });
      if (q.fact === 'juz') return T('fb.fjuz', { name: esc(sn(s)), j: N(q.fb.j) });
      return T('fb.fmean', { name: esc(sn(s)), m: esc(o.tx[I18N.lang] || o.tx.en) });
    },
  };
  KINDS.listen = { mount(node) { $('.vbox', node).insertAdjacentHTML('afterbegin', `<div class="listen-art">${ic('headphones')}<span>${T('listen.tip')}</span></div>`); } };

  /* ---------- setup pages ---------- */
  const back = () => `<a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a>`;
  const MODE_DEFS = {
    order: { icon: 'shuffle', gen: S2.orderQuiz, life: 1, counts: [3, 5, 8], def: 5, audio: true },
    vnum: { icon: 'hash', gen: S2.numberQuiz, life: 1, counts: [5, 10, 15], def: 10, audio: true },
    makki: { icon: 'globe', gen: S2.makkiQuiz, life: 0, counts: [10, 15, 20], def: 10 },
    facts: { icon: 'bulb', gen: S2.factsQuiz, life: 1, counts: [5, 10, 15], def: 10 },
    fillaudio: { icon: 'headphones', gen: S2.fillAudioQuiz, life: 1, counts: [5, 10, 15], def: 10, audio: true },
    listen: { icon: 'speaker', gen: S2.listenQuiz, life: 1, counts: [5, 10, 15], def: 10, audio: true },
  };
  Object.entries(MODE_DEFS).forEach(([id, d]) => {
    const view = () => {
      const v = h(`<div class="setup card"><p class="eyebrow">${ic(d.icon)} ${T('s2.eyebrow')}</p><h1>${T(`m.${id}.title`)}</h1><p class="lead">${T(`s2.${id}.lead`)}</p>
        <div class="setup-grid"><div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('s2', true, 'mixed')}</div>
        <div><h3>${ic('list')} ${T('common.count')}</h3>${countChips(d.counts, d.def)}</div>${d.audio ? `<div>${reciterSelect()}</div>` : ''}</div>
        <p class="note">${ic('info')} <span>${T(`s2.${id}.note`)}</span></p>
        <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('n.start')}</button>${back()}</div></div>`);
      setView(v, id); bindChips(v); if (d.audio) bindReciter(v);
      $('#go', v).onclick = () => {
        const qs = d.gen(readChips(v, 'diff'), +readChips(v, 'count'));
        if (!qs.length) { toast(T('s.err')); return; }
        startSession({ mode: id, icon: d.icon, labelKey: `m.${id}.title`, bestKey: id, rounds: [{ questions: qs, mult: 1, lifelines: d.life }] });
      };
    };
    UI.routes['#/' + id] = view;
    MODES[id] = { finish(sess) { const nb = setBest(id, sess.score); resultsView({ title: () => T(`m.${id}.title`), sess, accKey: id, extra: { newBest: nb }, again: view }); } };
  });
  G.APP.route();
})((window.GTV = window.GTV || {}));
