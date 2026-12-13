/* Guess the Verse - Stage 2 question builders (pure logic, no DOM):
 * Order the Verses, Verse Number, Makki or Madani, Surah Facts, Fill the Word (audio), Listen and Guess.
 * Built on top of GTV.ENGINE; every generator returns plain question objects the quiz session in app.js can run. */
(function (G) {
  'use strict';
  const E = G.ENGINE, { V, shuffle, pick, wc, verse, EXT, finishQ, occursOnce, bonusSeconds, nextId, pickFromPool, POOL_BY, EASY_S, TYPES } = E;
  const SURAHS = G.SURAHS, ENS = G.ENS;
  const name = (n) => SURAHS[n - 1];
  const mixOf = (diff, i, count) => (diff === 'mixed' ? (i < count * 0.35 ? 'easy' : i < count * 0.75 ? 'medium' : 'hard') : diff);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const sNameLatin = (n) => (G.I18N ? G.I18N.sName(n) : name(n).en);

  /* a "title" verse stands in for a Surah in the quiz card: big Arabic name + the transliterated name */
  function titleVerse(n) {
    const s = name(n);
    return { s: n, a: 1, ar: s.ar, w: 1, get bn() { return sNameLatin(n); }, get en() { return sNameLatin(n); } };
  }

  /* ================= 1. ORDER THE VERSES =================
   * Four consecutive verses of one Surah. Every verse's exact text occurs once in the whole Quran, so there is exactly one
   * correct order. The cards are shown shuffled (never already in order). */
  const WINDOWS = { easy: [], medium: [], hard: [] };
  (function buildWindows() {
    for (let i = 0; i + 3 < V.length; i++) {
      const w = V.slice(i, i + 4);
      if (!w.every((v) => v.s === w[0].s && v.a === w[0].a + (w.indexOf(v)))) continue;
      if (!w.every((v) => v.w >= 3 && occursOnce(v))) continue;
      const mx = Math.max(...w.map((v) => v.w));
      if (mx <= 12 && EASY_S.has(w[0].s)) WINDOWS.easy.push(i);
      if (mx <= 20) WINDOWS.medium.push(i);
      if (mx <= 28 && w[0].s >= 2) WINDOWS.hard.push(i);
    }
  })();
  const ORDER_TIME = { easy: 45, medium: 40, hard: 35 };
  function buildOrderQ(i, diff) {
    const w = V.slice(i, i + 4).map((v, pos) => ({ s: v.s, a: v.a, ar: v.ar, bn: v.bn, en: v.en, w: v.w, pos }));
    let items; do { items = shuffle(w); } while (items.every((x, k) => x.pos === k));
    const read = w.reduce((t, v) => t + v.w, 0) * 0.6;
    return {
      id: nextId(), kind: 'order', diff, pk: 'q.order', pp: { sn: w[0].s }, src: { t: 'order', s: w[0].s, a: w[0].a, d: diff },
      verse: verse(w[0].s, w[0].a), show: { ar: false, bn: false }, options: [], answer: 0, items, optAudio: true, read,
      time: ORDER_TIME[diff] + bonusSeconds(read), audio: { s: w[0].s, a: w[0].a, auto: false },
    };
  }
  EXT.order = (src) => { const i = V.findIndex((v) => v.s === src.s && v.a === src.a); return i >= 0 && i + 3 < V.length ? buildOrderQ(i, src.d || 'medium') : null; };
  function orderQuiz(diff, count) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < count && guard++ < 400) {
      const d = mixOf(diff, out.length, count), pool = WINDOWS[d], i = pool[Math.floor(Math.random() * pool.length)];
      const k = V[i].s + ':' + V[i].a; if (seen.has(k) || out.some((q) => q.src.s === V[i].s && Math.abs(q.src.a - V[i].a) < 4)) continue;
      seen.add(k); out.push(buildOrderQ(i, d));
    }
    return out;
  }

  /* ================= 2. VERSE NUMBER GUESS ================= */
  function numberQuiz(diff, count) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < count && guard++ < 600) {
      const d = mixOf(diff, out.length, count), v = pickFromPool(POOL_BY[d === 'easy' ? 'easy' : d === 'hard' ? 'hard' : 'medium']);
      const k = v.s + ':' + v.a; if (seen.has(k)) continue;
      const q = TYPES.number(v.s, v.a, d); if (!q) continue;
      seen.add(k); out.push(finishQ(q, 'number', v.s, v.a, d, d === 'easy' ? 20 : d === 'medium' ? 18 : 14, d === 'easy'));
    }
    return out;
  }

  /* ================= 3. MAKKI OR MADANI =================
   * Source: the Makki / Madani classification in data/surahs.js (Tanzil metadata via quran-json).
   * Scholars differ on a few Surahs (or on single verses inside them), so those are never asked. */
  const DISPUTED = new Set([1, 13, 22, 29, 47, 55, 61, 64, 76, 83, 97, 98, 99, 100, 107, 112, 113, 114]);
  const WELL_KNOWN_MADANI = [2, 3, 4, 5, 8, 9, 24, 33, 48, 49, 57, 59, 62, 63, 110];
  const MK = SURAHS.filter((s) => !DISPUTED.has(s.n));
  const MK_POOL = {
    easy: MK.filter((s) => EASY_S.has(s.n) || WELL_KNOWN_MADANI.includes(s.n)),
    medium: MK, hard: MK,
  };
  const MK_TIME = { easy: 14, medium: 11, hard: 8 };
  function buildMakkiQ(n, diff) {
    const s = name(n), options = shuffle([{ tk: 'mk.meccan', id: 'meccan' }, { tk: 'mk.medinan', id: 'medinan' }]);
    return {
      id: nextId(), kind: 'makki', diff, pk: 'q.makki', src: { t: 'makki', s: n, a: 1, d: diff }, verse: titleVerse(n), partial: s.ar,
      show: { ar: 'partial', bn: true }, options, answer: options.findIndex((o) => o.id === s.type), time: MK_TIME[diff], audio: { s: n, a: 1, auto: false }, noAudio: true,
    };
  }
  EXT.makki = (src) => (DISPUTED.has(src.s) ? null : buildMakkiQ(src.s, src.d || 'medium'));
  function makkiQuiz(diff, count) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < count && guard++ < 400) {
      const d = mixOf(diff, out.length, count), s = pick(MK_POOL[d]);
      if (seen.has(s.n)) continue; seen.add(s.n); out.push(buildMakkiQ(s.n, d));
    }
    return out;
  }

  /* ================= 4. SURAH FACTS ================= */
  /* first verse of each Juz (standard 30-part division of the Quran) */
  const JUZ_START = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
  const juzOf = (s, a) => { let j = 1; JUZ_START.forEach(([ss, aa], i) => { if (ss < s || (ss === s && aa <= a)) j = i + 1; }); return j; };
  const numOpt = (x, en, bn) => ({ tx: { en: en(x), bn: bn(x) }, v: x });
  const FACT_TIME = { easy: 16, medium: 14, hard: 11 };
  const uniqueBy = (arr, key) => { const seen = new Set(); return arr.filter((x) => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; }); };
  function factQuestion(n, kind, diff) {
    const s = name(n);
    let right, options, pk, fb;
    if (kind === 'count') {
      const c = s.count, step = Math.max(1, Math.round(c * (diff === 'hard' ? 0.08 : 0.25)));
      let cand = new Set();
      range(1, 6).forEach((k) => { cand.add(c + k * step); cand.add(c - k * step); });
      cand = shuffle([...cand].filter((x) => x >= 3 && x !== c)).slice(0, 3);
      if (diff === 'easy' || cand.length < 3) cand = shuffle([...new Set(SURAHS.map((x) => x.count))].filter((x) => x !== c && x >= 3)).slice(0, 3);
      if (cand.length < 3) return null;
      const f = (x) => ({ en: `${x} verses`, bn: `${x}টি আয়াত` });
      right = { v: c, tx: f(c) }; options = cand.map((x) => ({ v: x, tx: f(x) })); pk = 'q.fcount'; fb = { c };
    } else if (kind === 'juz') {
      const j = juzOf(n, 1), pool = range(1, 30).filter((x) => x !== j);
      const near = shuffle(pool.filter((x) => Math.abs(x - j) <= (diff === 'hard' ? 3 : 8))), far = shuffle(pool);
      const picks = uniqueBy(near.slice(0, diff === 'easy' ? 0 : 3).concat(far), (x) => x).slice(0, 3);
      const f = (x) => ({ en: `Juz ${x}`, bn: `পারা ${x}` });
      right = { v: j, tx: f(j) }; options = picks.map((x) => ({ v: x, tx: f(x) })); pk = 'q.fjuz'; fb = { j };
    } else {
      const m = (x) => ({ en: ENS[x - 1], bn: name(x).bn }), mine = m(n);
      const cand = shuffle(SURAHS.filter((x) => x.n !== n && m(x.n).en !== mine.en && m(x.n).bn !== mine.bn).map((x) => x.n));
      const picks = uniqueBy(cand.map((x) => ({ x, m: m(x) })), (o) => o.m.en).slice(0, 3);
      if (picks.length < 3 || !mine.en || !mine.bn) return null;
      right = { v: n, tx: mine }; options = picks.map((o) => ({ v: o.x, tx: o.m })); pk = 'q.fmean'; fb = {};
    }
    const all = shuffle([Object.assign({ ok: true }, right)].concat(options.map((o) => Object.assign({ ok: false }, o))));
    return {
      id: nextId(), kind: 'fact', fact: kind, diff, pk, pp: { sn: n }, fb, src: { t: 'fact', s: n, a: ['count', 'juz', 'meaning'].indexOf(kind) + 1, d: diff }, verse: titleVerse(n), partial: s.ar,
      show: { ar: 'partial', bn: true }, options: all, answer: all.findIndex((o) => o.ok), time: FACT_TIME[diff], audio: { s: n, a: 1, auto: false }, noAudio: true,
    };
  }
  const FACT_KINDS = ['count', 'juz', 'meaning'];
  EXT.fact = (src) => factQuestion(src.s, FACT_KINDS[src.a - 1], src.d || 'medium');
  function factsQuiz(diff, count) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < count && guard++ < 800) {
      const d = mixOf(diff, out.length, count), kind = FACT_KINDS[out.length % 3];
      const n = d === 'easy' ? pick([...EASY_S]) : pick(range(1, 114));
      const k = n + kind; if (seen.has(k) || out.some((q) => q.src.s === n && out.length < 114)) continue;
      const q = factQuestion(n, kind, d); if (!q) continue;
      seen.add(k); out.push(q);
    }
    return out;
  }

  /* ================= 5. FILL THE WORD (with audio) ================= */
  function fillAudioQuiz(diff, count) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < count && guard++ < 800) {
      const d = mixOf(diff, out.length, count), v = pickFromPool(POOL_BY[d === 'easy' ? 'easy' : d === 'hard' ? 'hard' : 'medium']);
      const k = v.s + ':' + v.a; if (seen.has(k) || v.w < 4 || v.w > 30) continue;
      const q = TYPES.missing(v.s, v.a, d); if (!q) continue;
      seen.add(k); const fq = finishQ(q, 'missing', v.s, v.a, d, d === 'easy' ? 22 : d === 'medium' ? 18 : 14, true);
      fq.show.bn = d === 'hard' ? 'after' : true; fq.pk = 'q.fillaudio'; out.push(fq);
    }
    return out;
  }

  /* ================= 6. LISTEN AND GUESS (audio only) ================= */
  const LISTEN_TIME = { easy: 28, medium: 24, hard: 20 };
  function buildListenQ(v, diff) {
    const q = E.buildSurahQ(v, diff);
    q.kind = 'listen'; q.pk = 'q.listen'; q.src = { t: 'listen', s: v.s, a: v.a, d: diff }; q.show = { ar: false, bn: false };
    q.time = LISTEN_TIME[diff]; q.audio.auto = true; q.audioOnly = true;
    return q;
  }
  EXT.listen = (src) => buildListenQ(verse(src.s, src.a), src.d || 'medium');
  function listenQuiz(diff, count) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < count && guard++ < 800) {
      const d = mixOf(diff, out.length, count), v = G.pickVerse(d), k = v.s + ':' + v.a;
      if (seen.has(k) || v.w > 24) continue;
      seen.add(k); out.push(buildListenQ(v, d));
    }
    return out;
  }

  E.S2 = { orderQuiz, numberQuiz, makkiQuiz, factsQuiz, fillAudioQuiz, listenQuiz, juzOf, JUZ_START, DISPUTED, WINDOWS, factQuestion, FACT_KINDS };
})((window.GTV = window.GTV || {}));
