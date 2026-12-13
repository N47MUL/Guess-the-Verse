/* Guess the Verse - optional login (name + password) with progress sync through Supabase.
 * No SDK: plain fetch calls to the gtv_* database functions created by supabase/setup.sql.
 * Guests are unaffected. When logged in, GTV.PROG is merged with the account on login and pushed after changes. */
(function (G) {
  'use strict';
  const { PROG: PR, I18N, UI } = G;
  const { T, N, $, $$, h, esc, ic, modal, toast } = UI;
  const cfg = G.GTV_CONFIG || window.GTV_CONFIG || {};
  const BASE = String(cfg.SUPABASE_URL || '').replace(/\/+$/, ''), KEY = String(cfg.SUPABASE_ANON_KEY || '');
  const enabled = /^https:\/\/.+/.test(BASE) && KEY.length > 10;
  const AK = 'gtv.acct';

  /* ---------- strings ---------- */
  I18N.extend('en', {
    'acc.title': 'Account', 'acc.guest': 'Playing as a guest. Log in to save your progress online and continue on any device.',
    'acc.login': 'Log in', 'acc.signup': 'Sign up', 'acc.logout': 'Log out', 'acc.sync': 'Sync now', 'acc.as': 'Logged in as {n}',
    'acc.name': 'Name', 'acc.pass': 'Password', 'acc.show': 'Show password', 'acc.hide': 'Hide password', 'acc.guestgo': 'Keep playing as guest',
    'acc.login.t': 'Log in', 'acc.signup.t': 'Create an account', 'acc.login.s': 'Use your name and password to load your saved progress.',
    'acc.signup.s': 'Pick any name and password. Your progress on this device is saved to the account.', 'acc.to.signup': 'New here? Sign up', 'acc.to.login': 'Already have an account? Log in',
    'acc.warn': 'There is no password reset, so remember your password.',
    'acc.err.name': 'Please enter a name.', 'acc.err.taken': 'This name is already taken. Try another one.', 'acc.err.login': 'Wrong name or password.',
    'acc.err.net': 'Could not reach the server. Check your internet and try again.', 'acc.err.big': 'Your progress is too large to save.', 'acc.err.other': 'Something went wrong. Please try again.',
    'acc.ok.login': 'Welcome back, {n}!', 'acc.ok.signup': 'Account created. Your progress is saved.', 'acc.out': 'Logged out.',
    'acc.st.syncing': 'Syncing…', 'acc.st.ok': 'Saved online', 'acc.st.off': 'Offline. Will retry', 'acc.st.expired': 'Session expired. Please log in again.',
    'acc.out.t': 'Log out?', 'acc.out.s': 'Your progress is safe in your account. It will be cleared from this device so the next player starts fresh.', 'acc.out.fail': 'Your latest progress could not be saved online yet. Logging out now would lose it.', 'acc.out.force': 'Log out anyway',
    'acc.merge': 'Your guest progress was combined with your account.', 'acc.home': 'Log in to save progress', 'acc.btn.aria': 'Account',
  });
  I18N.extend('bn', {
    'acc.title': 'অ্যাকাউন্ট', 'acc.guest': 'আপনি গেস্ট হিসেবে খেলছেন। লগইন করলে অগ্রগতি অনলাইনে জমা থাকবে এবং যেকোনো ডিভাইসে চালিয়ে যেতে পারবেন।',
    'acc.login': 'লগইন', 'acc.signup': 'সাইন আপ', 'acc.logout': 'লগআউট', 'acc.sync': 'এখনই সিঙ্ক করুন', 'acc.as': '{n} হিসেবে লগইন করা আছে',
    'acc.name': 'নাম', 'acc.pass': 'পাসওয়ার্ড', 'acc.show': 'পাসওয়ার্ড দেখান', 'acc.hide': 'পাসওয়ার্ড লুকান', 'acc.guestgo': 'গেস্ট হিসেবেই খেলুন',
    'acc.login.t': 'লগইন', 'acc.signup.t': 'অ্যাকাউন্ট তৈরি করুন', 'acc.login.s': 'আপনার নাম ও পাসওয়ার্ড দিয়ে সংরক্ষিত অগ্রগতি ফিরিয়ে আনুন।',
    'acc.signup.s': 'যেকোনো নাম ও পাসওয়ার্ড বেছে নিন। এই ডিভাইসের অগ্রগতি অ্যাকাউন্টে জমা হবে।', 'acc.to.signup': 'নতুন? সাইন আপ করুন', 'acc.to.login': 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    'acc.warn': 'পাসওয়ার্ড রিসেটের ব্যবস্থা নেই, তাই পাসওয়ার্ডটি মনে রাখুন।',
    'acc.err.name': 'একটি নাম লিখুন।', 'acc.err.taken': 'এই নামটি আগেই নেওয়া হয়েছে। অন্য একটি নাম দিন।', 'acc.err.login': 'নাম বা পাসওয়ার্ড ভুল।',
    'acc.err.net': 'সার্ভারে পৌঁছানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।', 'acc.err.big': 'অগ্রগতির তথ্য সংরক্ষণের জন্য অনেক বড়।', 'acc.err.other': 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।',
    'acc.ok.login': 'স্বাগতম, {n}!', 'acc.ok.signup': 'অ্যাকাউন্ট তৈরি হয়েছে। আপনার অগ্রগতি জমা হলো।', 'acc.out': 'লগআউট হয়েছে।',
    'acc.st.syncing': 'সিঙ্ক হচ্ছে…', 'acc.st.ok': 'অনলাইনে জমা আছে', 'acc.st.off': 'অফলাইন। আবার চেষ্টা হবে', 'acc.st.expired': 'সেশন শেষ হয়েছে। আবার লগইন করুন।',
    'acc.out.t': 'লগআউট করবেন?', 'acc.out.s': 'আপনার অগ্রগতি অ্যাকাউন্টে নিরাপদ আছে। পরের খেলোয়াড় যেন নতুন করে শুরু করে, তাই এই ডিভাইস থেকে তা মুছে যাবে।', 'acc.out.fail': 'সর্বশেষ অগ্রগতি এখনো অনলাইনে জমা হয়নি। এখন লগআউট করলে তা হারিয়ে যাবে।', 'acc.out.force': 'তবুও লগআউট করুন',
    'acc.merge': 'আপনার গেস্ট অগ্রগতি অ্যাকাউন্টের সাথে যুক্ত হয়েছে।', 'acc.home': 'অগ্রগতি জমাতে লগইন করুন', 'acc.btn.aria': 'অ্যাকাউন্ট',
  });

  /* ---------- state ---------- */
  let acct = null; try { acct = JSON.parse(localStorage.getItem(AK)); if (!acct || !acct.token) acct = null; } catch (e) { acct = null; }
  const saveAcct = () => { try { if (acct) localStorage.setItem(AK, JSON.stringify(acct)); else localStorage.removeItem(AK); } catch (e) { /* private mode */ } };
  let status = 'ok', timer = 0, busy = null, applying = false, skipMerge = false;
  const listeners = new Set(), tell = () => { listeners.forEach((f) => f()); refreshChrome(); };

  /* ---------- API ---------- */
  class ApiError extends Error { constructor(code) { super(code); this.code = code; } }
  async function rpc(fn, args, keepalive) {
    let r;
    try { r = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(args), keepalive: !!keepalive }); }
    catch (e) { throw new ApiError('net'); }
    let body = null; try { body = await r.json(); } catch (e) { /* empty body */ }
    if (!r.ok) { const m = (body && (body.message || body.msg)) || ''; throw new ApiError(/name_taken|bad_login|bad_session|empty_name|too_big/.exec(m) ? /name_taken|bad_login|bad_session|empty_name|too_big/.exec(m)[0] : (r.status >= 500 ? 'net' : 'other')); }
    return body;
  }
  const errText = (c) => T({ name_taken: 'acc.err.taken', bad_login: 'acc.err.login', empty_name: 'acc.err.name', net: 'acc.err.net', too_big: 'acc.err.big' }[c] || 'acc.err.other');

  /* ---------- sync ---------- */
  function applyLocal(obj) { applying = true; try { PR.importData(obj); } finally { applying = false; } }
  async function sync({ keepalive = false } = {}) {
    if (!acct) return;
    if (busy && !keepalive) return busy;
    const run = async () => {
      status = 'syncing'; tell();
      try {
        let data = PR.exportData();
        if (skipMerge) { skipMerge = false; }
        else {
          const remote = (await rpc('gtv_load', { p_token: acct.token }, keepalive)).data || {};
          data = PR.mergeData(PR.exportData(), remote, 'sync'); applyLocal(data);
        }
        await rpc('gtv_save', { p_token: acct.token, p_data: data, p_summary: PR.summary() }, keepalive);
        status = 'ok';
      } catch (e) {
        if (e.code === 'bad_session') { status = 'expired'; acct = null; saveAcct(); } else status = e.code === 'net' ? 'off' : 'error';
      } finally { busy = null; tell(); }
    };
    busy = run(); return busy;
  }
  const schedule = () => { if (!acct || applying) return; clearTimeout(timer); timer = setTimeout(sync, 2500); };
  PR.on(schedule);
  document.addEventListener('visibilitychange', () => { if (!acct) return; if (document.visibilityState === 'hidden') { clearTimeout(timer); sync({ keepalive: true }); } else sync(); });
  window.addEventListener('online', () => { if (acct) sync(); });

  async function enter(kind, name, pass) {
    const res = await rpc(kind === 'signup' ? 'gtv_signup' : 'gtv_login', { p_name: name, p_pass: pass });
    const hadGuest = !PR.isBlank(), first = !(res.data && Object.keys(res.data).length);
    acct = { name: res.name, token: res.token }; saveAcct();
    const merged = PR.mergeData(PR.exportData(), res.data || {}, 'first'); if (!merged.name) merged.name = res.name.slice(0, 24); applyLocal(merged);
    skipMerge = true; status = 'syncing'; tell(); await sync();
    return { merged: hadGuest && !first };
  }
  async function leave(force) {
    if (!acct) return true;
    clearTimeout(timer); if (busy) await busy; else await sync();
    if (status !== 'ok' && !force) return false;
    try { await rpc('gtv_logout', { p_token: acct.token }); } catch (e) { /* the token simply stays unused */ }
    acct = null; saveAcct(); PR.reset(); status = 'ok'; tell(); return true;
  }

  /* ---------- UI ---------- */
  const stText = () => T({ syncing: 'acc.st.syncing', ok: 'acc.st.ok', off: 'acc.st.off', expired: 'acc.st.expired', error: 'acc.err.other' }[status] || 'acc.st.ok');
  function refreshChrome() {
    const b = $('#btn-account'); if (b) { b.classList.toggle('on', !!acct); b.title = acct ? T('acc.as', { n: acct.name }) : T('acc.login'); b.setAttribute('aria-label', b.title); }
    $$('[data-acc-status]').forEach((e) => { e.textContent = stText(); e.dataset.state = status; });
  }
  function accountCard() {
    if (!enabled) return '';
    if (acct) return `<div class="card acc-card"><h3>${ic('user')} ${T('acc.title')}</h3><p class="acc-as">${esc(T('acc.as', { n: acct.name }))}</p>
      <p class="muted small"><span class="acc-dot"></span><span data-acc-status data-state="${status}">${esc(stText())}</span></p>
      <div class="row"><button class="btn small" data-acc="sync">${ic('again')} ${T('acc.sync')}</button><button class="btn small ghost" data-acc="logout">${ic('logout')} ${T('acc.logout')}</button></div></div>`;
    return `<div class="card acc-card"><h3>${ic('user')} ${T('acc.title')}</h3><p class="muted">${T('acc.guest')}</p>
      <div class="row"><button class="btn primary" data-acc="login">${ic('user')} ${T('acc.login')}</button><button class="btn" data-acc="signup">${ic('sparkles')} ${T('acc.signup')}</button></div></div>`;
  }
  function bindAccount(root, rerender) {
    $$('[data-acc]', root).forEach((b) => {
      b.onclick = () => {
        const a = b.dataset.acc;
        if (a === 'login' || a === 'signup') openAuth(a, rerender);
        else if (a === 'sync') { sync().then(() => { if (rerender) rerender(); }); }
        else if (a === 'logout') confirmLogout(rerender);
      };
    });
  }
  function confirmLogout(rerender) {
    const m = modal(`<h2>${ic('logout')} ${T('acc.out.t')}</h2><p class="muted">${T('acc.out.s')}</p><p class="note warn" id="lo-warn" hidden>${ic('info')} <span>${T('acc.out.fail')}</span></p>
      <div class="row end"><button class="btn ghost" data-close>${T('common.cancel')}</button><button class="btn danger" id="lo-yes">${T('acc.logout')}</button></div>`);
    let forced = false;
    $('#lo-yes', m.el).onclick = async () => {
      const btn = $('#lo-yes', m.el); btn.disabled = true;
      const ok = await leave(forced);
      if (ok) { m.close(); toast(T('acc.out')); if (rerender) rerender(); else if (location.hash.startsWith('#/profile')) location.reload(); }
      else { forced = true; btn.disabled = false; btn.textContent = T('acc.out.force'); $('#lo-warn', m.el).hidden = false; }
    };
  }
  function openAuth(kind = 'login', rerender) {
    if (!enabled) return;
    const m = modal(`<form class="auth-form" novalidate>
        <h2 id="au-t"></h2><p class="muted" id="au-s"></p>
        <label class="field"><span>${T('acc.name')}</span><input name="name" id="au-name" autocomplete="username" autocapitalize="off" spellcheck="false"></label>
        <label class="field"><span>${T('acc.pass')}</span><span class="pw-wrap"><input name="pass" id="au-pass" type="password" autocomplete="current-password"><button type="button" class="pw-eye" id="au-eye" aria-label="${esc(T('acc.show'))}">${ic('eye')}</button></span></label>
        <p class="note" id="au-warn">${ic('info')} <span>${T('acc.warn')}</span></p>
        <p class="auth-err" id="au-err" role="alert" hidden></p>
        <div class="row end"><button class="btn primary" id="au-go" type="submit"></button></div>
        <p class="center small"><button type="button" class="linkish" id="au-sw"></button></p>
        <p class="center small"><button type="button" class="linkish muted" data-close>${T('acc.guestgo')}</button></p></form>`, { cls: 'auth' });
    const f = $('form', m.el), err = $('#au-err', m.el), pass = $('#au-pass', m.el);
    const paint = () => {
      $('#au-t', m.el).textContent = T(kind === 'signup' ? 'acc.signup.t' : 'acc.login.t'); $('#au-s', m.el).textContent = T(kind === 'signup' ? 'acc.signup.s' : 'acc.login.s');
      $('#au-go', m.el).textContent = T(kind === 'signup' ? 'acc.signup' : 'acc.login'); $('#au-sw', m.el).textContent = T(kind === 'signup' ? 'acc.to.login' : 'acc.to.signup');
      $('#au-warn', m.el).hidden = kind !== 'signup'; pass.autocomplete = kind === 'signup' ? 'new-password' : 'current-password'; err.hidden = true;
    };
    paint();
    $('#au-sw', m.el).onclick = () => { kind = kind === 'signup' ? 'login' : 'signup'; paint(); };
    $('#au-eye', m.el).onclick = () => { const show = pass.type === 'password'; pass.type = show ? 'text' : 'password'; $('#au-eye', m.el).setAttribute('aria-label', T(show ? 'acc.hide' : 'acc.show')); $('#au-eye', m.el).classList.toggle('on', show); };
    f.onsubmit = async (e) => {
      e.preventDefault(); const name = $('#au-name', m.el).value;
      if (!name.trim()) { err.textContent = T('acc.err.name'); err.hidden = false; return; }
      const go = $('#au-go', m.el); go.disabled = true; err.hidden = true;
      try {
        const r = await enter(kind, name, pass.value);
        m.close(); toast(T(kind === 'signup' ? 'acc.ok.signup' : 'acc.ok.login', { n: acct ? acct.name : name }) + (r.merged ? ' ' + T('acc.merge') : ''));
        if (rerender) rerender(); else if (location.hash.startsWith('#/profile')) location.reload();
      } catch (ex) { err.textContent = errText(ex.code); err.hidden = false; go.disabled = false; }
    };
    setTimeout(() => $('#au-name', m.el).focus(), 60);
  }

  /* header button */
  function initChrome() {
    const top = $('.topbar'), anchor = $('#me-chip'); if (!enabled || !top || !anchor || $('#btn-account')) return;
    const b = h(`<button class="icon-btn acc-btn" id="btn-account" type="button">${ic('user')}<i class="acc-badge"></i></button>`);
    anchor.after(b);
    b.onclick = () => { if (acct) location.hash = '#/profile'; else openAuth('login'); };
    refreshChrome();
  }
  I18N.on(refreshChrome);

  G.ACCOUNT = { enabled, get user() { return acct && acct.name; }, get status() { return status; }, openAuth, sync, leave, markReset() { skipMerge = true; }, on(f) { listeners.add(f); } };
  UI.accountCard = accountCard; UI.bindAccount = bindAccount;
  initChrome();
  if (acct) sync();
})((window.GTV = window.GTV || {}));
