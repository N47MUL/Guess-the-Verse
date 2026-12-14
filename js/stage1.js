/* Guess the Verse - Stage 1 features: Daily Challenge, Complete the Verse, Mistake Review, Profile & achievements,
 * Points Shop and Share Score. Plugs into app.js through window.GTV.UI (routes, MODES) and uses GTV.PROG for all progress. */
(function (G) {
  'use strict';
  const { ENGINE: E, PROG: PR, I18N, AUDIO, SFX, UI } = G;
  const { T, N, $, $$, h, esc, ic, ICON, setView, modal, toast, startSession, chipGroup, bindChips, readChips, diffChips, countChips, reciterSelect, bindReciter, resultsView, setBest, best, nameOf } = UI;

  /* ---------- avatar, badge, chip ---------- */
  const ART = window.ART;
  const avatarIcon = () => (PR.find('avatar', PR.st.eq.avatar) || PR.SHOP.avatar[0]).icon;
  const photo = () => { const p = UI.store.get('photo', null); return typeof p === 'string' && p.startsWith('data:image/jpeg;base64,') ? p : null; };
  const avatarHtml = (cls = '') => { const p = photo(); return `<span class="avatar-ring frame-${PR.st.eq.frame} ${cls}"><span class="av${p ? ' photo' : ''}">${p ? `<img src="${p}" alt="" width="200" height="200">` : ART.avatar(PR.st.eq.avatar)}</span></span>`; };
  /* own profile photo: validated, centre-cropped to a 200x200 square (shown as a circle) and kept in localStorage only */
  const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], PHOTO_MAX = 8 * 1024 * 1024;
  function savePhoto(file, done) {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) { toast(T('prof.ph.type')); return; }
    if (file.size > PHOTO_MAX) { toast(T('prof.ph.big')); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), m = Math.min(img.naturalWidth, img.naturalHeight);
      x.fillStyle = '#fff'; x.fillRect(0, 0, 200, 200);
      x.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, 200, 200); URL.revokeObjectURL(url);
      const d = c.toDataURL('image/jpeg', 0.82);
      try { localStorage.setItem('gtv.photo', JSON.stringify(d)); } catch (e) { toast(T('prof.ph.fail')); return; }
      done();
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast(T('prof.ph.type')); };
    img.src = url;
  }
  /* badges are free and follow the level tier (see PR.badgeFor and js/titles.js) */
  const badgeName = (level) => GTV.TITLES.tierOf(level).t[I18N.lang === 'bn' ? 1 : 0];
  const badgeHtml = () => { const L = PR.levelInfo().level; return `<span class="badge-pill" style="--tc:${GTV.TITLES.tierOf(L).color}">${ART.badge(PR.badgeFor(L))} ${badgeName(L)}</span>`; };
  const displayName = () => PR.st.name || T('prof.guest');
  function renderChip() {
    const c = $('#me-chip'); if (!c) return; const L = PR.levelInfo();
    c.innerHTML = `${avatarHtml('mini')}<span class="mc-lv">${T('lvl.short')} <b>${N(L.level)}</b> · ${GTV.TITLES.titleOf(L.level, I18N.lang)}</span><span class="mc-coins">${ic('coin')}<b>${N(PR.st.coins)}</b></span>`;
    c.setAttribute('aria-label', `${T('nav.profile')}: ${T('lvl')} ${N(L.level)}, ${N(PR.st.coins)} ${T('coins')}`);
  }
  PR.on(renderChip); I18N.on(renderChip);

  const pageHead = (icon, eyebrow, title, lead) => `<p class="eyebrow">${ic(icon)} ${T(eyebrow)}</p><h1>${T(title)}</h1>${lead ? `<p class="lead">${T(lead)}</p>` : ''}`;
  const back = () => `<a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a>`;
  const statTile = (icon, val, lab, i = 0) => `<div style="--i:${i}"><b>${val}</b><span>${ic(icon)} ${lab}</span></div>`;

  /* ================= DAILY CHALLENGE ================= */
  function untilMidnight() { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const mins = Math.max(1, Math.ceil((m - n) / 60000)); return T('daily.in', { h: N(Math.floor(mins / 60)), m: N(mins % 60) }); }
  function viewDaily() {
    const d = PR.dailyStatus();
    const tiles = `<div class="stat-grid">${statTile('flame', N(d.streak), T('daily.streak'), 0)}${statTile('crown', N(d.best), T('daily.best'), 1)}${statTile('calendar', N(Object.keys(PR.st.daily).length), T('daily.days'), 2)}</div>`;
    let body;
    if (d.done) {
      const r = d.result;
      body = `<div class="daily-result"><div class="stars">${[0, 1, 2].map((i) => `<span class="${i < starsOf(r.correct / r.total) ? 'on' : ''}" style="--d:${i * .25}s">${ICON.star}</span>`).join('')}</div>
        <div class="bigscore"><span>${N(r.correct)}/${N(r.total)}</span><small>${T('daily.correct')}</small></div>
        <p class="rw-row center"><span class="rw xp">${ic('sparkles')}<b>+${N(r.xp)}</b> ${T('rw.xp')}</span><span class="rw coin">${ic('coin')}<b>+${N(r.coins)}</b> ${T('rw.coins')}</span></p>
        <p class="muted center" data-until>${ic('clock')} ${untilMidnight()}</p>
        <div class="row center"><button class="btn primary big" id="share">${ic('share')} ${T('share.btn')}</button><a class="btn big ghost" href="#/">${ICON.home} ${T('res.home')}</a></div></div>`;
    } else {
      body = `<ul class="daily-plan">${[['target', 'daily.q1'], ['puzzle', 'daily.q2'], ['target', 'daily.q3'], ['next', 'daily.q4'], ['puzzle', 'daily.q5']].map(([i, k], n) => `<li><span class="si">${N(n + 1)}</span>${ic(i)}<span>${T(k)}</span></li>`).join('')}</ul>
        <p class="note">${ic('info')} <span>${T('daily.note', { c: N(PR.CFG.dailyPerCorrect), d: N(PR.CFG.dailyDone) })}</span></p>
        ${d.atRisk ? `<p class="note warn">${ICON.flame} <span>${T('daily.risk', { n: N(d.streak) })}</span></p>` : ''}
        <div class="setup-grid one">${reciterSelect()}</div>
        <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('daily.start')}</button>${back()}</div>`;
    }
    const v = h(`<div class="setup card daily-page">${pageHead('calendar', 'daily.tag', 'daily.title', d.done ? 'daily.lead.done' : 'daily.lead')}<p class="muted small">${ic('calendar')} ${esc(dateLabel(d.date))}</p>${tiles}${body}</div>`);
    setView(v, 'daily'); bindReciter(v);
    if (d.done) {
      $('#share', v).onclick = () => G.SHARE.open({ title: T('daily.title'), score: d.result.score, correct: d.result.correct, total: d.result.total, pct: Math.round(d.result.correct / d.result.total * 100), stars: starsOf(d.result.correct / d.result.total), streak: d.streak, daily: true });
      const u = $('[data-until]', v), t = setInterval(() => { if (!u.isConnected) { clearInterval(t); return; } u.innerHTML = `${ic('clock')} ${untilMidnight()}`; }, 30000);
    } else {
      $('#go', v).onclick = () => {
        const date = PR.today(), qs = E.dailyQuiz(date);
        if (qs.length < 5) { toast(T('s.err')); return; }
        startSession({ mode: 'daily', icon: 'calendar', labelKey: 'daily.title', bestKey: 'daily', date, rounds: [{ questions: qs, mult: 1, lifelines: 0 }] });
      };
    }
  }
  const starsOf = (f) => (f >= 0.85 ? 3 : f >= 0.6 ? 2 : f >= 0.3 ? 1 : 0);
  const dateLabel = (ds) => { const [y, m, d] = ds.split('-').map(Number); try { return new Date(y, m - 1, d).toLocaleDateString(I18N.lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ds; } };
  UI.MODES.daily = {
    finish(sess) {
      const nb = setBest('daily', sess.score);
      resultsView({ title: () => T('daily.title'), sess, accKey: 'daily', extra: { newBest: nb, html: () => `<p class="muted center small">${ic('clock')} ${untilMidnight()}</p>` }, again: null });
    },
  };

  /* ================= COMPLETE THE VERSE ================= */
  function viewComplete() {
    const v = h(`<div class="setup card">${pageHead('puzzle', 'c.eyebrow', 'm.complete.title', 'c.lead')}
      <div class="setup-grid">
        <div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('c', true, 'mixed')}</div>
        <div><h3>${ic('puzzle')} ${T('c.kind')}</h3>${chipGroup('kind', [['word', T('c.word'), T('c.word.s'), 'quote'], ['half', T('c.half'), T('c.half.s'), 'next'], ['mixed', T('c.both'), T('c.both.s'), 'shuffle']], 'mixed')}</div>
        <div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15], 10)}</div>
        <div>${reciterSelect()}</div>
      </div>
      <p class="note">${ic('volume')} <span>${T('c.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('n.start')}</button>${back()}</div></div>`);
    setView(v, 'complete'); bindChips(v); bindReciter(v);
    $('#go', v).onclick = () => {
      const diff = readChips(v, 'diff'), kind = readChips(v, 'kind'), count = +readChips(v, 'count');
      const qs = E.completeQuiz(diff, count, kind);
      if (!qs.length) { toast(T('s.err')); return; }
      startSession({ mode: 'complete', icon: 'puzzle', labelKey: 'm.complete.title', bestKey: 'complete', rounds: [{ questions: qs, mult: 1, lifelines: 1 }] });
    };
  }
  UI.MODES.complete = { finish(sess) { const nb = setBest('complete', sess.score); resultsView({ title: () => T('m.complete.title'), sess, accKey: 'complete', extra: { newBest: nb }, again: viewComplete }); } };

  /* ================= MISTAKE REVIEW ================= */
  function viewReview() {
    const ms = PR.mistakes(), n = ms.length;
    const list = ms.slice(-6).reverse().map((m) => `<li>${ic('cross')}<b>${esc(I18N.sName(m.s))}${m.t === 'story' ? '' : ' ' + N(m.s + ':' + m.a)}</b><span class="muted">${T('rtype.' + m.t)}</span></li>`).join('');
    const v = h(`<div class="setup card">${pageHead('again', 'r.eyebrow', 'm.review.title', 'r.lead')}
      ${n ? `<div class="stat-grid one">${statTile('again', N(n), T('r.saved'), 0)}</div>
        <div class="setup-grid"><div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15].filter((c) => c < n).concat([Math.min(n, 15)]).filter((c, i, a) => a.indexOf(c) === i), Math.min(n, 10))}</div><div>${reciterSelect()}</div></div>
        <h3>${ic('eye')} ${T('r.recent')}</h3><ul class="mistake-list">${list}</ul>
        <p class="note">${ic('info')} <span>${T('r.note')}</span></p>
        <div class="row"><button class="btn primary big" id="go">${ICON.play} ${T('r.start')}</button>${back()}</div>`
      : `<div class="empty">${ic('check')}<p>${T('r.empty')}</p><div class="row center"><a class="btn primary big" href="#/general">${ICON.play} ${T('home.start')}</a>${back()}</div></div>`}</div>`);
    setView(v, 'review'); if (n) { bindChips(v); bindReciter(v); }
    const go = $('#go', v); if (go) go.onclick = () => {
      const count = +readChips(v, 'count');
      const qs = E.shuffle(ms).map((m) => E.rebuild(m)).filter(Boolean).slice(0, count);
      if (!qs.length) { toast(T('s.err')); return; }
      startSession({ mode: 'review', icon: 'again', labelKey: 'm.review.title', bestKey: 'review', rounds: [{ questions: qs, mult: 1, lifelines: 1 }] });
    };
  }
  UI.MODES.review = { finish(sess) { const nb = setBest('review', sess.score); resultsView({ title: () => T('m.review.title'), sess, accKey: 'review', extra: { newBest: nb, html: () => `<p class="muted center small">${T('r.left', { n: N(PR.mistakes().length) })}</p>` }, again: PR.mistakes().length ? viewReview : null }); } };

  /* ================= PRACTICE (weak Surahs + mistakes; shared by the Practice page and the Profile) ================= */
  const practiceCard = (weak) => `<div class="card"><h3>${ic('target')} ${T('prof.weak')}</h3>${weak.length ? `<ul class="weak-list">${weak.map((w) => `<li><span class="sn"><i>${N(w.s)}</i></span><div><b>${esc(I18N.sName(w.s))}</b><div class="wbar"><i style="width:${Math.round(w.acc * 100)}%"></i></div></div><span class="wacc">${N(Math.round(w.acc * 100))}%<small>${N(w.right)}/${N(w.total)}</small></span><button class="btn small" data-practice="${w.s}">${ic('book')} ${T('prof.practise')}</button></li>`).join('')}</ul>` : `<p class="muted">${T('prof.weak.none')}</p>`}
        <div class="row">${PR.mistakes().length ? `<a class="btn primary" href="#/review">${ic('again')} ${T('review.go', { n: N(PR.mistakes().length) })}</a>` : ''}</div></div>`;
  const bindPractice = (v) => $$('[data-practice]', v).forEach((b) => { b.onclick = () => UI.openSurahSetup(+b.dataset.practice); });
  function viewPractice() {
    const v = h(`<div class="profile">${pageHead('star', 'nav.practice', 'nav.practice', 'prac.lead')}${practiceCard(PR.weakSurahs(10))}</div>`);
    setView(v, 'practice'); bindPractice(v);
  }

  /* ================= LEVELS LIST ================= */
  function viewLevels() {
    const L = PR.levelInfo(), TT = GTV.TITLES, lang = I18N.lang, last = TT.NAMES.length + 1;
    let xp = 0; const rows = [];
    for (let n = 1; n <= last; n++) {
      const t = TT.tierOf(n), cur = n === L.level, lock = n > L.level;
      rows.push(`<li class="lv-row${cur ? ' cur' : ''}${lock ? ' lock' : ''}" style="--tc:${t.color}"${cur ? ' aria-current="true"' : ''}><span class="lv-n">${n === last ? N(last) + '+' : N(n)}</span><span class="lv-name">${TT.titleOf(n, lang)}</span><span class="lv-tier">${t.t[lang === 'bn' ? 1 : 0]}</span><span class="lv-xp">${N(xp)} XP</span>${cur ? `<b class="lv-you">${T('lv.you')}</b>` : lock ? `<span class="lv-lk">${ic('lock')}</span>` : ''}</li>`);
      xp += PR.need(n);
    }
    const v = h(`<div class="profile"><div class="card"><a class="btn small ghost" href="#/profile">${T('lv.back')}</a><h3>${ic('award')} ${T('lv.title')}</h3><p class="muted small">${T('lv.sub')}</p><ol class="lv-list">${rows.join('')}</ol></div></div>`);
    setView(v, 'profile');
    const c = $('.lv-row.cur', v); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
  }

  /* ================= PROFILE ================= */
  function viewProfile() {
    const S = PR.st.stats, L = PR.levelInfo(), ach = PR.ACH, got = ach.filter((a) => PR.st.ach[a.id]).length;
    const ds = PR.dailyStatus();
    const v = h(`<div class="profile">
      <div class="card prof-head">
        <div class="ph-avatar">${avatarHtml('big')}
          <div class="ph-photo"><label class="btn small ghost" for="ph-file">${ic('user')} ${T('prof.ph.up')}</label><label class="btn small ghost ph-cam" for="ph-cam">${ic('sparkles')} ${T('prof.ph.cam')}</label>${photo() ? `<button type="button" class="btn small ghost" id="ph-rm">${ic('cross')} ${T('prof.ph.rm')}</button>` : ''}
            <input type="file" id="ph-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><input type="file" id="ph-cam" accept="image/*" capture="user" hidden></div></div>
        <div class="ph-main"><p class="eyebrow">${ic('user')} ${T('nav.profile')}</p>
          <label class="name-field"><span class="sr">${T('prof.name')}</span><input id="pname" maxlength="24" value="${esc(PR.st.name)}" placeholder="${esc(T('prof.guest'))}" autocomplete="off"></label>
          ${badgeHtml()}
          <div class="lvl"><div class="lvl-top"><b>${T('lvl')} ${N(L.level)}</b>${GTV.TITLES.chip(L.level)}<span>${N(L.into)} / ${N(L.need)} XP</span></div><div class="lvl-bar"><i style="width:${L.pct}%"></i></div><a class="lvl-link" href="#/levels">${T('lv.all')}</a></div>
        </div>
        <div class="ph-side"><span class="pill coin">${ic('coin')} <b>${N(PR.st.coins)}</b></span><a class="btn small primary" href="#/shop">${ic('bag')} ${T('nav.shop')}</a></div>
      </div>
      ${UI.accountCard ? UI.accountCard() : ''}
      <div class="card"><h3>${ic('chart')} ${T('prof.stats')}</h3><div class="stat-grid six">
        ${statTile('list', N(S.answered), T('prof.answered'), 0)}${statTile('target', N(Math.round(PR.accuracy() * 100)) + '%', T('res.acc'), 1)}${statTile('flame', N(ds.streak), T('daily.streak'), 2)}
        ${statTile('crown', N(Math.max(ds.best, 0)), T('daily.best'), 3)}${statTile('bolt', N(S.bestStreak), T('res.streak'), 4)}${statTile('sparkles', N(PR.st.xp), 'XP', 5)}</div></div>
      <div class="card"><h3>${ic('award')} ${T('prof.ach')} <small class="muted">${N(got)}/${N(ach.length)}</small></h3>
        <div class="ach-grid">${ach.map((a) => { const on = PR.st.ach[a.id]; return `<div class="ach ${on ? 'on' : 'off'}" style="--acc:${UI.achColor(a.id)}"><span class="fi">${ic(on ? a.icon : 'lock')}</span><div><b>${T('ach.' + a.id)}</b><span class="t">${T('ach.' + a.id + '.d')}</span>${on ? '' : `<em>+${N(a.coins)} ${ic('coin')}</em>`}</div></div>`; }).join('')}</div></div>
      <div class="card s3-prog"><h3>${ic('layers')} ${T('prof.s3')}</h3><div class="stat-grid six">
        ${statTile('layers', N(Object.keys(PR.st.learn).length), T('prof.learned'), 0)}${statTile('brain', N(PR.memHeld()), T('prof.held'), 1)}${statTile('again', N(PR.memDue().length), T('prof.due'), 2)}${statTile('star', N(PR.st.stars), T('prof.stars'), 3)}${statTile('duel', N(S.duels), T('prof.duels'), 4)}</div>
        <div class="row"><a class="btn small primary" href="#/learn">${ic('layers')} ${T('prof.s3.go')}</a>${PR.memDue().length ? `<a class="btn small" href="#/memo">${ic('brain')} ${T('memo.review', { n: N(PR.memDue().length) })}</a>` : ''}</div></div>
      <div class="card danger-zone"><h3>${ic('shield')} ${T('prof.data')}</h3><p class="muted small">${T('prof.data.s')}</p><button class="btn small danger" id="reset">${ic('cross')} ${T('prof.reset')}</button></div>
    </div>`);
    setView(v, 'profile'); if (UI.bindAccount) UI.bindAccount(v, viewProfile);
    const phDone = () => { renderChip(); viewProfile(); toast(T('prof.ph.ok')); };
    $('#ph-file', v).onchange = (e) => savePhoto(e.target.files[0], phDone);
    $('#ph-cam', v).onchange = (e) => savePhoto(e.target.files[0], phDone);
    const rm = $('#ph-rm', v); if (rm) rm.onclick = () => { try { localStorage.removeItem('gtv.photo'); } catch (e) { /* ignore */ } renderChip(); viewProfile(); };
    const nm = $('#pname', v); nm.onchange = () => { PR.setName(nm.value); toast(T('prof.saved')); };
    $('#reset', v).onclick = () => {
      const m = modal(`<h2>${ic('shield')} ${T('prof.reset.t')}</h2><p class="muted">${T('prof.reset.s')}</p><div class="row end"><button class="btn ghost" data-close>${T('common.cancel')}</button><button class="btn danger" id="yes">${T('prof.reset')}</button></div>`);
      $('#yes', m.el).onclick = () => { if (G.ACCOUNT) G.ACCOUNT.markReset(); PR.reset(); m.close(); viewProfile(); };
    };
  }

  /* ================= POINTS SHOP ================= */
  function itemCard(type, it) {
    const owned = type !== 'life' && PR.owns(type, it.id), eq = type !== 'life' && PR.st.eq[type] === it.id, can = PR.st.coins >= it.price;
    const have = type === 'life' ? PR.st.inv[it.id] : 0, full = type === 'life' && have >= PR.CFG.invMax;
    let art = '';
    if (type === 'life') art = ic(it.icon);
    else if (type === 'avatar') art = `<span class="avatar-ring frame-${PR.st.eq.frame}"><span class="av">${ART.avatar(it.id)}</span></span>`;
    else art = `<span class="avatar-ring frame-${it.id}"><span class="av">${ART.avatar(PR.st.eq.avatar)}</span></span>`;
    const name = T(`${type === 'life' ? 'life' : type}.${it.id}`), desc = type === 'life' ? T(`life.${it.id}.d`) : '';
    let act;
    if (type === 'life') act = `<button class="btn small ${can && !full ? 'primary' : ''}" data-buy="${type}:${it.id}" ${can && !full ? '' : 'disabled'}>${full ? T('shop.full') : `${ic('coin')} ${N(it.price)}`}</button>`;
    else if (eq) act = `<button class="btn small" disabled>${ic('check')} ${T('shop.equipped')}</button>`;
    else if (owned) act = `<button class="btn small primary" data-equip="${type}:${it.id}">${T('shop.equip')}</button>`;
    else act = `<button class="btn small ${can ? 'primary' : ''}" data-buy="${type}:${it.id}" ${can ? '' : 'disabled'}>${ic('coin')} ${N(it.price)}</button>`;
    return `<div class="shop-item ${eq ? 'is-eq' : ''}${owned ? ' is-owned' : ''}"><div class="si-art">${art}</div><div class="si-info"><b>${name}</b>${desc ? `<span class="t">${desc}</span>` : ''}${type === 'life' ? `<small class="own">${T('shop.have', { n: N(have) })}</small>` : ''}</div>${act}</div>`;
  }
  const lifeHelp = () => `<div class="card life-help"><h3>${ic('bulb')} ${T('lh.title')}</h3><ul class="earn-list">
    <li>${ic('gift')} <span>${T('lh.free', { n: N(PR.FREE_LIFE) })}</span></li><li>${ic('half')} <span>${T('lh.use')}</span></li>
    <li>${ic('coin')} <span>${T('lh.buy', { n: N(PR.CFG.invMax) })}</span></li><li>${ic('check')} <span>${T('lh.earn')}</span></li></ul></div>`;
  function viewShop(keepScroll) {
    const y = keepScroll ? window.scrollY : 0;
    const sec = (type, icon) => `<section class="card shop-sec"><h3>${ic(icon)} ${T('shop.' + type)}</h3>${type === 'life' ? `<p class="muted small">${T('shop.life.s', { n: N(PR.CFG.invMax) })}</p>` : ''}<div class="shop-grid">${PR.SHOP[type].map((it) => itemCard(type, it)).join('')}</div></section>`;
    const v = h(`<div class="shop">
      <div class="card shop-head"><div><p class="eyebrow">${ic('bag')} ${T('shop.eyebrow')}</p><h1>${T('m.shop.title')}</h1><p class="lead">${T('shop.lead')}</p></div>
        <div class="wallet"><span class="pill coin big">${ic('coin')} <b>${N(PR.st.coins)}</b></span><small>${T('shop.earned', { n: N(PR.st.earned) })}</small></div></div>
      <div class="card earn"><h3>${ic('gift')} ${T('shop.how')}</h3><ul class="earn-list">
        <li>${ic('check')} <span>${T('shop.how.1', { a: N(PR.CFG.coinPerCorrect), b: N(PR.CFG.coinSession), c: N(PR.CFG.coinStreak) })}</span></li>
        <li>${ic('calendar')} <span>${T('shop.how.2', { a: N(PR.CFG.dailyPerCorrect), b: N(PR.CFG.dailyDone), c: N(PR.CFG.dailyStreakStep) })}</span></li>
        <li>${ic('award')} <span>${T('shop.how.3')}</span></li></ul></div>
      ${lifeHelp()}${sec('life', 'half')}${sec('avatar', 'user')}${sec('frame', 'shield')}
      <div class="row center">${back()}<a class="btn" href="#/profile">${ic('chart')} ${T('nav.profile')}</a></div></div>`);
    setView(v, 'shop'); if (keepScroll) window.scrollTo(0, y);
    v.addEventListener('click', (e) => {
      const b = e.target.closest('[data-buy],[data-equip]'); if (!b || b.disabled) return;
      if (b.dataset.buy) {
        const [type, id] = b.dataset.buy.split(':'), r = PR.buy(type, id);
        if (!r.ok) { toast(T('shop.err.' + r.reason)); return; }
        SFX.correct(); toast(T('shop.bought', { name: T(`${type}.${id}`) }));
        if (type !== 'life') PR.equip(type, id);         // new cosmetics are worn straight away
        if (r.ach.length) { UI.confetti(60); toast(`${T('ach.' + r.ach[0])} · ${T('rw.ach')}`); }
      } else { const [type, id] = b.dataset.equip.split(':'); PR.equip(type, id); SFX.click(); }
      viewShop(true);
    });
  }

  /* ================= SHARE SCORE ================= */
  const siteUrl = () => location.origin + location.pathname;
  function shareText(d) {
    const parts = [T(d.daily ? 'share.text.daily' : 'share.text', { score: N(d.score), c: N(d.correct), t: N(d.total), p: N(d.pct), mode: d.title })];
    if (d.streak > 1) parts.push(T('share.streak', { n: N(d.streak) }));
    parts.push(T('share.cta')); parts.push(siteUrl());
    return parts.join('\n');
  }
  function norm(o) {
    if (!o.sess) { const ds = PR.dailyStatus(); return Object.assign({}, o, { streak: ds.streak, best: ds.best }); }
    const s = o.sess, played = s.log.filter((l) => !l.skipped).length;
    return { title: o.title, score: s.score, correct: s.correct, total: played, pct: o.pct, stars: o.stars, streak: PR.dailyStatus().streak, daily: s.mode === 'daily', best: s.mode === 'daily' ? PR.dailyStatus().best : s.bestStreak };
  }
  async function drawCard(d) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const css = getComputedStyle(document.documentElement), col = (n, f) => css.getPropertyValue(n).trim() || f;
    const g1 = col('--green', '#3dbb76'), gd = col('--green-d', '#23924f'), gdd = col('--green-dd', '#14663a'), ink2 = col('--ink-2', '#4a6d5b');
    const bn = I18N.lang === 'bn', head = bn ? '"Baloo Da 2", Nunito, sans-serif' : 'Nunito, "Baloo Da 2", sans-serif', ui = bn ? '"Hind Siliguri", Nunito, sans-serif' : 'Nunito, "Hind Siliguri", sans-serif';
    const L = PR.levelInfo(), tier = GTV.TITLES.tierOf(L.level), ttl = GTV.TITLES.titleOf(L.level, I18N.lang);
    const sample = [d.title, T('share.card.score'), T('res.correct'), T('res.acc'), T('share.card.best'), T('daily.streak'), T('lvl'), displayName(), ttl, T('share.cta'), T('brand.a'), '০১২৩৪৫৬৭৮৯'].join(' ');
    try { await Promise.all([document.fonts.load(`800 60px ${head}`, sample), document.fonts.load(`700 40px ${ui}`, sample), document.fonts.load(`400 40px ${ui}`, sample)]); } catch (e) { /* use fallback fonts */ }
    const rr = (px, py, w, hh, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + hh, r); x.arcTo(px + w, py + hh, px, py + hh, r); x.arcTo(px, py + hh, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); };
    const text = (t, px, py, font, color, align = 'center') => { x.font = font; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(t, px, py); };
    const fit = (t, maxW, size, weight, family) => { let s = size; x.font = `${weight} ${s}px ${family}`; while (x.measureText(t).width > maxW && s > 22) { s -= 2; x.font = `${weight} ${s}px ${family}`; } return `${weight} ${s}px ${family}`; };
    const grd = x.createLinearGradient(0, 0, W * .4, H); grd.addColorStop(0, col('--bg1', '#f0fbf4')); grd.addColorStop(1, col('--bg3', '#c6eed6')); x.fillStyle = grd; x.fillRect(0, 0, W, H);
    [[110, 150, 70, '#e0574a'], [980, 120, 46, '#6f5fd6'], [70, 700, 40, '#f2800f'], [1010, 640, 58, '#2a8fcb'], [150, 1250, 52, '#d9468f'], [940, 1260, 74, '#2fa36b'], [520, 1300, 30, '#f6b93b']].forEach(([cx, cy, r, k]) => { x.fillStyle = k; x.globalAlpha = .16; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); });
    x.globalAlpha = 1;
    text(T('brand.a') + T('brand.b'), W / 2, 96, fit(T('brand.a') + T('brand.b'), 760, 66, 800, head), gdd);
    x.save(); x.shadowColor = 'rgba(33,60,72,.22)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = '#fff'; rr(70, 160, W - 140, 1010, 56); x.fill(); x.restore();
    const hg = x.createLinearGradient(70, 160, W - 70, 160); hg.addColorStop(0, g1); hg.addColorStop(1, tier.color);
    x.save(); rr(70, 160, W - 140, 1010, 56); x.clip(); x.fillStyle = hg; x.fillRect(70, 160, W - 140, 120); x.restore();
    text(d.title, W / 2, 220, fit(d.title, 800, 52, 800, head), '#fff');
    for (let i = 0; i < 3; i++) { x.save(); x.translate(W / 2 + (i - 1) * 150, 380); x.fillStyle = i < d.stars ? '#f6b93b' : '#e3e8ee'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 30 : 66, a = -Math.PI / 2 + k * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.restore(); }
    text(N(d.score), W / 2, 535, `800 180px ${head}`, gdd); text(T('share.card.score'), W / 2, 628, `700 40px ${ui}`, ink2);
    const tiles = [[N(d.correct) + '/' + N(d.total), T('res.correct'), '#2a8fcb', '#e4f2fb'], [N(d.pct) + '%', T('res.acc'), '#f2800f', '#fdeee3'], [N(d.streak || 0), T('daily.streak'), '#e0574a', '#fdebe9'], [N(d.best || 0), T(d.daily ? 'daily.best' : 'share.card.best'), '#6f5fd6', '#eeecfb']];
    tiles.forEach(([v, l, k, bg], i) => { const px = 110 + i * 215; x.fillStyle = bg; rr(px, 690, 195, 170, 30); x.fill(); x.fillStyle = k; rr(px, 690, 195, 12, 6); x.fill(); text(v, px + 97, 760, fit(v, 175, 56, 800, head), k); text(l, px + 97, 825, fit(l, 175, 26, 700, ui), ink2); });
    text(displayName(), W / 2, 930, fit(displayName(), 800, 50, 800, head), gdd);
    const lt = `${T('lvl')} ${N(L.level)} · ${ttl}`, f = fit(lt, 700, 38, 800, ui); x.font = f; const cw = Math.min(x.measureText(lt).width + 70, 800);
    x.fillStyle = tier.color; rr(W / 2 - cw / 2, 975, cw, 76, 38); x.fill(); text(lt, W / 2, 1014, f, '#fff');
    { const bt = badgeName(L.level); text(bt, W / 2, 1105, fit(bt, 760, 30, 700, ui), ink2); }
    text(T('share.cta'), W / 2, 1245, fit(T('share.cta'), 920, 44, 800, head), gdd);
    const u = siteUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''); text(u, W / 2, 1305, fit(u, 920, 34, 700, ui), gd);
    return new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
  }
  const SHARE = {
    async open(raw) {
      const d = norm(raw), text = shareText(d);
      const m = modal(`<h2>${ic('share')} ${T('share.title')}</h2><div class="share-preview" data-prev><div class="spin"></div></div>
        <div class="share-actions"><button class="btn primary" id="sh-native">${ic('share')} ${T('share.btn')}</button><button class="btn" id="sh-dl">${ic('download')} ${T('share.save')}</button><button class="btn" id="sh-copy">${ic('copy')} ${T('share.copy')}</button>
        <a class="btn" id="sh-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${ic('share')} WhatsApp</a><a class="btn" id="sh-fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl())}&quote=${encodeURIComponent(text.split('\n')[0])}">${ic('share')} Facebook</a></div>
        <div class="row end"><button class="btn ghost" data-close>${T('common.done')}</button></div>`, { cls: 'wide' });
      let blob = null, url = null; m.el.addEventListener('transitionend', () => {}, { once: true });
      const origClose = m.close;
      try { blob = await drawCard(d); url = URL.createObjectURL(blob); $('[data-prev]', m.el).innerHTML = `<img src="${url}" alt="${esc(T('share.alt', { score: N(d.score) }))}">`; } catch (e) { $('[data-prev]', m.el).innerHTML = `<p class="muted">${T('share.noimg')}</p>`; }
      const file = blob ? new File([blob], 'guess-the-verse-score.png', { type: 'image/png' }) : null;
      const canFiles = file && navigator.canShare && navigator.canShare({ files: [file] });
      if (!navigator.share) $('#sh-native', m.el).hidden = true;
      $('#sh-native', m.el).onclick = async () => {
        try { await navigator.share(canFiles ? { files: [file], text, title: 'Guess the Verse' } : { text, url: siteUrl(), title: 'Guess the Verse' }); }
        catch (e) { if (e && e.name !== 'AbortError') toast(T('share.fail')); }
      };
      $('#sh-dl', m.el).onclick = () => { if (!url) return; const a = document.createElement('a'); a.href = url; a.download = 'guess-the-verse-score.png'; document.body.append(a); a.click(); a.remove(); };
      $('#sh-copy', m.el).onclick = async () => { try { await navigator.clipboard.writeText(text); toast(T('share.copied')); } catch (e) { toast(text); } };
      const obs = new MutationObserver(() => { if (!m.el.isConnected) { if (url) URL.revokeObjectURL(url); obs.disconnect(); } }); obs.observe(document.body, { childList: true });
    },
  };
  G.SHARE = SHARE;

  /* ---------- register routes ---------- */
  Object.assign(UI.routes, { '#/daily': viewDaily, '#/complete': viewComplete, '#/review': viewReview, '#/practice': viewPractice, '#/profile': viewProfile, '#/levels': viewLevels, '#/shop': () => viewShop(false) });
  renderChip();
  G.APP.route();
})((window.GTV = window.GTV || {}));
