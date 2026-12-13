/* Plays every game mode to the very end (last question -> Next/finish -> results) in a real browser.
 * Catches page errors, stuck buttons and modes that cannot reach their results screen.
 *   Run:  node tools/playthrough.js            (needs Playwright: npm i -D playwright)
 *   Opts: --lang=en|bn   --viewport=desktop|mobile   (default: all four combinations)
 * Exit code is 1 if any mode fails. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1];

/* route -> how to start. Every mode of the app is listed here. */
const MODES = [
  ['#/daily'], ['#/general'], ['#/next'], ['#/match'], ['#/surah', { pickTile: true }], ['#/complete'],
  ['#/order'], ['#/vnum'], ['#/makki'], ['#/facts'], ['#/fillaudio'], ['#/listen'],
  ['#/juz'], ['#/memo'], ['#/duel'], ['#/kids'], ['#/review', { optional: true }],
];

/* one decision per tick, in priority order, until the results screen shows up */
async function step(p) {
  return p.evaluate(() => {
    const vis = (e) => e && !e.disabled && e.offsetParent !== null;
    const $ = (s) => [...document.querySelectorAll(s)].find(vis);
    if (document.querySelector('.results')) return 'done';
    let e;
    if ((e = $('[data-next]'))) { e.click(); return 'next'; }
    if ((e = $('[data-go]'))) { e.click(); return 'go'; }
    if ((e = $('[data-check]:not([disabled])'))) { e.click(); return 'memo-check'; }
    if ((e = $('[data-ord-check]'))) { e.click(); return 'order-check'; }
    if ((e = $('.wchip'))) { e.click(); return 'memo-chip'; }
    const cards = [...document.querySelectorAll('.ord-card')];
    if (cards.length && cards.every((c) => !c.disabled)) {
      const pos = cards.map((c) => ({ c, a: +c.closest('.ord-item').querySelector('[data-pa]').dataset.pa })).sort((x, y) => x.a - y.a);
      if (!cards.some((c) => c.classList.contains('sel'))) { pos.forEach((x) => x.c.click()); return 'order-fill'; }
    }
    if ((e = $('.opt'))) { e.click(); return 'answer'; }
    return 'wait';
  });
}

async function play(browser, base, [route, o = {}], vp, lang) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' }), p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.addInitScript((l) => { try { if (!localStorage.getItem('gtv.lang')) localStorage.setItem('gtv.lang', l); } catch (e) { /* ignore */ } }, lang);
  await p.goto(base + route); await p.waitForSelector('#app *');
  if (lang === 'bn') await p.click('#lang button[data-lang=bn]');
  if (o.pickTile) { await p.waitForSelector('.surah-tile'); await p.click('.surah-tile'); }
  if (!(await p.$('#go'))) { await ctx.close(); return o.optional ? { skipped: true } : { error: 'no start button' }; }
  await p.click('#go', { force: true });
  let last = '', stuck = 0, n = 0, nexts = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 60000) {
    const r = await step(p); n++;
    if (r === 'done') break;
    if (r === 'next') nexts++;
    stuck = r === 'wait' ? stuck + 1 : 0;
    if (stuck > 40) { await ctx.close(); return { error: `stuck after ${nexts} Next clicks (last action: ${last})`, errors }; }
    last = r; await p.waitForTimeout(r === 'wait' ? 100 : 30);
  }
  const finished = !!(await p.$('.results'));
  await ctx.close();
  return finished && !errors.length ? { ok: true, nexts } : { error: finished ? 'page errors' : 'never reached results', errors };
}

(async () => {
  const srv = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }).listen(0);
  const base = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  const vps = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 760 } };
  const vlist = arg('viewport') ? [arg('viewport')] : Object.keys(vps), llist = arg('lang') ? [arg('lang')] : ['en', 'bn'];
  let fails = 0;
  for (const v of vlist) for (const l of llist) for (const m of MODES) {
    const r = await play(browser, base, m, vps[v], l);
    const tag = `${v}/${l} ${m[0]}`;
    if (r.ok) console.log(`ok    ${tag} (${r.nexts} Next clicks)`);
    else if (r.skipped) console.log(`skip  ${tag}`);
    else { fails++; console.log(`FAIL  ${tag}: ${r.error} ${[...new Set(r.errors || [])].slice(0, 3).join(' | ')}`); }
  }
  await browser.close(); srv.close();
  console.log(fails ? `\n${fails} mode run(s) failed` : '\nAll modes play through to the results screen.');
  process.exit(fails ? 1 : 0);
})();
