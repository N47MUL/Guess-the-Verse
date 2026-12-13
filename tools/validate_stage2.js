/* Validates every Stage 2 question generator against the bundled Quran text. Run: node tools/validate_stage2.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { window: {}, localStorage: { getItem() { return null; }, setItem() {} }, document: { documentElement: {}, querySelector() { return null; } }, console };
ctx.window = ctx; vm.createContext(ctx);
['data/surahs.js', 'data/arabic.js', 'data/bangla.js', 'data/english.js', 'js/i18n.js', 'js/engine.js', 'js/engine2.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }));
const G = ctx.GTV, E = G.ENGINE, S2 = E.S2; let errs = 0, checked = 0;
const bad = (m) => { errs++; if (errs < 30) console.log('FAIL', m); };
const ok = (c, m) => { checked++; if (!c) bad(m); };
/* source data */
ok(E.V.length === 6236, 'verse count 6236');
G.SURAHS.forEach((s) => { ok(G.AR[s.n - 1].length === s.count, `count surah ${s.n}`); ok(G.ENS[s.n - 1] && s.bn, `meaning ${s.n}`); });
ok(G.SURAHS.filter((s) => s.type === 'meccan').length === 86 && G.SURAHS.filter((s) => s.type === 'medinan').length === 28, 'meccan/medinan totals 86/28');
/* juz: known anchors */
const J = S2.juzOf; [[1, 1, 1], [2, 1, 1], [3, 1, 3], [4, 1, 4], [9, 1, 10], [18, 1, 15], [36, 1, 22], [67, 1, 29], [78, 1, 30], [114, 1, 30], [2, 142, 2], [2, 253, 3], [30 > 0 ? 78 : 0, 40, 30]].forEach(([s, a, j]) => ok(J(s, a) === j, `juz ${s}:${a} = ${j}, got ${J(s, a)}`));
ok(S2.JUZ_START.length === 30, '30 juz');
/* order */
['easy', 'medium', 'hard'].forEach((d) => ok(S2.WINDOWS[d].length > 40, `order windows ${d}: ${S2.WINDOWS[d].length}`));
for (let r = 0; r < 300; r++) {
  const d = ['easy', 'medium', 'hard'][r % 3];
  E.S2.orderQuiz(d, 5).forEach((q) => {
    ok(q.items.length === 4 && new Set(q.items.map((x) => x.ar)).size === 4, 'order: 4 distinct verses');
    const sorted = q.items.slice().sort((a, b) => a.pos - b.pos);
    sorted.forEach((x, i) => { ok(x.a === sorted[0].a + i && x.s === sorted[0].s, 'order: consecutive'); ok(G.AR[x.s - 1][x.a - 1] === x.ar, 'order: text matches'); ok(E.occursOnce(E.V.find((v) => v.s === x.s && v.a === x.a)), 'order: unique text'); });
    ok(!q.items.every((x, k) => x.pos === k), 'order: shuffled');
    ok(q.time > 0 && E.rebuild(q.src), 'order rebuild');
  });
}
/* number */
for (let r = 0; r < 100; r++) E.S2.numberQuiz('mixed', 10).forEach((q) => { const o = q.options; ok(o.length === 4 && new Set(o.map((x) => x.num)).size === 4, 'number: distinct options'); ok(o[q.answer].num === q.verse.a, 'number: answer'); ok(o.every((x) => x.num >= 1 && x.num <= G.SURAHS[q.verse.s - 1].count), 'number: in range'); });
/* makki */
for (let r = 0; r < 50; r++) E.S2.makkiQuiz('mixed', 20).forEach((q) => { ok(!S2.DISPUTED.has(q.src.s), 'makki: not disputed'); ok(q.options[q.answer].id === G.SURAHS[q.src.s - 1].type, 'makki: answer'); ok(q.options.length === 2, 'makki 2 options'); });
/* facts */
for (let r = 0; r < 100; r++) E.S2.factsQuiz('mixed', 15).forEach((q) => {
  const s = q.src.s, sur = G.SURAHS[s - 1], o = q.options;
  ok(o.length === 4 && new Set(o.map((x) => x.tx.en)).size === 4 && new Set(o.map((x) => x.tx.bn)).size === 4, `fact ${q.fact} distinct options (${s})`);
  const a = o[q.answer];
  if (q.fact === 'count') ok(a.v === G.AR[s - 1].length && o.every((x) => x.v >= 3), `count ${s}`);
  if (q.fact === 'juz') ok(a.v === J(s, 1), `juz ${s}`);
  if (q.fact === 'meaning') ok(a.tx.en === G.ENS[s - 1] && a.tx.bn === sur.bn, `meaning ${s}`);
  ok(E.rebuild(q.src), 'fact rebuild');
});
/* fill word / listen */
for (let r = 0; r < 60; r++) {
  E.S2.fillAudioQuiz('mixed', 10).forEach((q) => { ok(q.options.length === 4 && new Set(q.options.map((x) => x.ar)).size === 4, 'fill: distinct'); ok(q.verse.ar.split(' ').some((w) => w === q.options[q.answer].ar), 'fill: answer is a word of the verse'); ok(q.partial.includes('＿'), 'fill blank'); ok(q.partial.split(' ').filter((w) => w.includes('＿')).length === 1 && q.partial.split(' ').length === q.verse.ar.split(' ').length, 'fill: exactly one word blanked'); ok(q.audio.auto, 'fill audio'); });
  E.S2.listenQuiz('mixed', 10).forEach((q) => { ok(E.uniqueToSurah(E.V.find((v) => v.s === q.verse.s && v.a === q.verse.a)), 'listen: verse unique to its surah'); ok(q.options[q.answer].id === q.verse.s && new Set(q.options.map((x) => x.id)).size === 4, 'listen options'); ok(!q.show.ar && !q.show.bn && q.audio.auto, 'listen audio only'); ok(E.rebuild(q.src), 'listen rebuild'); });
}
console.log(errs ? `${errs} FAILED of ${checked}` : `All ${checked} checks passed`); process.exit(errs ? 1 : 0);
