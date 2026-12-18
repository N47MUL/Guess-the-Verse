/* Guess the Verse - quiz engine (pure logic, no DOM) */
(function (G) {
  'use strict';
  const { SURAHS, AR, BN, EN } = G;
  /* normalise Arabic: strip marks and unify letter shapes */
  const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g;
  const norm = (s) => s.replace(MARKS, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');

  /* ---------- helpers ---------- */
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const wc = (t) => t.split(/\s+/).filter(Boolean).length;
  const ref = (s, a) => `${s}:${a}`;
  const name = (s) => SURAHS[s - 1];

  /* ---------- verse index ---------- */
  const V = [];                 // flat list
  const byKey = new Map();      // normalised text -> Set of surahs
  const occ = new Map();        // normalised text -> number of occurrences in the whole Quran
  for (let s = 1; s <= 114; s++) {
    for (let a = 1; a <= AR[s - 1].length; a++) {
      const ar = AR[s - 1][a - 1], bn = BN[s - 1][a - 1], key = norm(ar).replace(/\s+/g, ' ');
      const v = { s, a, ar, bn, en: EN[s - 1][a - 1], w: wc(ar), key };
      V.push(v);
      occ.set(key, (occ.get(key) || 0) + 1);
      if (!byKey.has(key)) byKey.set(key, new Set());
      byKey.get(key).add(s);
    }
  }
  const verse = (s, a) => ({ s, a, ar: AR[s - 1][a - 1], bn: BN[s - 1][a - 1], en: EN[s - 1][a - 1], w: wc(AR[s - 1][a - 1]) });
  const keyOf = (ar) => norm(ar).replace(/\s+/g, ' ');
  /* a verse whose exact text occurs once in the whole Quran: what follows it is unambiguous */
  const occursOnce = (v) => occ.get(keyOf(v.ar)) === 1;
  /* a verse can be used for "which surah?" only if no other surah contains the same text */
  const uniqueToSurah = (v) => byKey.get(v.key).size === 1;
  G.VERSE_COUNT = V.length;
  G.uniqueCount = V.filter(uniqueToSurah).length;

  const EASY_S = new Set([1, 18, 36, 55, 56, 67, ...Array.from({ length: 37 }, (_, i) => 78 + i)]);
  const FAMOUS = ['2:255', '2:285', '2:286', '3:185', '24:35', '59:22', '59:23', '59:24', '17:23', '23:1', '18:1', '18:10', '36:58', '55:13', '56:1', '67:1', '1:2', '1:5', '1:6', '2:152', '2:153', '3:26', '33:56', '112:1', '94:5', '94:6', '2:186', '39:53', '13:28', '65:3',
    '2:1', '2:2', '2:45', '2:156', '2:177', '2:183', '2:195', '2:216', '2:256', '2:261', '2:286', '3:8', '3:103', '3:133', '3:139', '3:159', '3:173', '4:1', '4:36', '4:58', '4:135', '5:3', '5:8', '5:32', '6:59', '6:162', '7:23', '7:56', '7:180', '8:2', '8:46', '9:40', '9:51', '9:128', '10:62', '11:114', '12:4', '12:53', '12:86', '13:11', '14:7', '14:40', '15:9', '16:90', '16:125', '17:1', '17:9', '17:36', '17:81', '17:110', '18:46', '18:109', '19:4', '19:96', '20:14', '20:25', '20:114', '21:30', '21:87', '21:107', '22:77', '23:14', '23:115', '24:22', '24:30', '25:63', '25:74', '26:80', '27:30', '28:77', '29:45', '29:69', '30:21', '31:13', '31:18', '32:17', '33:21', '33:70', '34:28', '35:28', '36:82', '37:102', '38:29', '39:10', '39:23', '40:60', '41:34', '42:11', '42:38', '43:36', '44:3', '45:23', '46:15', '47:7', '48:29', '49:10', '49:13', '50:16', '51:56', '52:48', '53:39', '54:17', '57:3', '57:20', '58:11', '60:8', '61:4', '62:9', '63:9', '64:11', '65:2', '66:6', '68:4', '69:1', '70:5', '71:10', '72:1', '73:20', '74:1', '75:36', '76:9', '77:15', '78:1', '79:40', '80:1', '81:1', '82:6', '83:1', '84:6', '85:1', '86:1', '87:1', '88:17', '89:27', '90:4', '91:9', '92:5', '93:3', '95:4', '96:1', '97:1', '98:5', '99:7', '100:1', '101:1', '102:1', '103:1', '104:1', '105:1', '106:1', '107:1', '108:1', '109:1', '110:1', '111:1', '112:2', '113:1', '114:1'];
  const famousVerses = FAMOUS.map((k) => { const [s, a] = k.split(':').map(Number); return V.find((v) => v.s === s && v.a === a); }).filter((v) => v && uniqueToSurah(v));

  const POOLS = {};
  function buildPool(filter) { return V.filter((v) => v.w >= 3 && uniqueToSurah(v) && filter(v)); }
  POOLS.easy = buildPool((v) => EASY_S.has(v.s) && v.w <= 22).concat(famousVerses.filter((v) => v.w > 22 || true));
  POOLS.medium = buildPool((v) => v.s >= 2 && !EASY_S.has(v.s) && v.w >= 4 && v.w <= 30);
  POOLS.hard = buildPool((v) => v.s >= 2 && v.w >= 5 && v.w <= 40);
  POOLS.fast = buildPool((v) => v.w >= 3 && v.w <= 14);  // short verses for Jackpot
  const bySurah = (pool) => { const m = new Map(); pool.forEach((v) => { if (!m.has(v.s)) m.set(v.s, []); m.get(v.s).push(v); }); return m; };
  /* recently-seen verses (persisted) are avoided so back-to-back / same-session repeats are rare */
  const RK = 'gtv.recentVerses', RMAX = 400;
  let recent = []; try { recent = JSON.parse(localStorage.getItem(RK) || '[]'); } catch (e) { recent = []; }
  const markSeen = (v) => { const k = v.s + ':' + v.a, i = recent.indexOf(k); if (i >= 0) recent.splice(i, 1); recent.push(k); if (recent.length > RMAX) recent.shift(); try { localStorage.setItem(RK, JSON.stringify(recent)); } catch (e) { /* ignore */ } };
  const recency = (v) => { const i = recent.lastIndexOf(v.s + ':' + v.a); return i < 0 ? Infinity : recent.length - i; };
  /* surah weighted by sqrt(verses available) so tiny surahs don't loop on the same few verses; verse = least-recently-seen of a few random draws */
  const pickFromPool = (by) => {
    const keys = [...by.keys()], w = keys.map((k) => Math.sqrt(by.get(k).length)); let r = Math.random() * w.reduce((a, b) => a + b, 0), si = 0;
    for (; si < keys.length - 1 && (r -= w[si]) > 0; si++);
    let arr = by.get(keys[si]), best = null, bestR = -1;
    for (let t = 0; t < 4; t++) { const v = pick(arr), rr = recency(v); if (rr > bestR) { best = v; bestR = rr; } if (rr === Infinity) break; }
    if (bestR !== Infinity && bestR < 60) { /* surah mostly seen: try another one */ const o = by.get(pick(keys)), c = pick(o); if (recency(c) > bestR) best = c; }
    markSeen(best); return best;
  };
  const POOL_BY = { easy: bySurah(POOLS.easy), medium: bySurah(POOLS.medium), hard: bySurah(POOLS.hard), fast: bySurah(POOLS.fast) };

  /* ---------- timing & scoring ---------- */
  function bonusSeconds(readWords) { return Math.min(25, Math.ceil(Math.max(0, readWords - 14) / 5)); }
  function surahOptionsFor(ans, diff) {
    const a = name(ans), others = [];
    if (diff === 'easy') {
      const pool = [...EASY_S].filter((s) => s !== ans); return shuffle(pool).slice(0, 3);
    }
    if (diff === 'medium') {
      const pool = Array.from({ length: 114 }, (_, i) => i + 1).filter((s) => s !== ans); return shuffle(pool).slice(0, 3);
    }
    // hard: plausible lookalikes (similar length / same revelation type / nearby)
    const sc = SURAHS.filter((x) => x.n !== ans).map((x) => ({
      n: x.n,
      d: Math.abs(Math.log(x.count / a.count)) + (x.type === a.type ? 0 : 0.8) + Math.abs(x.n - ans) / 160 + Math.random() * 0.9,
    })).sort((p, q) => p.d - q.d);
    return sc.slice(0, 3).map((x) => x.n);
  }
  const surahOpt = (n) => { const s = name(n); return { id: n, title: s.en, arabic: s.ar }; };

  /* ---------- question builders ---------- */
  let qid = 0;
  function buildSurahQ(v, diff, opts = {}) {
    const ds = surahOptionsFor(v.s, diff);
    const options = shuffle([v.s, ...ds]).map(surahOpt);
    const time = (opts.time || 15) + bonusSeconds(v.w + (v.bn ? wc(v.bn) * 0.4 : 0));
    return {
      id: ++qid, kind: 'surah', diff, pk: 'q.surah', src: { t: 'surah', s: v.s, a: v.a, d: diff },
      verse: v, show: { ar: true, bn: true }, options, answer: options.findIndex((o) => o.id === v.s),
      time, audio: { s: v.s, a: v.a, auto: true },
    };
  }
  function pickVerse(diff) { return pickFromPool(POOL_BY[diff]); }
  G.pickVerse = pickVerse;

  /* ---- surah-specific question types ---- */
  const OV = {};
  const optionVerses = (s) => OV[s] || (OV[s] = AR[s - 1].map((_, i) => { const v = verse(s, i + 1); v.nbn = wc(v.bn); return v; }).filter((v) => v.w <= 45));
  function neighbours(s) { const o = []; for (let d = 1; d <= 6; d++) { if (s - d >= 1) o.push(s - d); if (s + d <= 114) o.push(s + d); } return o; }
  /** distractor verses: same surah first (similar length), then neighbouring surahs */
  function distractors(s, a, n, field, need) {
    const own = optionVerses(s).filter((v) => v.a !== a && (need ? need(v) : true));
    const ref0 = verse(s, a); ref0.nbn = wc(ref0.bn); const len = (v) => (field === 'bn' ? v.nbn : v.w), L = len(ref0);
    let cand = own.map((v) => ({ v, k: Math.abs(len(v) - L) + Math.random() * 3 })).sort((p, q) => p.k - q.k).map((x) => x.v).slice(0, n);
    const seen = new Set(cand.map((v) => v[field]).concat([ref0[field]]));
    const same = (x, y) => x[field] === y[field] || (field === 'bn' && x.en === y.en);
    cand = cand.filter((v, i, arr) => arr.findIndex((x) => same(x, v)) === i && !same(v, ref0));
    let guard = 0;
    for (const ns of neighbours(s)) {
      if (cand.length >= n || guard++ > 20) break;
      const extra = shuffle(optionVerses(ns).filter((v) => !seen.has(v[field]) && Math.abs(len(v) - L) <= Math.max(4, L)));
      for (const v of extra) { if (cand.length >= n) break; cand.push(v); seen.add(v[field]); }
    }
    return cand.slice(0, n);
  }
  const VOC = {};
  function vocab(s) {
    if (VOC[s]) return VOC[s];
    const seen = new Set(), out = [];
    for (const x of AR[s - 1]) for (const w of x.split(/\s+/)) { const n = norm(w); if (n.length >= 4 && !seen.has(n)) { seen.add(n); out.push({ w, n, own: true }); } }
    return (VOC[s] = out);
  }
  const TYPES = {
    /** Arabic verse -> choose its Bangla meaning */
    arToBn(s, a, diff) {
      const v = verse(s, a); if (v.w > 45) return null;
      const d = distractors(s, a, 3, 'bn'); if (d.length < 3) return null;
      const options = shuffle([{ x: v, ok: true }, ...d.map((x) => ({ x }))]);
      return { kind: 'ar2bn', pk: 'q.meaning', verse: v, show: { ar: true, bn: false }, options: options.map((o) => ({ bn: o.x.bn, en: o.x.en, m: true })), answer: options.findIndex((o) => o.ok), autoAudio: true, read: v.w + options.reduce((t, o) => t + wc(o.x.bn), 0) * 0.5 };
    },
    /** Bangla meaning -> choose the Arabic verse */
    bnToAr(s, a, diff) {
      const v = verse(s, a); if (v.w > 30) return null;
      const d = distractors(s, a, 3, 'ar', (x) => x.w <= 30); if (d.length < 3) return null;
      const options = shuffle([{ text: v.ar, s: v.s, a: v.a, ok: true }, ...d.map((x) => ({ text: x.ar, s: x.s, a: x.a }))]);
      return { kind: 'bn2ar', pk: 'q.arabic', verse: v, show: { ar: false, bn: true }, options: options.map((o) => ({ ar: o.text, ts: o.s, ta: o.a })), answer: options.findIndex((o) => o.ok), autoAudio: false, revealAr: true, read: wc(v.bn) * 0.5 + options.reduce((t, o) => t + wc(o.text), 0) * 0.6 };
    },
    /** which ayah number */
    number(s, a, diff) {
      const n = name(s).count; if (n < 4) return null;
      const v = verse(s, a);
      const near = shuffle(Array.from({ length: n }, (_, i) => i + 1).filter((x) => x !== a && Math.abs(x - a) <= Math.max(3, Math.round(n / 6))));
      let others = near.slice(0, 3);
      if (others.length < 3) others = others.concat(shuffle(Array.from({ length: n }, (_, i) => i + 1).filter((x) => x !== a && !others.includes(x)))).slice(0, 3);
      const options = shuffle([a, ...others]).map((x) => ({ num: x }));
      return { kind: 'ayah-number', pk: 'q.number', pp: { sn: s }, verse: v, show: { ar: true, bn: diff !== 'hard' || 'after' }, options, answer: options.findIndex((o) => o.num === a), autoAudio: true, read: v.w + wc(v.bn) * 0.4 };
    },
    /** complete the verse */
    complete(s, a, diff) {
      const v = verse(s, a); if (v.w < 6 || v.w > 40) return null;
      const words = v.ar.split(/\s+/), cut = Math.max(3, Math.min(words.length - 2, Math.round(words.length * 0.55)));
      const head = words.slice(0, cut).join(' '), tail = words.slice(cut).join(' ');
      const d = distractors(s, a, 6, 'ar', (x) => x.w >= 6 && x.w <= 40).map((x) => { const ww = x.ar.split(/\s+/); const c = Math.max(2, Math.min(ww.length - 2, Math.round(ww.length * 0.55))); return ww.slice(c).join(' '); }).filter((t) => t !== tail);
      const uniq = [...new Set(d)].slice(0, 3); if (uniq.length < 3) return null;
      const options = shuffle([{ text: tail, ok: true }, ...uniq.map((t) => ({ text: t }))]);
      return { kind: 'complete', pk: 'q.complete', verse: v, partial: head + ' …', show: { ar: 'partial', bn: diff === 'hard' ? 'after' : true }, options: options.map((o) => ({ ar: o.text })), answer: options.findIndex((o) => o.ok), autoAudio: false, revealAr: true, read: wc(head) + options.reduce((t, o) => t + wc(o.text), 0) * 0.6 };
    },
    /** next verse */
    next(s, a, diff) {
      if (a >= name(s).count) return null;
      const v = verse(s, a), nx = verse(s, a + 1); if (v.w > 40 || nx.w > 30) return null;
      const d = distractors(s, a + 1, 3, 'ar', (x) => x.w <= 30 && x.a !== a); if (d.length < 3) return null;
      const options = shuffle([{ text: nx.ar, s: nx.s, a: nx.a, ok: true }, ...d.map((x) => ({ text: x.ar, s: x.s, a: x.a }))]);
      return { kind: 'next', pk: 'q.next', verse: v, show: { ar: true, bn: diff === 'hard' ? 'after' : true }, options: options.map((o) => ({ ar: o.text, ts: o.s, ta: o.a })), answer: options.findIndex((o) => o.ok), autoAudio: true, read: v.w + options.reduce((t, o) => t + wc(o.text), 0) * 0.6 };
    },
    /** missing word */
    missing(s, a, diff) {
      const v = verse(s, a); if (v.w < 4 || v.w > 40) return null;
      const words = v.ar.split(/\s+/), cands = words.map((w, i) => ({ w, i, n: norm(w) })).filter((x) => x.n.length >= 4);
      if (!cands.length) return null;
      const t = pick(cands);
      const own = vocab(s), pool = own.concat(neighbours(s).slice(0, 4).flatMap(vocab)).filter((p) => p.n !== t.n && Math.abs(p.w.length - t.w.length) <= 3);
      const same = shuffle(pool.filter((p) => p.own)), rest = shuffle(pool);
      const picks = [];
      for (const p of same.concat(rest)) { if (picks.length >= 3) break; if (!picks.some((q) => q.n === p.n)) picks.push(p); }
      if (picks.length < 3) return null;
      const options = shuffle([{ text: t.w, ok: true }, ...picks.map((p) => ({ text: p.w }))]);
      const blanked = words.map((w, i) => (i === t.i ? '＿＿＿＿' : w)).join(' ');
      return { kind: 'missing', pk: 'q.missing', verse: v, partial: blanked, show: { ar: 'partial', bn: diff === 'hard' ? 'after' : true }, options: options.map((o) => ({ ar: o.text })), answer: options.findIndex((o) => o.ok), autoAudio: false, revealAr: true, read: v.w + wc(v.bn) * 0.4 };
    },
  };
  const TYPE_SETS = { easy: ['arToBn', 'bnToAr', 'missing'], medium: ['arToBn', 'bnToAr', 'number', 'complete', 'missing'], hard: ['number', 'complete', 'next', 'missing', 'arToBn'] };
  const BASE_TIME = { easy: 20, medium: 15, hard: 10 };

  /** completes a TYPES question: id, timing, audio and the "src" descriptor used by Mistake Review */
  function finishQ(q, t, s, a, diff, time, autoAudio) {
    q.id = ++qid; q.diff = diff; q.type = t;
    q.time = (time || BASE_TIME[diff]) + bonusSeconds(q.read || q.verse.w);
    q.audio = { s, a, auto: autoAudio == null ? !!q.autoAudio : autoAudio };
    q.src = { t, s, a, d: diff };
    return q;
  }
  function surahQuiz(sNum, diff, count) {
    const n = name(sNum).count;
    const order = shuffle(Array.from({ length: n }, (_, i) => i + 1));
    const used = new Set(), out = [];
    let round = 0;
    while (out.length < count && round < 4) {
      for (const a of order) {
        if (out.length >= count) break;
        for (const t of shuffle(TYPE_SETS[diff])) {
          const k = a + ':' + t; if (used.has(k)) continue;
          const q = TYPES[t](sNum, a, diff); if (!q) continue;
          used.add(k);
          out.push(finishQ(q, t, sNum, a, diff)); break;
        }
      }
      round++;
    }
    return out;
  }

  /* ---------- Match mode ---------- */
  const MATCH_ROUNDS = [
    { n: 1, count: 5, time: 20, mult: 1, mix: ['easy'] },
    { n: 2, count: 6, time: 15, mult: 1.25, mix: ['easy', 'medium', 'medium'] },
    { n: 3, count: 7, time: 15, mult: 1.5, mix: ['medium', 'medium', 'hard'] },
    { n: 4, count: 8, time: 10, mult: 2, mix: ['hard'] },
  ];
  function matchRound(r) {
    const qs = [], seen = new Set();
    while (qs.length < r.count) {
      const diff = r.mix[qs.length % r.mix.length];
      const v = pickVerse(diff); if (seen.has(v.s + ':' + v.a)) continue; seen.add(v.s + ':' + v.a);
      const q = buildSurahQ(v, diff, { time: r.time });
      q.diff = diff; qs.push(q);
    }
    return qs;
  }
  function generalQuiz(diff, count, time) {
    const qs = [], seen = new Set();
    const mixOf = (i) => (diff === 'mixed' ? (i < count * 0.35 ? 'easy' : i < count * 0.75 ? 'medium' : 'hard') : diff);
    while (qs.length < count) {
      const d = mixOf(qs.length);
      const v = pickVerse(d); const k = v.s + ':' + v.a; if (seen.has(k)) continue; seen.add(k);
      qs.push(buildSurahQ(v, d, { time }));
    }
    return qs;
  }
  /* Jackpot: infinite generator */
  function jackpotNext(i) {
    const d = i < 5 ? 'easy' : i < 12 ? pick(['easy', 'medium']) : pick(['medium', 'medium', 'hard']);
    const v = pickFromPool(POOL_BY.fast);
    const q = buildSurahQ(v, d === 'hard' ? 'hard' : d, { time: 0 });
    q.time = 0; q.jackpot = true; q.audio.auto = true; return q;
  }


  /* ---------- "Choose the next verse" quiz ----------
   * The question verse is only used when its exact text occurs ONCE in the whole Quran, so the verse that
   * follows it is unambiguous. Every option is a real verse (with its own recitation); distractors never
   * share text with the answer or the question, and are never refrains that occur more than once. */
  const NEXT_OK = (v) => occ.get(v.key) === 1;
  const OPT_MAX = 16;   // option verses stay short so four of them fit on one screen
  const nextPools = (() => {
    const base = V.filter((v, i) => {
      const n = V[i + 1];
      return v.w >= 3 && v.w <= 24 && NEXT_OK(v) && n && n.s === v.s && n.w >= 3 && n.w <= OPT_MAX && NEXT_OK(n);
    });
    return {
      easy: bySurah(base.filter((v) => EASY_S.has(v.s) && v.w <= 22)),
      medium: bySurah(base.filter((v) => v.s >= 12 && !EASY_S.has(v.s))),
      hard: bySurah(base.filter((v) => v.s >= 2)),
    };
  })();
  const NEXT_TIME = { easy: 25, medium: 20, hard: 15 };
  function buildNextQ(v, diff, time) {
    const nx = V.find((x) => x.s === v.s && x.a === v.a + 1);
    const pool = (s) => V.filter((x) => x.s === s && x.w >= 3 && x.w <= OPT_MAX && NEXT_OK(x));
    const okD = (x) => x.key !== nx.key && x.key !== v.key && x.a !== v.a && x.a !== nx.a && NEXT_OK(x);
    const L = nx.w, close = (x) => Math.abs(x.w - L) + Math.random() * 3;
    let cands = [];
    const take = (list, n) => { list.filter(okD).map((x) => ({ x, k: close(x) })).sort((p, q) => p.k - q.k).forEach(({ x }) => { if (cands.length < n && !cands.some((c) => c.key === x.key)) cands.push(x); }); };
    if (diff === 'hard') take(pool(v.s).filter((x) => Math.abs(x.a - nx.a) <= 8), 3);
    if (diff !== 'easy') take(shuffle(pool(v.s)), 3);
    if (cands.length < 3) for (const ns of shuffle(neighbours(v.s))) { if (cands.length >= 3) break; take(shuffle(pool(ns)), 3); }
    if (diff === 'easy' || cands.length < 3) {
      cands = diff === 'easy' ? [] : cands;
      let guard = 0;
      while (cands.length < 3 && guard++ < 200) { const x = pick(V); if (x.w >= 3 && x.w <= OPT_MAX && okD(x) && Math.abs(x.w - L) <= Math.max(5, L * 0.5) && x.s !== v.s && !cands.some((c) => c.key === x.key)) cands.push(x); }
    }
    if (cands.length < 3) return null;
    const mk = (x, ok) => ({ ar: x.ar, bn: x.bn, en: x.en, s: x.s, a: x.a, ok });
    const options = shuffle([mk(nx, true), ...cands.slice(0, 3).map((x) => mk(x, false))]);
    const read = v.w + options.reduce((t, o) => t + wc(o.ar), 0) * 0.5;
    return {
      id: ++qid, kind: 'nextverse', diff, pk: 'q.nextverse', src: { t: 'next', s: v.s, a: v.a, d: diff }, verse: v, show: { ar: true, bn: true }, options,
      answer: options.findIndex((o) => o.ok), autoAudio: true, optAudio: true, read,
      time: (time || NEXT_TIME[diff]) + bonusSeconds(read), audio: { s: v.s, a: v.a, auto: true },
    };
  }
  function nextVerseQuiz(diff, count, time) {
    const qs = [], seen = new Set();
    const mixOf = (i) => (diff === 'mixed' ? (i < count * 0.35 ? 'easy' : i < count * 0.75 ? 'medium' : 'hard') : diff);
    let guard = 0;
    while (qs.length < count && guard++ < 500) {
      const d = mixOf(qs.length), v = pickFromPool(nextPools[d]), k = v.s + ':' + v.a;
      if (seen.has(k)) continue;
      const q = buildNextQ(v, d, time); if (!q) continue;
      seen.add(k); qs.push(q);
    }
    return qs;
  }
  G.nextPoolSizes = () => Object.fromEntries(Object.entries(nextPools).map(([k, m]) => [k, [...m.values()].reduce((t, a) => t + a.length, 0)]));

  /* ---------- seeded randomness (Daily Challenge: same questions for everyone on a date) ---------- */
  function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function withSeed(seedStr, fn) {
    const orig = Math.random; let a = hashStr(seedStr);
    Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { return fn(); } finally { Math.random = orig; }
  }

  /* ---------- Complete the Verse (missing word / second half), across the whole Quran ---------- */
  const COMPLETE_POOL = (d) => POOL_BY[d === 'easy' ? 'easy' : d === 'hard' ? 'hard' : 'medium'];
  function completeOne(diff, kind, time) {
    for (let i = 0; i < 300; i++) {
      const v = pickFromPool(COMPLETE_POOL(diff));
      const t = kind === 'word' ? 'missing' : kind === 'half' ? 'complete' : pick(['missing', 'complete']);
      const q = TYPES[t](v.s, v.a, diff);
      if (q) return finishQ(q, t, v.s, v.a, diff, time, diff === 'easy');   // easy: recitation plays automatically
    }
    return null;
  }
  function completeQuiz(diff, count, kind, time) {
    const qs = [], seen = new Set();
    const mixOf = (i) => (diff === 'mixed' ? (i < count * 0.35 ? 'easy' : i < count * 0.75 ? 'medium' : 'hard') : diff);
    let guard = 0;
    while (qs.length < count && guard++ < 400) {
      const q = completeOne(mixOf(qs.length), kind, time); if (!q) continue;
      const k = q.verse.s + ':' + q.verse.a; if (seen.has(k)) continue; seen.add(k); qs.push(q);
    }
    return qs;
  }

  /* ---------- Daily Challenge: one fixed mixed set per date, drawn from every question type in the app ---------- */
  const DAILY_PLAN = [   // [kind, icon] in play order, easy to hard; labels are i18n keys "daily.k.<kind>"
    ['surah', 'target'], ['missing', 'puzzle'], ['fillaudio', 'headphones'], ['makki', 'globe'], ['facts', 'bulb'],
    ['order', 'shuffle'], ['vnum', 'hash'], ['next', 'next'], ['listen', 'speaker'], ['complete', 'puzzle'],
  ];
  function dailyQuiz(dateStr) {
    return withSeed('gtv-daily-' + dateStr, () => {
      const S2 = (G.ENGINE && G.ENGINE.S2) || {}, out = [], seen = new Set();
      const makers = {
        surah: () => generalQuiz('easy', 1, 20)[0],
        missing: () => completeOne('easy', 'word', 20),
        fillaudio: () => S2.fillAudioQuiz && S2.fillAudioQuiz('easy', 1)[0],
        makki: () => S2.makkiQuiz && S2.makkiQuiz('easy', 1)[0],
        facts: () => S2.factsQuiz && S2.factsQuiz('medium', 1)[0],
        order: () => S2.orderQuiz && S2.orderQuiz('easy', 1)[0],
        vnum: () => S2.numberQuiz && S2.numberQuiz('medium', 1)[0],
        next: () => nextVerseQuiz('medium', 1, 22)[0],
        listen: () => S2.listenQuiz && S2.listenQuiz('medium', 1)[0],
        complete: () => completeOne('hard', 'half', 18),
      };
      DAILY_PLAN.forEach(([kind]) => {
        for (let i = 0; i < 25; i++) {
          let q = null; try { q = makers[kind](); } catch (e) { q = null; }
          const k = q && q.verse && q.verse.s + ':' + q.verse.a;
          if (q && !seen.has(k)) { seen.add(k); q.daily = true; q.dkind = kind; out.push(q); return; }
        }
      });
      return out;
    });
  }

  /* ---------- rebuild a question from its "src" descriptor (Mistake Review) ---------- */
  const EXT = {};   // extra question types register { rebuild(src) } here (js/engine2.js)
  function rebuild(src) {
    try {
      if (EXT[src.t]) return EXT[src.t](src);
      if (src.t === 'surah') return buildSurahQ(verse(src.s, src.a), src.d || 'medium', { time: 18 });
      if (src.t === 'next') { const v = V.find((x) => x.s === src.s && x.a === src.a); return v ? buildNextQ(v, src.d || 'medium', 22) : null; }
      if (TYPES[src.t]) { const q = TYPES[src.t](src.s, src.a, src.d || 'medium'); return q ? finishQ(q, src.t, src.s, src.a, src.d || 'medium', 0, false) : null; }
    } catch (e) { /* fall through */ }
    return null;
  }

  /* ---------- scoring ---------- */
  function score(q, timeLeft, streak, mult = 1, helped) {
    const frac = q.time ? Math.min(1, Math.max(0, timeLeft / q.time)) : 0;
    const base = 100, speed = Math.round(50 * frac), streakB = streak >= 2 ? Math.min(50, (streak - 1) * 10) : 0;
    return Math.round((base + speed + streakB) * mult * (helped === true ? 0.5 : helped || 1));
  }

  G.ENGINE = { V, name, verse, ref, shuffle, pick, rnd, wc, surahOpt, surahQuiz, matchRound, MATCH_ROUNDS, generalQuiz, nextVerseQuiz, jackpotNext, score, BASE_TIME, completeQuiz, dailyQuiz, DAILY_PLAN, rebuild, withSeed, buildNextQ, POOLS, uniqueToSurah, buildSurahQ, TYPES, TYPE_SETS, EASY_S, EXT, finishQ, occursOnce, bonusSeconds, nextId: () => ++qid, norm, pickFromPool, POOL_BY, neighbours };
})((window.GTV = window.GTV || {}));
