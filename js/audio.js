/* Guess the Verse - recitation audio (streamed from EveryAyah) + small sound effects */
(function (G) {
  'use strict';
  const RECITERS = [
    { id: 'shuraim', name: 'Sheikh Saud ash-Shuraim', folder: 'Saood_ash-Shuraym_128kbps' },
    { id: 'sudais', name: 'Sheikh Abdur-Rahman as-Sudais', folder: 'Abdurrahmaan_As-Sudais_192kbps' },
    { id: 'dosari', name: 'Sheikh Yasser ad-Dosari', folder: 'Yasser_Ad-Dussary_128kbps' },
    { id: 'alafasy', name: 'Sheikh Mishary Alafasy', folder: 'Alafasy_128kbps' },
    { id: 'husary', name: 'Sheikh Mahmoud Khalil al-Husary', folder: 'Husary_128kbps' },
  ];
  const BASE = 'https://everyayah.com/data/';
  const pad = (n, l) => String(n).padStart(l, '0');
  const state = { audio: new Audio(), cur: null, listeners: new Set(), failed: false, pending: null, warm: new Map() };
  state.audio.preload = 'none';
  const emit = (type) => state.listeners.forEach((f) => f(type, state.cur));
  ['play', 'pause', 'ended', 'waiting', 'playing', 'error'].forEach((ev) => state.audio.addEventListener(ev, () => { if (ev === 'error') state.failed = true; if (ev === 'playing') state.failed = false; emit(ev); }));
  const url = (rid, s, a) => { const r = RECITERS.find((x) => x.id === rid) || RECITERS[0]; return `${BASE}${r.folder}/${pad(s, 3)}${pad(a, 3)}.mp3`; };

  const AUDIO = {
    RECITERS,
    url,
    on(fn) { state.listeners.add(fn); return () => state.listeners.delete(fn); },
    get current() { return state.cur; },
    get playing() { return !state.failed && !state.audio.paused && !state.audio.ended; },
    play(s, a, reciter) {
      const u = url(reciter, s, a);
      if (!state.cur || state.cur.url !== u || state.failed) { state.failed = false; state.audio.src = u; state.cur = { s, a, url: u }; }
      else if (state.audio.ended) state.audio.currentTime = 0;
      const go = (retry) => {
        const p = state.audio.play();
        if (p && p.catch) p.catch((e) => {
          if (e && e.name === 'NotAllowedError') { state.pending = { s, a, reciter }; emit('blocked'); }   // no user gesture yet: start on the next tap
          else if (e && e.name === 'AbortError' && retry && state.cur && state.cur.url === u) setTimeout(() => go(false), 120);   // a load() or src change interrupted us
        });
      };
      state.pending = null; go(true);
    },
    /** warm the browser cache with the recitation of an upcoming question */
    preload(s, a, reciter) {
      const u = url(reciter, s, a); if (state.warm.has(u)) return;
      const el = new Audio(); el.preload = 'auto'; el.src = u; state.warm.set(u, el);
      if (state.warm.size > 4) state.warm.delete(state.warm.keys().next().value);
    },
    pause() { state.audio.pause(); },
    stop() { state.audio.pause(); state.audio.removeAttribute('src'); state.audio.load(); state.cur = null; emit('pause'); },
    toggle(s, a, reciter) { if (this.playing && state.cur && state.cur.s === s && state.cur.a === a) this.pause(); else this.play(s, a, reciter); },
    get el() { return state.audio; },
  };

  /* --- tiny synthesised sound effects (no files needed) --- */
  let ctx;
  function tone(freq, t0, dur, type = 'sine', vol = 0.12) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      const t = ctx.currentTime + t0;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* audio blocked */ }
  }
  const SFX = {
    enabled: true,
    correct() { if (!this.enabled) return; tone(660, 0, 0.14, 'triangle'); tone(880, 0.1, 0.2, 'triangle'); tone(1320, 0.2, 0.28, 'triangle', 0.09); },
    wrong() { if (!this.enabled) return; tone(220, 0, 0.22, 'sawtooth', 0.07); tone(165, 0.16, 0.3, 'sawtooth', 0.07); },
    tick() { if (!this.enabled) return; tone(900, 0, 0.05, 'square', 0.04); },
    fanfare() { if (!this.enabled) return; [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.1)); },
    click() { if (!this.enabled) return; tone(500, 0, 0.05, 'sine', 0.05); },
  };
  /* Browsers only allow sound after a user gesture. On the first tap, click or key press we "unlock" the one shared audio element
   * (a silent clip), and start any recitation that was blocked before the gesture. After that, auto-play works for every question. */
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  let unlocked = false;
  function unlock() {
    if (unlocked) return; unlocked = true;
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => document.removeEventListener(ev, unlock, true));
    if (state.pending) { const p = state.pending; AUDIO.play(p.s, p.a, p.reciter); return; }
    if (state.cur) return;                                   // something is already loaded: leave it alone
    const el = state.audio; el.muted = true; el.src = SILENT;
    const pr = el.play(); const done = () => { el.pause(); el.muted = false; el.removeAttribute('src'); };
    if (pr && pr.then) pr.then(done, () => { el.muted = false; }); else done();
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, true));
  G.AUDIO = AUDIO; G.SFX = SFX;
})((window.GTV = window.GTV || {}));
