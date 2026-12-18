/* Guess the Verse - player progress: XP & levels, coins, daily streak, achievements, mistakes, shop inventory.
 * Pure logic + localStorage, no DOM except applyTheme(). Everything is local to this browser. */
(function (G) {
  'use strict';
  const KEY = 'gtv.prof';

  /* ---------- tuning (kept in one place so the economy is easy to rebalance) ---------- */
  const CFG = {
    xpCorrect: 10, xpReview: 5, xpDaily: 12, xpSession: 20,          // XP per correct answer / for finishing a quiz of 5+ questions
    coinPerCorrect: 2, coinStreak: 3,                                                // normal quizzes: 2 coins per correct answer ...
    coinSession: 10,                                                   // ... + 10 for a finished quiz of 5+ questions at 60%+, + coinStreak per 5-answer streak
    dailyPerCorrect: 3, dailyDone: 10, dailyStreakStep: 2, dailyStreakMax: 7,   // Daily Challenge (once a day): max 15 + 10 + 14
    mistakeMax: 200, invMax: 9,
    xpLearn: 2, xpMem: 5, xpMemDay: 100, memBoxDays: [0, 1, 3, 7, 14, 30],   // Stage 3: XP per newly learned verse / per recalled verse; spaced-repetition gaps (days) per box
    kidsStar: 1, kidsStarDone: 3,
  };
  const SHOP = {
    life: [
      { id: 'fifty', icon: 'half', price: 30 }, { id: 'hint', icon: 'bulb', price: 20 },
      { id: 'time', icon: 'clock', price: 25 }, { id: 'skip', icon: 'skip', price: 40 },
      { id: 'time30', icon: 'clock', price: 40 }, { id: 'double', icon: 'sparkles', price: 50 }, { id: 'shield', icon: 'shield', price: 35 },
    ],
    avatar: [{ id: 'user', icon: 'user', price: 0 }, { id: 'cap', icon: 'cap', price: 80 }, { id: 'book', icon: 'book', price: 80 }, { id: 'sprout', icon: 'sprout', price: 100 }, { id: 'sparkles', icon: 'sparkles', price: 150 }, { id: 'crown', icon: 'crown', price: 250 }],
    frame: [{ id: 'none', price: 0 }, { id: 'leaf', price: 100 }, { id: 'gold', price: 150 }],
  };
  /* badges are no longer sold: one per level tier (js/titles.js), unlocked at levels 1, 6, 11, 16, 21, 26. Old shop badges are refunded in norm(). */
  const TIER_BADGE = ['learner', 'hunter', 'keeper', 'star', 'devoted', 'steadfast'];
  const OLD_BADGE_PRICE = { learner: 200, hunter: 200, keeper: 250, star: 300 };
  const badgeFor = (level) => TIER_BADGE[Math.min(TIER_BADGE.length - 1, Math.floor((Math.max(1, level | 0) - 1) / 5))];
  const FREE_LIFE = 5;   // every player gets this many of each lifeline, once
  const THEME_COLOR = { mint: '#dcf5e6', ocean: '#dcedf8', sunset: '#fde6d6', lavender: '#ebe5fb', gold: '#fcf1c5', mono: '#f2f2f2' };

  /* ---------- state ---------- */
  const fresh = () => ({
    v: 1, name: '', xp: 0, coins: 0, earned: 0,
    dstreak: { count: 0, best: 0, last: '' }, daily: {},          // daily: { 'YYYY-MM-DD': {score, correct, total, coins, xp} }
    stats: { answered: 0, correct: 0, sessions: 0, bySurah: {}, types: {}, modes: [], bestStreak: 0, fixed: 0, duels: 0, memOk: 0 },
    ach: {}, mistakes: [], learn: {}, mem: {}, stars: 0,
    inv: { fifty: FREE_LIFE, hint: FREE_LIFE, time: FREE_LIFE, skip: FREE_LIFE, time30: FREE_LIFE, double: FREE_LIFE, shield: FREE_LIFE }, free5: 1, owned: ['avatar:user', 'frame:none'],
    eq: { theme: 'ocean', avatar: 'user', frame: 'none' }, eqAt: 0, bought: 0,
  });
  let st;
  const norm = (raw) => { const o = Object.assign(fresh(), raw || {}); o.stats = Object.assign(fresh().stats, o.stats);
    /* the one-time free lifelines: stock someone already owns is kept and the free ones are added on top */
    const had = (raw && raw.inv) || {}; o.inv = {}; Object.keys(fresh().inv).forEach((k) => { o.inv[k] = (+had[k] || 0) + (raw && !raw.free5 ? FREE_LIFE : raw ? 0 : FREE_LIFE); }); o.free5 = 1; o.eq = Object.assign(fresh().eq, o.eq);
    /* the rainbow ring was retired: refund anyone who bought it and move them to a ring they own */
    if (Array.isArray(o.owned) && o.owned.includes('frame:rainbow')) { o.owned = o.owned.filter((k) => k !== 'frame:rainbow'); o.coins = (o.coins || 0) + 250; }
    if (o.eq.frame === 'rainbow' || !SHOP.frame.some((f) => f.id === o.eq.frame)) o.eq.frame = 'none';
    /* badges left the shop and themes are free: refund old badge purchases once (the owned entry is dropped, so it never repeats) */
    if (Array.isArray(o.owned)) {
      const gone = o.owned.filter((k) => /^(badge|theme):/.test(k));
      gone.forEach((k) => { if (k.startsWith('badge:')) o.coins = (o.coins || 0) + (OLD_BADGE_PRICE[k.slice(6)] || 0); });
      if (gone.length) o.owned = o.owned.filter((k) => !gone.includes(k));
    }
    delete o.eq.badge;
    return o; };
  function load() {
    try { st = norm(JSON.parse(localStorage.getItem(KEY))); }
    catch (e) { st = fresh(); }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode */ } emit(); };
  const listeners = new Set(); const emit = () => listeners.forEach((f) => f(st));
  load();

  /* ---------- dates (local calendar day) ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dstr(new Date());

  /* ---------- levels ---------- */
  const need = (L) => 80 + 40 * (L - 1);                 // XP from level L to L+1
  function levelInfo(xp = st.xp) {
    let L = 1, left = xp;
    while (left >= need(L)) { left -= need(L); L++; }
    return { level: L, into: left, need: need(L), pct: Math.round((left / need(L)) * 100) };
  }

  /* ---------- achievements ---------- */
  const ACH = [
    { id: 'first', icon: 'sprout', coins: 5, test: (c) => c.st.stats.sessions >= 1 },
    { id: 'streak5', icon: 'flame', coins: 10, test: (c) => c.sess && c.sess.bestStreak >= 5 },
    { id: 'streak10', icon: 'flame', coins: 20, test: (c) => c.sess && c.sess.bestStreak >= 10 },
    { id: 'perfect', icon: 'target', coins: 25, test: (c) => c.sess && c.played >= 8 && c.sess.correct === c.played },
    { id: 'daily1', icon: 'calendar', coins: 10, test: (c) => Object.keys(c.st.daily).length >= 1 },
    { id: 'daily3', icon: 'calendar', coins: 20, test: (c) => c.st.dstreak.best >= 3 },
    { id: 'daily7', icon: 'crown', coins: 50, test: (c) => c.st.dstreak.best >= 7 },
    { id: 'ans100', icon: 'list', coins: 20, test: (c) => c.st.stats.answered >= 100 },
    { id: 'ans500', icon: 'layers', coins: 50, test: (c) => c.st.stats.answered >= 500 },
    { id: 'lvl5', icon: 'award', coins: 25, test: (c) => levelInfo(c.st.xp).level >= 5 },
    { id: 'lvl10', icon: 'trophy', coins: 60, test: (c) => levelInfo(c.st.xp).level >= 10 },
    { id: 'jackpot', icon: 'bolt', coins: 20, test: (c) => c.sess && c.sess.mode === 'jackpot' && c.sess.correct >= 15 },
    { id: 'match', icon: 'trophy', coins: 15, test: (c) => c.sess && c.sess.mode === 'match' },
    { id: 'fixer', icon: 'again', coins: 20, test: (c) => c.st.stats.fixed >= 10 },
    { id: 'explorer', icon: 'globe', coins: 20, test: (c) => c.st.stats.modes.length >= 6 },
    { id: 'completer', icon: 'puzzle', coins: 20, test: (c) => (c.st.stats.types.missing || 0) + (c.st.stats.types.complete || 0) >= 20 },
    { id: 'scholar', icon: 'globe', coins: 30, test: (c) => ['order', 'vnum', 'makki', 'facts', 'fillaudio', 'listen'].every((m) => c.st.stats.modes.includes(m)) },
    { id: 'orderer', icon: 'list', coins: 20, test: (c) => (c.st.stats.types.order || 0) >= 10 },
    { id: 'listener', icon: 'headphones', coins: 20, test: (c) => (c.st.stats.types.listen || 0) >= 10 },
    { id: 'facts', icon: 'bulb', coins: 20, test: (c) => (c.st.stats.types.fact || 0) >= 15 },
    { id: 'learner50', icon: 'layers', coins: 20, test: (c) => Object.keys(c.st.learn).length >= 50 },
    { id: 'learner300', icon: 'cap', coins: 50, test: (c) => Object.keys(c.st.learn).length >= 300 },
    { id: 'memo10', icon: 'brain', coins: 25, test: (c) => c.st.stats.memOk >= 10 },
    { id: 'juzfan', icon: 'juz', coins: 20, test: (c) => c.st.stats.modes.includes('juz') },
    { id: 'duelist', icon: 'duel', coins: 15, test: (c) => c.st.stats.duels >= 1 },
    { id: 'kidstar', icon: 'smile', coins: 15, test: (c) => c.st.stars >= 30 },
    { id: 'shopper', icon: 'bag', coins: 10, test: (c) => c.st.bought >= 1 },
  ];
  const unlock = (ctx, out) => {
    // loop: an achievement's coin reward can itself never unlock another (rewards are coins only), so one pass is enough
    ACH.forEach((a) => { if (!st.ach[a.id] && a.test(ctx)) { st.ach[a.id] = today(); st.coins += a.coins; st.earned += a.coins; out.push(a.id); } });
  };

  /* ---------- recording a finished quiz ---------- */
  const mkey = (s) => `${s.t}:${s.s}:${s.a}`;
  function record(sess) {
    const played = sess.log.filter((l) => !l.skipped);
    const n = played.length, right = played.filter((l) => l.ok).length, acc = n ? right / n : 0;
    const mode = sess.mode, S = st.stats, before = levelInfo().level, d = today();
    const rw = { xp: 0, coins: 0, levelUp: null, ach: [], mode };
    S.sessions++; if (!S.modes.includes(mode)) S.modes.push(mode);
    S.answered += n; S.correct += right; S.bestStreak = Math.max(S.bestStreak, sess.bestStreak || 0);
    played.forEach((l) => {
      const q = l.q, sn = q.verse.s, b = S.bySurah[sn] || (S.bySurah[sn] = [0, 0]); b[1]++; if (l.ok) b[0]++;
      const t = q.src && q.src.t; if (l.ok && t) S.types[t] = (S.types[t] || 0) + 1;
      if (!q.src) return;
      const k = mkey(q.src), i = st.mistakes.findIndex((m) => mkey(m) === k);
      if (!l.ok) { if (i < 0) { st.mistakes.push({ t: q.src.t, s: q.src.s, a: q.src.a, d: q.src.d, at: d }); if (st.mistakes.length > CFG.mistakeMax) st.mistakes.shift(); } }
      else if (mode === 'review' && i >= 0) { st.mistakes.splice(i, 1); S.fixed++; }
    });
    /* XP */
    const perCorrect = mode === 'review' ? CFG.xpReview : mode === 'daily' ? CFG.xpDaily : CFG.xpCorrect;
    rw.xp = right * perCorrect + (n >= 5 ? CFG.xpSession : 0);
    /* coins */
    if (mode === 'daily') {
      if (!st.daily[d]) {
        const ds = st.dstreak;
        st.daily[d] = true; ds.count = streakFrom(st.daily, d); ds.last = d; ds.best = Math.max(ds.best, ds.count);
        rw.coins = right * CFG.dailyPerCorrect + CFG.dailyDone + Math.min(ds.count, CFG.dailyStreakMax) * CFG.dailyStreakStep;
        st.daily[d] = { score: sess.score, correct: right, total: n, coins: rw.coins, xp: rw.xp };
        rw.dailyStreak = ds.count;
      } else { rw.xp = 0; }                                  // a repeat of today's challenge (should not happen) earns nothing
    } else if (mode === 'kids') {
      rw.stars = right * CFG.kidsStar + (n >= 5 ? CFG.kidsStarDone : 0); st.stars += rw.stars;      // kids earn stars, not coins
    } else if (mode !== 'review') {
      let c = mode === 'jackpot' ? right : right * CFG.coinPerCorrect;
      c += Math.floor((sess.bestStreak || 0) / 5) * CFG.coinStreak;
      if (n >= 5 && acc >= 0.6) c += CFG.coinSession;
      rw.coins = c;
    }
    st.xp += rw.xp; st.coins += rw.coins; st.earned += rw.coins;
    const achIds = []; unlock({ st, sess, played: n }, achIds);
    rw.ach = achIds;
    const ach = achIds.reduce((t, id) => t + ACH.find((a) => a.id === id).coins, 0); rw.achCoins = ach;
    const after = levelInfo().level; if (after > before) rw.levelUp = { from: before, to: after };
    const again = []; unlock({ st, sess, played: n }, again); rw.ach = rw.ach.concat(again);   // level / coin driven ones
    if (again.length) rw.achCoins += again.reduce((t, id) => t + ACH.find((a) => a.id === id).coins, 0);
    save();
    return rw;
  }

  /* ---------- Stage 3: Learn Mode, Memorisation Test (spaced repetition), Duel ---------- */
  const key = (s, a) => `${s}:${a}`;
  function award(xp, extra) {                       // XP outside a quiz session; returns the new achievements
    const before = levelInfo().level; st.xp += Math.max(0, xp | 0);
    const ach = []; unlock({ st, sess: null, played: 0 }, ach); if (extra) extra();
    const out = { xp, ach, levelUp: levelInfo().level > before ? levelInfo().level : 0 };
    out.ach = ach.concat((() => { const a2 = []; unlock({ st, sess: null, played: 0 }, a2); return a2; })()); save(); return out;
  }
  const isKnown = (s, a) => !!st.learn[key(s, a)];
  function learnMark(s, a, known) {                 // known: true = "know it", false = "review again"
    const k = key(s, a), was = !!st.learn[k];
    if (known && !was) { st.learn[k] = today(); return award(CFG.xpLearn); }
    if (!known && was) { delete st.learn[k]; save(); }
    return { xp: 0, ach: [] };
  }
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dstr(d); };
  function memGrade(s, a, ok) {                     // Leitner boxes 0..5: a miss goes back to box 0 (due today), a hit moves up
    const k = key(s, a), m = st.mem[k] || { b: 0, due: today(), miss: 0 }, G = CFG.memBoxDays;
    if (ok) { m.b = Math.min(G.length - 1, m.b + 1); m.due = addDays(G[m.b]); st.stats.memOk++; } else { m.b = 0; m.due = today(); m.miss++; }
    st.mem[k] = m; const dayXp = st.memDay && st.memDay.date === today() ? st.memDay.xp : 0;
    const xp = ok ? Math.min(CFG.xpMem, Math.max(0, CFG.xpMemDay - dayXp)) : 0; st.memDay = { date: today(), xp: dayXp + xp };
    return award(xp);
  }
  const memDue = () => Object.entries(st.mem).filter(([, m]) => m.due <= today()).sort((p, q) => p[1].b - q[1].b || p[1].due.localeCompare(q[1].due)).map(([k]) => k.split(':').map(Number));
  const memHeld = () => Object.values(st.mem).filter((m) => m.b >= 3).length;
  const duelDone = () => { st.stats.duels++; const ach = []; unlock({ st, sess: null, played: 0 }, ach); save(); return { xp: 0, ach }; };

  /* ---------- daily ---------- */
  /* The streak is counted from the history of finished days (st.daily), so it survives sync merges, clock changes and
   * a page left open past midnight. Today not played yet: yesterday's run still counts and is "at risk" until tonight. */
  const prevDay = (ds) => { const [y, m, d] = ds.split('-').map(Number); return dstr(new Date(y, m - 1, d - 1)); };
  function streakFrom(daily, from) {
    let n = 0, c = from; while (daily[c]) { n++; c = prevDay(c); } return n;
  }
  function dailyStatus() {
    const d = today(), done = !!st.daily[d], run = streakFrom(st.daily, done ? d : prevDay(d));
    const streak = run;
    const best = Math.max(st.dstreak.best, streak);
    return { date: d, done, result: st.daily[d] || null, streak, best, atRisk: !done && streak > 0 };
  }

  /* ---------- shop ---------- */
  const find = (type, id) => (SHOP[type] || []).find((x) => x.id === id);
  const owns = (type, id) => type === 'theme' || st.owned.includes(`${type}:${id}`);   // themes are free for everyone
  function buy(type, id) {
    const it = find(type, id); if (!it) return { ok: false, reason: 'none' };
    if (type === 'life') {
      if (st.inv[id] >= CFG.invMax) return { ok: false, reason: 'max' };
    } else if (owns(type, id)) return { ok: false, reason: 'owned' };
    if (st.coins < it.price) return { ok: false, reason: 'coins' };
    st.coins -= it.price; st.bought++;
    if (type === 'life') st.inv[id]++; else st.owned.push(`${type}:${id}`);
    const out = []; unlock({ st, sess: null, played: 0 }, out); save();
    return { ok: true, ach: out };
  }
  function equip(type, id) { if (type !== 'life' && owns(type, id)) { st.eq[type] = id; st.eqAt = Date.now(); save(); applyTheme(); return true; } return false; }
  function useItem(id) { if (st.inv[id] > 0) { st.inv[id]--; save(); return true; } return false; }
  function applyTheme() {
    document.documentElement.dataset.theme = st.eq.theme;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = document.documentElement.dataset.mode === 'dark' ? '#0f1a14' : (THEME_COLOR[st.eq.theme] || THEME_COLOR.ocean);
  }
  applyTheme();
  const themeColor = () => THEME_COLOR[st.eq.theme] || THEME_COLOR.ocean;

  /* ---------- profile helpers ---------- */
  function weakSurahs(limit = 5, min = 3) {
    return Object.entries(st.stats.bySurah).filter(([, v]) => v[1] >= min).map(([s, v]) => ({ s: +s, right: v[0], total: v[1], acc: v[0] / v[1] }))
      .filter((x) => x.acc < 0.85).sort((p, q) => p.acc - q.acc || q.total - p.total).slice(0, limit);
  }
  const setName = (n) => { st.name = String(n || '').trim().slice(0, 24); save(); };
  function reset() { st = fresh(); save(); applyTheme(); }

  /* ---------- cloud account support (js/account.js): export, import and merge of the whole progress ---------- */
  const mx = (a, b) => Math.max(+a || 0, +b || 0), sm = (a, b) => (+a || 0) + (+b || 0);
  const later = (a, b) => ((a || '') >= (b || '') ? a : b), earlier = (a, b) => (!a ? b : !b ? a : a <= b ? a : b);
  /* mode 'first': guest progress meets an account for the first time, so independent counters are added up.
   * mode 'sync': both sides already share history, so each value keeps the larger one (never double counts). */
  function mergeData(localRaw, remoteRaw, mode) {
    const L = norm(localRaw), R = norm(remoteRaw), o = fresh(), add = mode === 'first' ? sm : mx;
    const hasRemote = !!(remoteRaw && Object.keys(remoteRaw).length);
    o.name = R.name || L.name;
    o.xp = add(L.xp, R.xp); o.coins = add(L.coins, R.coins); o.earned = add(L.earned, R.earned); o.stars = add(L.stars, R.stars); o.bought = mx(L.bought, R.bought); o.free5 = 1;
    o.dstreak = Object.assign({}, later(L.dstreak.last, R.dstreak.last) === L.dstreak.last ? L.dstreak : R.dstreak, { best: mx(L.dstreak.best, R.dstreak.best) });
    o.dstreak.count = o.dstreak.count || 0;
    o.daily = Object.assign({}, L.daily, R.daily);
    const a = L.stats, b = R.stats, S = o.stats;
    ['answered', 'correct', 'sessions', 'fixed', 'duels', 'memOk'].forEach((k) => { S[k] = add(a[k], b[k]); });
    S.bestStreak = mx(a.bestStreak, b.bestStreak); S.modes = Array.from(new Set([].concat(a.modes || [], b.modes || [])));
    S.bySurah = {}; new Set([...Object.keys(a.bySurah || {}), ...Object.keys(b.bySurah || {})]).forEach((k) => {
      const x = (a.bySurah || {})[k] || [0, 0], y = (b.bySurah || {})[k] || [0, 0];
      S.bySurah[k] = mode === 'first' ? [x[0] + y[0], x[1] + y[1]] : (x[1] >= y[1] ? x : y).slice();
    });
    S.types = {}; new Set([...Object.keys(a.types || {}), ...Object.keys(b.types || {})]).forEach((k) => { S.types[k] = add((a.types || {})[k], (b.types || {})[k]); });
    o.ach = {}; new Set([...Object.keys(L.ach), ...Object.keys(R.ach)]).forEach((k) => { o.ach[k] = earlier(L.ach[k], R.ach[k]); });
    const seen = new Set(); o.mistakes = [];
    R.mistakes.concat(L.mistakes).forEach((m) => { const k = mkey(m); if (!seen.has(k)) { seen.add(k); o.mistakes.push(m); } });
    o.mistakes = o.mistakes.slice(-CFG.mistakeMax);
    o.learn = {}; new Set([...Object.keys(L.learn), ...Object.keys(R.learn)]).forEach((k) => { o.learn[k] = earlier(L.learn[k], R.learn[k]); });
    o.mem = {}; new Set([...Object.keys(L.mem), ...Object.keys(R.mem)]).forEach((k) => {
      const x = L.mem[k], y = R.mem[k]; o.mem[k] = !x ? y : !y ? x : (x.b !== y.b ? (x.b > y.b ? x : y) : (x.due >= y.due ? x : y));
    });
    const dayL = L.memDay, dayR = R.memDay; const md = !dayL ? dayR : !dayR ? dayL : (dayL.date === dayR.date ? (dayL.xp >= dayR.xp ? dayL : dayR) : (dayL.date > dayR.date ? dayL : dayR)); if (md) o.memDay = md;
    Object.keys(o.inv).forEach((k) => { o.inv[k] = Math.min(99, mode === 'first' ? sm(L.inv[k], R.inv[k]) : mx(L.inv[k], R.inv[k])); });
    o.owned = Array.from(new Set([].concat(L.owned, R.owned)));
    /* the most recent equip wins (a sync must not undo what was just put on); a tie goes to the account copy */
    const useLocal = !hasRemote || (+L.eqAt || 0) > (+R.eqAt || 0); o.eq = Object.assign({}, useLocal ? L.eq : R.eq); o.eqAt = mx(L.eqAt, R.eqAt);
    Object.keys(o.eq).forEach((k) => { if (k !== 'theme' && o.eq[k] !== fresh().eq[k] && !o.owned.includes(`${k}:${o.eq[k]}`)) o.eq[k] = fresh().eq[k]; });
    return o;
  }
  const exportData = () => JSON.parse(JSON.stringify(st));
  function importData(obj) { st = norm(obj); save(); applyTheme(); }
  const isBlank = () => { const f = fresh(); return !st.xp && !st.coins && !st.stats.sessions && !st.stats.answered && !Object.keys(st.learn).length && !Object.keys(st.mem).length && !st.mistakes.length && !st.stars && !st.bought && !st.name && JSON.stringify(st.eq) === JSON.stringify(f.eq); };
  function summary() {
    const S = st.stats, ds = dailyStatus();
    return { level: levelInfo().level, xp: st.xp, coins: st.coins, day_streak: ds.streak, best_streak: Math.max(ds.best, S.bestStreak), answered: S.answered, accuracy: Math.round(S.answered ? (S.correct / S.answered) * 100 : 0), learned: Object.keys(st.learn).length, memorised: Object.values(st.mem).filter((m) => m.b >= 3).length };
  }

  G.PROG = {
    CFG, SHOP, ACH, get st() { return st; }, levelInfo, need, record, dailyStatus, today, buy, equip, owns, find, useItem, badgeFor, TIER_BADGE, FREE_LIFE, applyTheme, themeColor,
    weakSurahs, setName, award, isKnown, learnMark, memGrade, memDue, memHeld, duelDone, reset, mergeData, exportData, importData, isBlank, summary, on(f) { listeners.add(f); return () => listeners.delete(f); }, save,
    mistakes: () => st.mistakes, accuracy: () => (st.stats.answered ? st.stats.correct / st.stats.answered : 0),
  };
})((window.GTV = window.GTV || {}));
