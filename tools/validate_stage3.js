/* Validates the Stage 3 logic against the bundled Quran text. Run: node tools/validate_stage3.js [path/to/quran-uthmani.json]
 * With the optional Al-Quran Cloud file (https://api.alquran.cloud/v1/quran/quran-uthmani) every verse's Juz is compared one by one. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { localStorage: { getItem() { return null; }, setItem() {} }, document: { documentElement: {}, querySelector() { return null; } }, console };
ctx.window = ctx; vm.createContext(ctx);
['data/surahs.js', 'data/arabic.js', 'data/bangla.js', 'data/english.js', 'data/juz.js', 'js/i18n.js', 'js/engine.js', 'js/engine2.js', 'js/engine3.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }));
const G = ctx.GTV, E = G.ENGINE, S3 = E.S3; let errs = 0, checked = 0;
const bad = (m) => { errs++; if (errs < 30) console.log('FAIL', m); };
const ok = (c, m) => { checked++; if (!c) bad(m); };
/* ---- Juz mapping ---- */
const COUNTS = [148, 111, 126, 131, 124, 110, 149, 142, 159, 127, 151, 170, 154, 227, 185, 269, 190, 202, 339, 171, 178, 169, 357, 175, 246, 195, 399, 137, 431, 564];   // verses per Juz, Al-Quran Cloud
ok(S3.JUZ_START.length === 30 && S3.JUZ_START[0].join() === '1,1', '30 Juz starting at 1:1');
let total = 0; const seen = new Set();
for (let j = 1; j <= 30; j++) {
  const vs = S3.juzVerses(j); total += vs.length;
  ok(vs.length === COUNTS[j - 1], `Juz ${j} has ${COUNTS[j - 1]} verses (got ${vs.length})`);
  vs.forEach(([s, a]) => { ok(a >= 1 && a <= G.SURAHS[s - 1].count, `verse exists ${s}:${a}`); ok(S3.juzOf(s, a) === j, `juzOf ${s}:${a}`); ok(!seen.has(s + ':' + a), `no duplicates ${s}:${a}`); seen.add(s + ':' + a); });
}
ok(total === 6236 && seen.size === 6236 && E.V.length === 6236, 'Juz cover every verse exactly once');
E.S2 && ok(E.S2.JUZ_START.join('|') === S3.JUZ_START.join('|'), 'Stage 2 and Stage 3 Juz tables agree');
if (process.argv[2]) {
  const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).data.surahs; let n = 0;
  d.forEach((s) => s.ayahs.forEach((a) => { n++; ok(S3.juzOf(s.number, a.numberInSurah) === a.juz, `API juz ${s.number}:${a.numberInSurah}`); }));
  ok(n === 6236, 'API file has 6236 verses'); console.log('compared with API file:', n, 'verses');
}
/* ---- Juz quizzes ---- */
const checkQ = (q, label) => {
  ok(q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length, `${label}: answer index`);
  const keys = q.options.map((o) => JSON.stringify(o.title ? [o.title] : o.ar != null ? [o.ar] : o.num != null ? [o.num] : [o.bn, o.en]));
  ok(new Set(keys).size === keys.length, `${label}: options distinct`);
  ok(G.AR[q.verse.s - 1][q.verse.a - 1] === q.verse.ar, `${label}: verse text matches`);
};
for (let j = 1; j <= 30; j++) ['easy', 'medium', 'hard', 'mixed'].forEach((d) => {
  const qs = S3.juzQuiz(j, d, 10); ok(qs.length === 10, `Juz ${j} ${d}: 10 questions (got ${qs.length})`);
  qs.forEach((q) => { ok(S3.juzOf(q.verse.s, q.verse.a) === j, `Juz ${j}: question verse ${q.verse.s}:${q.verse.a} belongs to the Juz`); checkQ(q, `juz${j}/${d}`); });
});
/* ---- Kids ---- */
for (let r = 0; r < 60; r++) S3.kidsQuiz(10).forEach((q) => {
  ok(S3.KIDS_SURAHS.includes(q.verse.s), 'kids: Juz Amma short surahs only'); ok(q.verse.w <= 14, 'kids: short verse'); checkQ(q, 'kids');
  if (q.options[0].title) ok(q.options.every((o) => S3.KIDS_SURAHS.includes(o.id)), 'kids: surah options stay in the kids list');
});
ok(S3.kidsQuiz(10).length === 10, 'kids: 10 questions');
/* ---- Memorisation ---- */
for (let r = 0; r < 400; r++) {
  const lv = ['easy', 'medium', 'hard'][r % 3], sc = r % 2 ? 'amma' : 100 + (r % 15), items = S3.memSet(sc, lv, 5);
  const elig = E.V.filter((v) => (sc === 'amma' ? v.s >= 78 : v.s === sc) && S3.memEligible(v, lv)).length;
  ok(items.length === Math.min(5, elig), `mem ${lv} ${sc}: ${Math.min(5, elig)} items (got ${items.length})`);
  items.forEach((it) => {
    const right = it.hidden.map((i) => it.words[i]);
    ok(it.words.join(' ') === G.AR[it.s - 1][it.a - 1].split(/\s+/).filter(Boolean).join(' '), 'mem: words are the bundled verse');
    ok(S3.memCheck(it, right).every(Boolean), 'mem: correct words pass'); ok(!S3.memCheck(it, right.map(() => null)).some(Boolean), 'mem: empty fails');
    ok(it.chips.filter((c) => !c.decoy).length === it.hidden.length && it.chips.length > it.hidden.length, 'mem: chips = hidden words + decoys');
    const hn = it.hidden.map((i) => E.norm(it.words[i]));
    ok(it.chips.filter((c) => c.decoy).every((c) => !hn.includes(E.norm(c.w))), 'mem: decoys never equal a hidden word');
    ok(it.hidden.length === (lv === 'easy' ? 1 : lv === 'medium' ? Math.min(3, it.words.length - 1) : Math.ceil(it.words.length / 2)), 'mem: hidden count by level');
  });
}
console.log(errs ? `${errs} FAILED of ${checked} checks` : `All ${checked} checks passed`); process.exit(errs ? 1 : 0);
