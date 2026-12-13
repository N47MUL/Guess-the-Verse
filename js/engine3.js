/* Guess the Verse - Stage 3 logic (pure, no DOM): Juz mapping and Juz quizzes, Kids Mode questions, Memorisation Test items.
 * Juz data: data/juz.js (Al-Quran Cloud, checked by tools/validate_stage3.js). Built on GTV.ENGINE. */
(function (G) {
  'use strict';
  const E = G.ENGINE, { V, shuffle, pick, norm, finishQ, buildSurahQ, surahOpt, uniqueToSurah, TYPES, TYPE_SETS } = E;
  const JUZ_START = G.JUZ_START, SURAHS = G.SURAHS;
  const cmp = (s, a, x) => (s !== x[0] ? s - x[0] : a - x[1]);
  const juzOf = (s, a) => { let j = 1; JUZ_START.forEach((st, i) => { if (cmp(s, a, st) >= 0) j = i + 1; }); return j; };
  /** every verse of a Juz as [surah, ayah] pairs, in order */
  function juzVerses(j) {
    const out = [], end = JUZ_START[j] || [115, 1];
    for (let s = JUZ_START[j - 1][0]; s <= 114 && s <= end[0]; s++) {
      for (let a = (s === JUZ_START[j - 1][0] ? JUZ_START[j - 1][1] : 1); a <= SURAHS[s - 1].count; a++) { if (s === end[0] && a >= end[1]) break; out.push([s, a]); }
    }
    return out;
  }
  /** first and last verse of a Juz */
  function juzRange(j) { const v = juzVerses(j); return { from: v[0], to: v[v.length - 1], count: v.length }; }

  /* ---------- Juz Mode: the usual question types, restricted to the verses of one Juz ---------- */
  const JUZ_TYPES = { easy: ['arToBn', 'bnToAr', 'missing', 'surah'], medium: ['arToBn', 'bnToAr', 'number', 'complete', 'missing', 'surah'], hard: ['number', 'complete', 'next', 'missing', 'arToBn', 'surah'] };
  function makeQ(t, s, a, diff) {
    if (t === 'surah') {
      const v = V.find((x) => x.s === s && x.a === a); if (!v || v.w < 3 || !uniqueToSurah(v)) return null;
      return buildSurahQ(v, diff);
    }
    const q = TYPES[t](s, a, diff); return q ? finishQ(q, t, s, a, diff) : null;
  }
  function juzQuiz(j, diff, count) {
    const verses = shuffle(juzVerses(j)), out = [], used = new Set();
    for (let round = 0; round < 6 && out.length < count; round++) {
      for (const [s, a] of verses) {
        if (out.length >= count) break;
        const d = diff === 'mixed' ? (out.length < count * 0.35 ? 'easy' : out.length < count * 0.75 ? 'medium' : 'hard') : diff;
        for (const t of shuffle(JUZ_TYPES[d])) {
          const k = `${s}:${a}:${t}`; if (used.has(k)) continue;
          const q = makeQ(t, s, a, d); if (!q) continue;
          used.add(k); out.push(q); break;
        }
      }
    }
    return out;
  }

  /* ---------- Kids Mode: short Juz Amma Surahs only, easy question types, no timers ---------- */
  const KIDS_SURAHS = Array.from({ length: 15 }, (_, i) => 100 + i);   // 100..114
  const KIDS_TYPES = ['arToBn', 'bnToAr', 'missing', 'surah'];
  function kidsSurahQ(v) {
    const q = buildSurahQ(v, 'easy'), others = shuffle(KIDS_SURAHS.filter((x) => x !== v.s)).slice(0, 3);
    q.options = shuffle([v.s, ...others]).map(surahOpt); q.answer = q.options.findIndex((o) => o.id === v.s); q.kids = true; return q;
  }
  function kidsQuiz(count) {
    const pool = shuffle(V.filter((v) => KIDS_SURAHS.includes(v.s) && v.w >= 3 && v.w <= 14)), out = [], used = new Set();
    for (let round = 0; round < 6 && out.length < count; round++) {
      for (const v of pool) {
        if (out.length >= count) break;
        for (const t of shuffle(KIDS_TYPES)) {
          const k = `${v.s}:${v.a}:${t}`; if (used.has(k)) continue;
          let q = null;
          if (t === 'surah') { if (uniqueToSurah(v)) q = kidsSurahQ(v); } else { q = TYPES[t](v.s, v.a, 'easy'); if (q) finishQ(q, t, v.s, v.a, 'easy'); }
          if (!q) continue;
          q.time = 60; q.pk = 'k' + q.pk; used.add(k); out.push(q); break;
        }
      }
    }
    return out;
  }

  /* ---------- Memorisation Test: hide words of a verse; the player refills them from word chips ---------- */
  const MEM_LEVELS = { easy: { min: 4, max: 14 }, medium: { min: 5, max: 22 }, hard: { min: 6, max: 30 } };
  const hideCount = (level, n) => (level === 'easy' ? 1 : level === 'medium' ? Math.min(3, n - 1) : Math.ceil(n / 2));
  /** @returns {{s,a,words:string[],hidden:number[],chips:{w:string,decoy?:boolean}[],verse}} */
  function memItem(s, a, level) {
    const v = E.verse(s, a), words = v.ar.split(/\s+/).filter(Boolean), n = words.length, k = hideCount(level, n);
    let idx = shuffle(words.map((_, i) => i)).slice(0, k).sort((p, q) => p - q);
    if (level === 'hard') { const start = Math.floor(Math.random() * (n - k + 1)); idx = Array.from({ length: k }, (_, i) => start + i); }   // hard: one continuous run (a "line")
    const hiddenN = new Set(idx.map((i) => norm(words[i])));
    const decoyPool = shuffle(V.filter((x) => x.s === s && x.a !== a).flatMap((x) => x.ar.split(/\s+/)).filter((w) => norm(w).length >= 2 && !hiddenN.has(norm(w)) && !words.some((o) => norm(o) === norm(w))));
    const decoys = []; for (const w of decoyPool) { if (decoys.length >= (level === 'easy' ? 3 : 2)) break; if (!decoys.some((d) => norm(d) === norm(w))) decoys.push(w); }
    const chips = shuffle([...idx.map((i) => ({ w: words[i] })), ...decoys.map((w) => ({ w, decoy: true }))]);
    return { s, a, words, hidden: idx, chips, verse: v, level };
  }
  const memEligible = (v, level) => v.w >= MEM_LEVELS[level].min && v.w <= MEM_LEVELS[level].max;
  /** scope: 'amma' | surah number. due: array of [s,a] weak verses to put first. */
  function memSet(scope, level, count, due) {
    const items = [], seen = new Set();
    (due || []).forEach(([s, a]) => { if (items.length < count && E.verse(s, a).w >= 2) { seen.add(`${s}:${a}`); items.push(memItem(s, a, level)); } });
    const pool = shuffle(V.filter((v) => scope != null && (scope === 'amma' ? v.s >= 78 : v.s === +scope) && memEligible(v, level) && !seen.has(`${v.s}:${v.a}`)));
    for (const v of pool) { if (items.length >= count) break; items.push(memItem(v.s, v.a, level)); }
    return items;
  }
  /** does a list of chosen words (one per hidden slot, in order) match the hidden words? */
  const memCheck = (item, chosen) => item.hidden.map((i, k) => chosen[k] != null && norm(chosen[k]) === norm(item.words[i]));

  /* ---------- Duel Mode: surah-guess questions with no timer ---------- */
  function duelQuiz(diff, count) { const qs = E.generalQuiz(diff, count, 0); qs.forEach((q) => { q.time = 0; }); return qs; }

  E.S3 = { JUZ_START, juzOf, juzVerses, juzRange, juzQuiz, KIDS_SURAHS, kidsQuiz, MEM_LEVELS, memItem, memSet, memCheck, memEligible, duelQuiz };
})((window.GTV = window.GTV || {}));
