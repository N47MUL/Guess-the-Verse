/* Guess the Verse - SVG illustration library.
 * Hand-made, respectful scenes (no people, no depiction of Allah or the prophets).
 * Each scene is a function returning an <svg> string (viewBox 0 0 400 240). */
(function (G) {
  'use strict';
  const VB = 'viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"';
  let uid = 0;   // gradient ids must be unique when several illustrations are on one page
  const wrap = (inner, defs) => {
    let svg = `<svg ${VB} xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><defs>${defs || ''}</defs>${inner}</svg>`;
    const n = ++uid;
    new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])).forEach((id) => {
      svg = svg.split(` id="${id}"`).join(` id="${id}-${n}"`).split(`url(#${id})`).join(`url(#${id}-${n})`);
    });
    return svg;
  };
  const grad = (id, a, b, vert = true) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rg = (id, a, b) =>
    `<radialGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
  const rect = (fill, y = 0, h = 240) => `<rect x="0" y="${y}" width="400" height="${h}" fill="${fill}"/>`;

  /* ---------- backgrounds ---------- */
  const SKY = {
    day: () => ({ d: grad('sk', '#79c7ee', '#eaf8ff'), b: rect('url(#sk)') }),
    night: () => ({ d: grad('sk', '#07142e', '#1d3a6b'), b: rect('url(#sk)') + stars(26, 7, 0, 0, 400, 150) }),
    dawn: () => ({ d: grad('sk', '#2b4a86', '#ffc68a'), b: rect('url(#sk)') }),
    dusk: () => ({ d: grad('sk', '#3a3f7a', '#ff9e5e'), b: rect('url(#sk)') }),
    sea: () => ({ d: grad('sk', '#8ad3f0', '#e6f7fd'), b: rect('url(#sk)') }),
    dark: () => ({ d: grad('sk', '#3b4252', '#8a93a6'), b: rect('url(#sk)') }),
    warm: () => ({ d: grad('sk', '#ffe6b0', '#fff6dc'), b: rect('url(#sk)') }),
    fire: () => ({ d: grad('sk', '#2a0f12', '#6b1f14'), b: rect('url(#sk)') }),
  };
  function stars(n, seed, x0, y0, w, h) {
    let s = seed * 9301 + 49297, o = '';
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * w, y = y0 + r() * h, k = 0.8 + r() * 1.8;
      o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k.toFixed(1)}" fill="#fff8d6" opacity="${(0.55 + r() * 0.45).toFixed(2)}"/>`;
    }
    return o;
  }
  const star5 = (x, y, r, fill = '#ffe27a') => {
    let p = '';
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      p += `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)} `;
    }
    return `<polygon points="${p}" fill="${fill}"/>`;
  };

  /* ---------- reusable parts ---------- */
  const sun = (x, y, r, glow = true) =>
    (glow ? `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="url(#sunglow)"/>` : '') +
    `<g stroke="#ffcf4a" stroke-width="3" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
      const a = (Math.PI / 6) * i; return `<line x1="${(x + Math.cos(a) * (r + 5)).toFixed(1)}" y1="${(y + Math.sin(a) * (r + 5)).toFixed(1)}" x2="${(x + Math.cos(a) * (r + 15)).toFixed(1)}" y2="${(y + Math.sin(a) * (r + 15)).toFixed(1)}"/>`;
    }).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffc933"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#ffe27a"/>`;
  const SUNGLOW = rg('sunglow', '#fff3a8', '#fff3a8');
  const moon = (x, y, r) =>
    `<mask id="mk"><rect width="400" height="240" fill="#fff"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.12}" r="${r * 0.86}" fill="#000"/></mask><circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#moonglow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff6c9" mask="url(#mk)"/>`;
  const MOONGLOW = rg('moonglow', '#fff6c9', '#fff6c9');
  const cloud = (x, y, s = 1, c = '#fff', o = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="14"/><circle cx="-16" cy="-8" r="15"/><circle cx="8" cy="-14" r="19"/><circle cx="26" cy="-4" r="13"/></g>`;
  const ground = (c1, c2, y = 190) =>
    `<path d="M0 ${y} Q100 ${y - 14} 200 ${y - 4} T400 ${y - 8} V240 H0Z" fill="${c1}"/><path d="M0 ${y + 22} Q120 ${y + 10} 220 ${y + 22} T400 ${y + 16} V240 H0Z" fill="${c2}"/>`;
  const dunes = (c1 = '#f1cf86', c2 = '#e4b865') =>
    `<path d="M0 175 Q70 140 150 170 T300 165 T400 150 V240 H0Z" fill="${c1}"/><path d="M0 205 Q90 175 190 200 T400 190 V240 H0Z" fill="${c2}"/>`;
  const mountains = (y = 190, c = ['#7b8aa6', '#98a6c0', '#5f6f8e'], snow = true) => {
    const m = (x, h, w, col) => `<polygon points="${x - w},${y} ${x},${y - h} ${x + w},${y}" fill="${col}"/>` +
      (snow ? `<polygon points="${x - w * 0.22},${y - h * 0.78} ${x},${y - h} ${x + w * 0.22},${y - h * 0.78} ${x + w * 0.08},${y - h * 0.7} ${x - w * 0.05},${y - h * 0.8}" fill="#fff"/>` : '');
    return m(110, 100, 90, c[0]) + m(290, 120, 100, c[1]) + m(200, 80, 80, c[2]);
  };
  const palm = (x, y, s = 1, dates = true) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-6 -40 4 -80 L11 -80 Q3 -40 8 0Z" fill="#8a5a2b"/>` +
    [-70, -40, -10, 20, 50, 80, 110, 140, 170].map((a) => `<path d="M7 -80 q30 -22 62 -2 q-30 -8 -62 2z" fill="#2f8f4e" transform="rotate(${a - 90} 7 -80)"/>`).join('') +
    (dates ? `<circle cx="2" cy="-76" r="4" fill="#c0762b"/><circle cx="10" cy="-72" r="4" fill="#a8581f"/><circle cx="14" cy="-79" r="4" fill="#c0762b"/>` : '') + `</g>`;
  const tree = (x, y, s = 1, c = '#2f9a57') =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-34" width="8" height="34" rx="3" fill="#7a4b22"/><circle cx="0" cy="-48" r="24" fill="${c}"/><circle cx="-16" cy="-36" r="16" fill="${c}"/><circle cx="16" cy="-36" r="16" fill="${c}"/><circle cx="-6" cy="-50" r="6" fill="#ffffff" opacity=".15"/></g>`;
  const waves = (y, c1 = '#2a8fd0', c2 = '#1d6fb0') =>
    `<path d="M0 ${y} q25 -14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V240 H0Z" fill="${c1}"/><path d="M0 ${y + 24} q25 -14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V240 H0Z" fill="${c2}"/>`;
  const bird = (x, y, s = 1, c = '#4a5a78', flip = false) =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><ellipse cx="0" cy="0" rx="9" ry="5" fill="${c}"/><circle cx="9" cy="-3" r="4" fill="${c}"/><path d="M13 -3 l6 2 -6 1z" fill="#f0a030"/><path d="M-9 0 l-10 -3 l3 5z" fill="${c}"/><path d="M-2 -3 q-4 -14 6 -16 q0 8 -2 15z" fill="${c}" opacity=".85"/><circle cx="10" cy="-4" r="1" fill="#fff"/></g>`;
  const flame = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-30 -5 -34 -40 -10 -70 C-10 -50 0 -48 4 -64 C20 -48 34 -20 22 -4 C16 4 6 4 0 0Z" fill="#ff6a1a"/><path d="M0 0 C-18 -4 -18 -26 -4 -44 C-2 -30 6 -30 8 -40 C18 -28 22 -12 14 -4 C10 2 4 2 0 0Z" fill="#ffb02e"/><path d="M0 0 C-8 -2 -8 -14 0 -22 C8 -14 8 -2 0 0Z" fill="#ffe27a"/></g>`;
  const wheat = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 V-70" stroke="#b58a2a" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="-5" cy="${-72 + i * 9}" rx="4" ry="7" fill="#e6b93f" transform="rotate(-25 -5 ${-72 + i * 9})"/><ellipse cx="5" cy="${-68 + i * 9}" rx="4" ry="7" fill="#d9a82e" transform="rotate(25 5 ${-68 + i * 9})"/>`).join('')}<ellipse cx="0" cy="-82" rx="4" ry="8" fill="#e6b93f"/></g>`;
  const grapes = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -40 q4 -14 14 -16" stroke="#6b4a1f" stroke-width="3" fill="none"/><path d="M6 -52 q16 -12 30 -2 q-6 14 -24 14z" fill="#43a047"/>${[[-14, -30], [0, -30], [14, -30], [-7, -16], [7, -16], [0, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="8" fill="#6a2c91"/><circle cx="${a - 2}" cy="${b - 2}" r="2.2" fill="#fff" opacity=".4"/>`).join('')}</g>`;
  const fig = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -50 q6 -14 18 -14" stroke="#6b4a1f" stroke-width="3" fill="none"/><path d="M0 -4 C-26 -4 -22 -40 0 -50 C22 -40 26 -4 0 -4Z" fill="#7b3f8e"/><path d="M0 -4 C-12 -4 -10 -24 0 -30 C10 -24 12 -4 0 -4Z" fill="#d65a7a"/><path d="M18 -64 l20 -4 -6 16 -14 -4z" fill="#43a047"/></g>`;
  const olive = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 Q-10 -20 60 -40" stroke="#6b4a1f" stroke-width="4" fill="none"/>${[-48, -30, -12, 6, 24, 42].map((a, i) => `<ellipse cx="${a}" cy="${-8 - i * 5 - (i % 2 ? 14 : -10)}" rx="16" ry="5" fill="#7ba05b" transform="rotate(${i % 2 ? -35 : 35} ${a} ${-8 - i * 5 - (i % 2 ? 14 : -10)})"/>`).join('')}<ellipse cx="-20" cy="14" rx="7" ry="9" fill="#3e4d2a"/><ellipse cx="14" cy="6" rx="7" ry="9" fill="#4d5e33"/></g>`;
  const hex = (cx, cy, r, fill) => {
    let p = ''; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; p += `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)} `; }
    return `<polygon points="${p}" fill="${fill}" stroke="#c98d1b" stroke-width="1.5"/>`;
  };

  /* ---------- animals ---------- */
  const elephant = (x, y, s = 1, flip = false, c = '#8c96a8') =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path d="M-44 -10 q-14 6 -10 26" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="-36" y="12" width="15" height="34" rx="6" fill="#7b8597"/><rect x="-14" y="14" width="15" height="32" rx="6" fill="#707b8e"/>
      <rect x="10" y="14" width="15" height="32" rx="6" fill="#7b8597"/><rect x="28" y="12" width="15" height="34" rx="6" fill="#707b8e"/>
      <ellipse cx="0" cy="-4" rx="50" ry="32" fill="${c}"/>
      <circle cx="52" cy="-16" r="22" fill="${c}"/>
      <path d="M62 -4 q22 6 16 34 q-2 12 -12 10 q4 -12 -4 -24 q-6 -8 -14 -8z" fill="${c}"/>
      <path d="M64 6 q18 10 26 -2 q-14 4 -26 -10z" fill="#fff4d6"/>
      <ellipse cx="38" cy="-12" rx="13" ry="20" fill="#a3acbc"/><ellipse cx="38" cy="-12" rx="7" ry="13" fill="#c9a2b0" opacity=".7"/>
      <circle cx="60" cy="-22" r="2.4" fill="#1b1b1b"/></g>`;
  const camel = (x, y, s = 1, flip = false, c = '#c99a5b') =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path d="M-44 -14 q-10 8 -8 30" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M-30 10 V50 M-14 12 V50 M18 12 V50 M34 10 V50" stroke="#a97c42" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="0" cy="-2" rx="46" ry="22" fill="${c}"/><path d="M-18 -18 q10 -26 22 -2z" fill="${c}"/>
      <path d="M32 -10 Q44 -34 50 -52 L62 -50 Q54 -30 46 -4z" fill="${c}"/>
      <ellipse cx="62" cy="-54" rx="13" ry="7" fill="${c}" transform="rotate(-8 62 -54)"/><circle cx="60" cy="-58" r="1.8" fill="#222"/>
      <path d="M-8 4 h26 v6 h-26z" fill="#c0392b" opacity=".85"/><path d="M-6 4 h22" stroke="#f0c040" stroke-width="2"/></g>`;
  const cow = (x, y, s = 1, flip = false) =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path d="M-42 -8 q-12 6 -8 26" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="-32" y="10" width="10" height="30" rx="4" fill="#a86f3a"/><rect x="-12" y="12" width="10" height="28" rx="4" fill="#94602f"/>
      <rect x="12" y="12" width="10" height="28" rx="4" fill="#a86f3a"/><rect x="30" y="10" width="10" height="30" rx="4" fill="#94602f"/>
      <rect x="-44" y="-22" width="88" height="40" rx="18" fill="#c58a4e"/><ellipse cx="-14" cy="-6" rx="11" ry="8" fill="#f3e3c6"/><ellipse cx="14" cy="-12" rx="9" ry="7" fill="#f3e3c6"/>
      <rect x="36" y="-34" width="30" height="28" rx="12" fill="#c58a4e"/><ellipse cx="64" cy="-12" rx="9" ry="8" fill="#e9b8a0"/>
      <path d="M42 -34 q-6 -10 -12 -8 M60 -34 q6 -10 12 -8" stroke="#f3e3c6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="52" cy="-24" r="2" fill="#222"/></g>`;
  const horse = (x, y, s = 1, flip = false) =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path d="M-34 -4 q-24 -4 -30 14" stroke="#3b2a1f" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M-24 12 L-48 36 M-12 14 L-28 44 M22 14 L44 28 M34 10 L58 22" stroke="#6b4426" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="42" ry="20" fill="#8a5a33"/>
      <path d="M26 -6 Q40 -34 52 -46 L66 -40 Q56 -24 46 0z" fill="#8a5a33"/>
      <path d="M52 -46 q18 -4 26 10 q-12 6 -22 4z" fill="#8a5a33"/><circle cx="64" cy="-42" r="1.8" fill="#222"/>
      <path d="M50 -46 Q38 -40 30 -22" stroke="#3b2a1f" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
  const fish = (x, y, s = 1, c = '#3b7bb8') =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 Q-20 -40 40 -20 Q60 -12 64 0 Q60 12 40 20 Q-20 40 -60 0Z" fill="${c}"/><path d="M-60 0 L-86 -22 L-80 0 L-86 22Z" fill="${c}"/><path d="M-10 -26 q10 -16 28 -10z" fill="#2c5f90"/><path d="M-40 6 Q0 24 40 14 Q10 30 -40 6z" fill="#cfe7f7"/><circle cx="42" cy="-6" r="3.4" fill="#fff"/><circle cx="43" cy="-6" r="1.6" fill="#111"/></g>`;
  const bee = (x, y, s = 1, rot = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse cx="-8" cy="-14" rx="12" ry="7" fill="#dff4ff" opacity=".85" transform="rotate(-30 -8 -14)"/><ellipse cx="6" cy="-14" rx="12" ry="7" fill="#dff4ff" opacity=".85" transform="rotate(25 6 -14)"/><ellipse cx="0" cy="0" rx="20" ry="12" fill="#f6c21f"/><path d="M-6 -11 v22 M4 -12 v24 M13 -9 v18" stroke="#2a2a2a" stroke-width="5"/><circle cx="-20" cy="0" r="8" fill="#2a2a2a"/><circle cx="-23" cy="-2" r="1.8" fill="#fff"/><path d="M20 0 l8 0" stroke="#2a2a2a" stroke-width="3"/></g>`;
  const ant = (x, y, s = 1, flip = false) =>
    `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g stroke="#2b1b12" stroke-width="2" stroke-linecap="round" fill="none"><path d="M-6 4 l-8 10 M0 5 l0 12 M6 4 l8 10 M-6 0 l-12 -4 M10 0 l10 -6"/></g><ellipse cx="-16" cy="0" rx="12" ry="8" fill="#3a2418"/><ellipse cx="2" cy="0" rx="7" ry="6" fill="#4a2f20"/><circle cx="14" cy="-2" r="6" fill="#3a2418"/><path d="M18 -6 q6 -8 12 -6 M17 -7 q2 -10 8 -12" stroke="#2b1b12" stroke-width="1.6" fill="none"/></g>`;

  /* ---------- structures ---------- */
  const kaaba = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><polygon points="-60,-60 40,-60 40,30 -60,30" fill="#1b1b1f"/><polygon points="40,-60 70,-48 70,40 40,30" fill="#2c2c33"/><rect x="-60" y="-40" width="100" height="14" fill="#d4a62a"/><polygon points="40,-40 70,-31 70,-18 40,-26" fill="#b88c1c"/><rect x="-22" y="-26" width="22" height="42" rx="3" fill="#d4a62a"/><rect x="-18" y="-22" width="14" height="38" rx="2" fill="#7a5a10"/><path d="M-50 -34 h8 M-30 -34 h8 M10 -34 h8 M24 -34 h8" stroke="#1b1b1f" stroke-width="2"/></g>`;
  const mosque = (x, y, s = 1, c = '#f6efe0') =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-30" width="140" height="40" fill="${c}"/><path d="M-36 -30 a36 36 0 0 1 72 0z" fill="#e9dfc8"/><path d="M0 -66 v-12" stroke="#caa43a" stroke-width="3"/><circle cx="0" cy="-82" r="5" fill="#caa43a"/><path d="M-4 -82 a5 5 0 1 0 0 0" /><rect x="-86" y="-70" width="14" height="80" fill="${c}"/><polygon points="-86,-70 -79,-92 -72,-70" fill="#2d8a6a"/><rect x="72" y="-70" width="14" height="80" fill="${c}"/><polygon points="72,-70 79,-92 86,-70" fill="#2d8a6a"/><path d="M-20 10 v-22 a8 8 0 0 1 16 0 v22z M4 10 v-22 a8 8 0 0 1 16 0 v22z" fill="#2d8a6a"/><path d="M-70 -30 h140" stroke="#caa43a" stroke-width="3"/></g>`;
  const lantern = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="0" r="80" fill="url(#lampglow)"/><path d="M-50 70 V-20 a50 50 0 0 1 100 0 V70z" fill="#1d3a6b" opacity=".85"/><path d="M-38 70 V-18 a38 38 0 0 1 76 0 V70z" fill="#2c5aa0"/><path d="M0 -70 V-44" stroke="#caa43a" stroke-width="3"/><path d="M-16 -40 h32 l8 14 v26 q0 24 -24 24 q-24 0 -24 -24 v-26z" fill="#fff6c9" stroke="#caa43a" stroke-width="3"/><path d="M0 -20 C-10 -8 -8 8 0 12 C8 8 10 -8 0 -20Z" fill="#ffb02e"/><path d="M-12 30 h24" stroke="#caa43a" stroke-width="3"/></g>`;
  const LAMPGLOW = rg('lampglow', '#ffe9a0', '#ffe9a0');
  const scale = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -70 V50" stroke="#8a6a2a" stroke-width="6"/><path d="M-20 56 h40 l-6 -10 h-28z" fill="#8a6a2a"/><path d="M-70 -50 H70" stroke="#caa43a" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-72" r="7" fill="#caa43a"/><path d="M-70 -50 L-90 0 M-70 -50 L-50 0 M70 -50 L50 0 M70 -50 L90 0" stroke="#8a6a2a" stroke-width="2"/><path d="M-96 0 H-44 a26 18 0 0 1 -52 0z" fill="#caa43a"/><path d="M44 0 H96 a26 18 0 0 1 -52 0z" fill="#caa43a"/><circle cx="-70" cy="-8" r="8" fill="#f6efe0"/><circle cx="70" cy="-8" r="8" fill="#f6efe0"/></g>`;
  const ship = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 0 H70 L52 28 H-52z" fill="#8a5a2b"/><path d="M-70 0 H70" stroke="#caa43a" stroke-width="4"/><path d="M0 0 V-78" stroke="#5a3a1c" stroke-width="5"/><path d="M4 -74 Q54 -44 46 -8 H4z" fill="#f6efe0"/><path d="M-4 -66 Q-40 -40 -38 -8 H-4z" fill="#eadfc6"/><path d="M0 -78 l16 4 -16 4z" fill="#c0392b"/></g>`;
  const book = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -36 Q-40 -52 -80 -36 V36 Q-40 20 0 36Z" fill="#f6efe0" stroke="#caa43a" stroke-width="3"/><path d="M0 -36 Q40 -52 80 -36 V36 Q40 20 0 36Z" fill="#fbf6e9" stroke="#caa43a" stroke-width="3"/><path d="M-70 -24 Q-40 -34 -10 -24 M-70 -10 Q-40 -20 -10 -10 M-70 4 Q-40 -6 -10 4 M10 -24 Q40 -34 70 -24 M10 -10 Q40 -20 70 -10 M10 4 Q40 -6 70 4" stroke="#b9a77a" stroke-width="2" fill="none"/><path d="M0 -36 V36" stroke="#caa43a" stroke-width="3"/></g>`;
  const pen = (x, y, s = 1, r = 35) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 -70 L8 40 L0 56 L-8 40z" fill="#7a4b22"/><path d="M0 40 L-8 40 L0 56 L8 40z" fill="#2a2a2a"/><path d="M0 -70 L8 40" stroke="#5a3a1c" stroke-width="2"/></g>`;
  const cave = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-130 70 Q-120 -40 -40 -70 Q40 -96 110 -50 Q140 -20 140 70z" fill="#6f6256"/><path d="M-60 70 Q-62 -4 0 -22 Q62 -4 60 70z" fill="#161214"/><path d="M-120 -10 Q-80 -30 -50 -20" stroke="#8a7b6c" stroke-width="3" fill="none"/><path d="M60 -40 Q90 -30 110 -10" stroke="#8a7b6c" stroke-width="3" fill="none"/></g>`;
  const dog = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="10" fill="#b08a5c"/><circle cx="26" cy="-6" r="10" fill="#b08a5c"/><path d="M32 -14 l8 -2 -2 10z" fill="#8a6a3c"/><path d="M34 -4 l14 3 -6 4z" fill="#b08a5c"/><path d="M-26 -2 q-14 -6 -18 -16" stroke="#b08a5c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 6 h22" stroke="#b08a5c" stroke-width="6" stroke-linecap="round"/><circle cx="29" cy="-8" r="1.6" fill="#222"/></g>`;
  const web = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})" stroke="#e9eef5" stroke-width="1.6" fill="none">${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i; return `<line x1="0" y1="0" x2="${(Math.cos(a) * 80).toFixed(1)}" y2="${(Math.sin(a) * 80).toFixed(1)}"/>`; }).join('')}${[18, 36, 54, 72].map((r) => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ')}"/>`).join('')}</g>`;
  const spider = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g stroke="#2a1d1d" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M-6 -2 q-14 -12 -22 -4 M-6 2 q-16 -2 -24 8 M-6 6 q-12 8 -18 18 M-4 8 q-6 12 -8 22 M6 -2 q14 -12 22 -4 M6 2 q16 -2 24 8 M6 6 q12 8 18 18 M4 8 q6 12 8 22"/></g><ellipse cx="0" cy="8" rx="11" ry="14" fill="#3a2a2a"/><circle cx="0" cy="-8" r="7" fill="#3a2a2a"/></g>`;
  const pearl = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 10 Q-60 -50 0 -50 Q60 -50 60 10 Q40 40 0 40 Q-40 40 -60 10Z" fill="#e8c9d6"/><path d="M-60 10 Q-40 -10 0 -6 Q40 -10 60 10 Q40 -50 0 -50 Q-40 -50 -60 10Z" fill="#f4dfe8"/><path d="M-50 10 Q-50 20 0 30 M50 10 Q50 20 0 30 M-30 -40 L-22 28 M0 -48 V32 M30 -40 L22 28" stroke="#cda0b5" stroke-width="1.5" fill="none"/><circle cx="0" cy="2" r="17" fill="#fffaf2"/><circle cx="-5" cy="-3" r="5" fill="#fff"/></g>`;
  const coral = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})" stroke="#e0493f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M0 0 V-40 M0 -20 L-16 -34 M0 -28 L16 -46 M-16 -34 V-46 M16 -46 V-58"/></g>`;
  const crack = () =>
    `<path d="M200 150 L190 168 L206 182 L192 205 L208 240" stroke="#2a1d14" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M200 150 L226 160 L240 188" stroke="#2a1d14" stroke-width="4" fill="none"/><path d="M190 168 L160 172 L140 190" stroke="#2a1d14" stroke-width="4" fill="none"/>`;
  const lightning = (x, y, s = 1) =>
    `<polygon transform="translate(${x} ${y}) scale(${s})" points="0,0 -20,46 -4,46 -16,92 26,34 8,34 22,0" fill="#ffe27a" stroke="#fff8c9" stroke-width="2"/>`;
  const rain = (x0, x1, y0, y1, n = 26) => {
    let s = 5, o = ''; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); o += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l-4 12" stroke="#2f7fc4" stroke-width="2.4" stroke-linecap="round"/>`; }
    return o;
  };
  const sprout = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-26" stroke="#2f8f4e" stroke-width="3"/><path d="M0 -20 q-18 -4 -18 -18 q16 0 18 18z" fill="#43b05f"/><path d="M0 -26 q18 -4 18 -18 q-16 0 -18 18z" fill="#2f9a57"/></g>`;
  const river = (c = '#4fb3e6') => `<path d="M170 240 Q190 200 150 180 Q120 165 200 150 Q260 140 230 120" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round" opacity=".9"/><path d="M170 240 Q190 200 150 180 Q120 165 200 150 Q260 140 230 120" stroke="#bfe8fb" stroke-width="4" fill="none" stroke-dasharray="10 14" stroke-linecap="round"/>`;
  const swirl = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-70 0 H30 a14 14 0 1 0 -14 -14"/><path d="M-90 24 H60 a16 16 0 1 1 -16 16"/><path d="M-60 -26 H0 a10 10 0 1 0 -10 -10"/></g>`;
  const leaf = (x, y, r, c = '#6bbf59') => `<path d="M${x} ${y} q12 -14 24 0 q-12 14 -24 0z" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`;

  /* ---------- scenes ---------- */
  const S = {};
  const add = (id, label, bg, defs, body) => { S[id] = { id, label, render: () => { const b = SKY[bg](); return wrap(b.b + body(), (b.d || '') + (defs || '')); } }; };

  add('elephant', 'Elephants', 'warm', SUNGLOW, () => sun(330, 52, 20) + dunes('#f1cf86', '#e4b865') + palm(60, 190, 0.8) + elephant(168, 160, 0.95) + elephant(262, 182, 0.62, true, '#9aa3b4'));
  add('birds', 'A flock of birds', 'warm', SUNGLOW, () => sun(330, 48, 18) + dunes('#f1cf86', '#e4b865') + [[80, 70, 1.3], [140, 46, 1.1], [200, 86, 1.4], [260, 56, 1.0], [310, 100, 1.2], [110, 110, 0.9], [230, 128, 1.0]].map(([a, b, c]) => bird(a, b, c, '#44546f')).join('') + [[80, 100], [200, 118], [310, 130], [140, 138]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="#6e5a46"/>`).join(''));
  add('camel', 'A camel in the desert', 'warm', SUNGLOW, () => sun(70, 56, 20) + dunes() + camel(210, 168, 1.3) + palm(350, 192, 0.7));
  add('caravan', 'A caravan of camels', 'warm', SUNGLOW, () => sun(330, 52, 18) + dunes() + camel(100, 172, 0.8) + camel(230, 176, 0.9) + camel(350, 180, 0.7, false, '#bf8f52'));
  add('cow', 'Cattle', 'day', SUNGLOW, () => sun(340, 44, 18) + ground('#6dc067', '#4aa854') + tree(60, 196, 0.9) + cow(190, 176, 1.2) + cow(310, 190, 0.8, true));
  add('horse', 'Galloping horses', 'dusk', SUNGLOW, () => sun(80, 150, 26, false) + ground('#a9744a', '#8a5a33') + [0, 1, 2].map((i) => cloud(120 + i * 60, 205 - i * 3, 0.8 - i * 0.12, '#e8cfa6', 0.8)).join('') + horse(220, 160, 1.15) + horse(120, 178, 0.8) + `<g fill="#ffb02e"><circle cx="268" cy="200" r="3"/><circle cx="282" cy="192" r="2.4"/><circle cx="258" cy="208" r="2"/></g>`);
  add('bee', 'A honeybee and honeycomb', 'warm', '', () => [[110, 90], [155, 90], [132, 126], [177, 126], [220, 90], [199, 54]].map(([a, b], i) => hex(a, b, 25, i % 2 ? '#f6c21f' : '#fbd44f')).join('') + `<path d="M200 190 q12 -26 0 -52 M240 190 q-6 -20 8 -40" stroke="#2f8f4e" stroke-width="4" fill="none"/>` + `<circle cx="200" cy="130" r="14" fill="#e86f9a"/><circle cx="200" cy="130" r="5" fill="#ffd54a"/>` + bee(290, 80, 1.5, -10) + bee(70, 180, 1, 10));
  add('ant', 'An ant', 'warm', '', () => ground('#8fcf6a', '#6fb858', 160) + `<path d="M50 150 Q200 110 360 150" stroke="#7a4b22" stroke-width="9" fill="none" stroke-linecap="round"/>` + leaf(110, 134, -20) + leaf(300, 134, 200) + ant(210, 129, 2.2) + `<circle cx="258" cy="127" r="5" fill="#e6b93f"/>`);
  add('spider', "A spider's web", 'dark', '', () => web(200, 110, 1.5) + spider(236, 150, 1.3) + `<path d="M200 0 V30" stroke="#e9eef5" stroke-width="1.5"/>`);
  add('fish', 'A great fish in the sea', 'sea', SUNGLOW, () => sun(340, 46, 18) + waves(120, '#35a0dd', '#2380bd') + `<rect x="0" y="150" width="400" height="90" fill="#16639f" opacity=".55"/>` + fish(200, 170, 1.4, '#4c7fb0') + `<g fill="#cfeaff" opacity=".8"><circle cx="270" cy="140" r="4"/><circle cx="282" cy="124" r="3"/><circle cx="262" cy="112" r="2.4"/></g>`);
  add('ship', 'A ship on the sea', 'sea', SUNGLOW, () => sun(70, 52, 20) + cloud(300, 54, 0.9) + waves(150, '#3aa6de', '#2380bd') + ship(200, 152, 1.3));
  add('sea', 'The sea', 'sea', SUNGLOW, () => sun(300, 62, 22) + cloud(80, 50, 1) + `<path d="M0 118 H400" stroke="#cdeaf7" stroke-width="2"/>` + waves(120, '#3aa6de', '#2380bd') + `<path d="M0 190 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V240 H0Z" fill="#17639f"/>`);
  add('mountain', 'Mountains', 'day', SUNGLOW, () => sun(330, 46, 18) + cloud(90, 48, 0.9) + mountains(190) + ground('#6dc067', '#4aa854', 196));
  add('rain', 'Rain from the sky', 'dark', '', () => cloud(120, 60, 1.6, '#e9eef5') + cloud(260, 50, 1.9, '#dfe5ee') + cloud(200, 86, 1.3, '#cfd6e2') + rain(70, 330, 100, 170, 32) + ground('#4d9c5a', '#3b8648', 190) + sprout(120, 200, 1.2) + sprout(200, 205, 1.5) + sprout(290, 200, 1.2));
  add('thunder', 'Thunder and lightning', 'dark', '', () => cloud(110, 60, 1.7, '#59607a') + cloud(260, 54, 2, '#4a5068') + cloud(190, 86, 1.4, '#6a7290') + lightning(200, 100, 1.2) + rain(60, 340, 100, 200, 22) + ground('#2f4a3a', '#243a2d', 205));
  add('wind', 'Winds', 'day', '', () => cloud(300, 54, 1.1) + cloud(80, 70, 0.9) + swirl(200, 100, 1.3) + ground('#6dc067', '#4aa854', 200) + tree(70, 205, 0.9) + tree(340, 210, 0.8) + leaf(260, 150, 20, '#8bc34a') + leaf(300, 130, -15, '#9ccc65') + leaf(330, 160, 40, '#7cb342'));
  add('fire', 'Blazing fire', 'fire', rg('fglow', '#ff9d2e', '#ff9d2e'), () => `<circle cx="200" cy="170" r="170" fill="url(#fglow)" opacity=".55"/>` + flame(130, 215, 1.5) + flame(200, 220, 2.1) + flame(275, 215, 1.6) + flame(60, 225, 1) + flame(345, 225, 1));
  add('garden', 'Gardens with flowing rivers', 'day', SUNGLOW, () => sun(335, 44, 18) + ground('#69c46a', '#4aa854', 150) + river() + palm(60, 205, 1) + palm(345, 210, 0.95) + tree(120, 170, 0.8, '#3aa05a') + tree(290, 162, 0.7, '#2f9a57') + `<g>${[[40, 220], [90, 228], [310, 224], [370, 222]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="4" fill="${['#ff6f91', '#ffd54a', '#ff8a65', '#ba68c8'][i]}"/>`).join('')}</g>`);
  add('earth', 'The earth and its plants', 'day', SUNGLOW, () => sun(335, 46, 18) + cloud(100, 50, 1) + mountains(150, ['#8aa0b8', '#a6b8cc', '#7a90a8'], false) + ground('#6dc067', '#4aa854', 150) + tree(70, 210, 1) + tree(340, 210, 0.9) + sprout(150, 222, 1.6) + sprout(210, 226, 1.8) + sprout(270, 222, 1.5) + river());
  add('moon', 'The moon', 'night', MOONGLOW, () => moon(200, 90, 40) + star5(90, 60, 6) + star5(320, 50, 5) + star5(300, 130, 4) + `<path d="M0 205 Q100 185 200 200 T400 195 V240 H0Z" fill="#0c1d3d"/>` + mosque(80, 222, 0.45, '#2b4a86') + palm(340, 215, 0.7, false));
  add('sun', 'The sun', 'day', SUNGLOW, () => sun(200, 90, 38) + cloud(80, 60, 1.1) + cloud(330, 80, 1) + ground('#6dc067', '#4aa854', 190));
  add('stars', 'Stars in the night sky', 'night', '', () => star5(90, 70, 12) + star5(200, 50, 16) + star5(310, 80, 12) + star5(150, 130, 9) + star5(260, 135, 10) + `<path d="M0 200 Q100 180 200 196 T400 190 V240 H0Z" fill="#0c1d3d"/>` + palm(60, 220, 0.7, false) + palm(340, 222, 0.8, false));
  add('night', 'The night', 'night', MOONGLOW, () => moon(300, 60, 24) + star5(90, 60, 5) + star5(150, 110, 4) + star5(220, 50, 5) + `<path d="M0 195 Q100 170 200 190 T400 180 V240 H0Z" fill="#0a1a38"/>` + mosque(120, 214, 0.55, '#27427a') + palm(290, 214, 0.75, false));
  add('dawn', 'The break of dawn', 'dawn', rg('dawnglow', '#fff0b0', '#fff0b0'), () => `<circle cx="200" cy="170" r="110" fill="url(#dawnglow)"/>` + `<circle cx="200" cy="172" r="40" fill="#ffd54a"/>` + `<g stroke="#ffe9a0" stroke-width="4" stroke-linecap="round" opacity=".8">${Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (Math.PI / 8) * i; return `<line x1="${(200 + Math.cos(a) * 56).toFixed(1)}" y1="${(172 + Math.sin(a) * 56).toFixed(1)}" x2="${(200 + Math.cos(a) * 84).toFixed(1)}" y2="${(172 + Math.sin(a) * 84).toFixed(1)}"/>`; }).join('')}</g>` + `<path d="M0 180 Q100 165 200 178 T400 172 V240 H0Z" fill="#2b3f66"/>` + palm(70, 215, 0.85, false) + mosque(320, 216, 0.5, '#33496f'));
  add('sunset', 'Time passing: the afternoon sun', 'dusk', rg('sunglow', '#ffd68a', '#ffd68a'), () => `<circle cx="200" cy="160" r="70" fill="url(#sunglow)"/><circle cx="200" cy="160" r="34" fill="#ffb347"/>` + `<path d="M0 175 H400 V240 H0Z" fill="#7a3d4a"/>` + `<path d="M130 188 H270 M150 200 H250 M165 212 H235" stroke="#ffcf8a" stroke-width="3" stroke-linecap="round" opacity=".7"/>` + palm(60, 190, 0.8, false) + palm(345, 192, 0.85, false));
  add('heavens', 'The heavens', 'night', MOONGLOW, () => [150, 120, 92, 66].map((r, i) => `<path d="M${200 - r * 1.4} 200 A${r * 1.4} ${r} 0 0 1 ${200 + r * 1.4} 200" stroke="#7aa6ff" stroke-opacity="${0.25 + i * 0.18}" stroke-width="3" fill="none"/>`).join('') + star5(120, 100, 9) + star5(200, 60, 12) + star5(285, 90, 9) + star5(200, 130, 7) + moon(320, 50, 14) + `<path d="M0 205 Q100 190 200 202 T400 198 V240 H0Z" fill="#0c1d3d"/>`);
  add('book', 'The Book and the pen', 'warm', '', () => `<rect x="0" y="170" width="400" height="70" fill="#d9b88a"/><rect x="0" y="170" width="400" height="6" fill="#b88c52"/>` + book(190, 130, 1.5) + pen(320, 120, 1.1, 40) + `<circle cx="330" cy="188" r="5" fill="#1b2a49"/>`);
  add('mosque', 'A mosque', 'dawn', '', () => `<path d="M0 180 Q100 165 200 178 T400 172 V240 H0Z" fill="#2b3f66"/>` + mosque(200, 200, 1.6, '#f6efe0') + star5(80, 50, 6) + star5(330, 70, 5) + `<path d="M0 214 H400 V240 H0Z" fill="#1f3358"/>`);
  add('kaaba', 'The Sacred House', 'day', SUNGLOW, () => sun(340, 44, 16) + `<path d="M0 190 H400 V240 H0Z" fill="#e9dcc0"/><ellipse cx="200" cy="206" rx="170" ry="24" fill="none" stroke="#caa43a" stroke-width="2" stroke-dasharray="6 8"/>` + mountains(150, ['#b79a72', '#c7ac85', '#a58862'], false) + kaaba(190, 150, 1.25));
  add('lantern', 'Light, like a lamp in a niche', 'night', LAMPGLOW, () => lantern(200, 120, 1.25) + star5(60, 50, 5) + star5(350, 60, 5));
  add('scale', 'The balance', 'warm', '', () => `<rect x="0" y="200" width="400" height="40" fill="#d9b88a"/>` + scale(200, 130, 1.35));
  add('cave', 'The cave', 'night', MOONGLOW, () => moon(320, 50, 18) + star5(60, 50, 5) + star5(130, 90, 4) + star5(250, 40, 5) + `<path d="M0 205 H400 V240 H0Z" fill="#2a2420"/>` + cave(190, 150, 1.1) + dog(190, 210, 1.1));
  add('pearls', 'Pearls and coral', 'sea', '', () => `<rect x="0" y="0" width="400" height="240" fill="#2380bd"/><rect x="0" y="0" width="400" height="240" fill="url(#sk)" opacity=".4"/><path d="M0 200 Q100 188 200 200 T400 196 V240 H0Z" fill="#e8d3a3"/>` + coral(60, 215, 1.4) + coral(340, 218, 1.2) + coral(300, 210, 0.8) + pearl(200, 160, 1.5) + `<g fill="#cfeaff" opacity=".7"><circle cx="110" cy="80" r="5"/><circle cx="130" cy="60" r="3"/><circle cx="290" cy="90" r="6"/><circle cx="310" cy="64" r="3.4"/></g>`);
  add('palm', 'Date palms', 'warm', SUNGLOW, () => sun(70, 52, 18) + dunes('#f1cf86', '#e4b865') + palm(150, 200, 1.3) + palm(260, 208, 1.1) + palm(335, 196, 0.8));
  add('fig', 'Fig and olive', 'warm', '', () => `<rect x="0" y="0" width="400" height="240" fill="#f4efd9"/>` + olive(110, 140, 1.5) + fig(280, 160, 1.7) + fig(330, 190, 1.1));
  add('fruit', 'Fruits and grapes', 'warm', '', () => `<rect x="0" y="0" width="400" height="240" fill="#f4efd9"/>` + grapes(110, 160, 1.9) + fig(240, 150, 1.5) + `<g transform="translate(320 160)"><circle r="30" fill="#c8323c"/><path d="M-8 -30 l8 -8 8 8z" fill="#8f2229"/><circle cx="-8" cy="-8" r="6" fill="#e5606a" opacity=".6"/></g>`);
  add('wheat', 'Grain and fields', 'warm', SUNGLOW, () => sun(335, 46, 18) + ground('#e3c26a', '#c9a24a', 150) + [40, 90, 140, 190, 240, 290, 340].map((x, i) => wheat(x, 220 - (i % 2) * 10, 1.4, (i - 3) * 4)).join(''));
  add('quake', 'The earth shaking', 'dark', '', () => mountains(150, ['#6a6258', '#7b7266', '#575049'], false) + `<path d="M0 150 Q100 140 200 150 T400 146 V240 H0Z" fill="#8a7b66"/>` + crack() + `<g fill="#cdbfa6" opacity=".6">${[[90, 140, 22], [140, 150, 16], [300, 142, 24], [350, 150, 14]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}</g>`);
  add('dunes', 'Sand dunes', 'warm', SUNGLOW, () => sun(320, 56, 20) + `<path d="M0 150 Q80 110 170 150 T340 135 T400 140 V240 H0Z" fill="#f1cf86"/><path d="M0 190 Q100 150 200 190 T400 175 V240 H0Z" fill="#e4b865"/><path d="M0 220 Q120 190 240 214 T400 208 V240 H0Z" fill="#d8a54f"/>`);
  add('day', 'The day', 'day', SUNGLOW, () => sun(210, 80, 30) + cloud(80, 60, 1.1) + cloud(330, 50, 0.9) + ground('#6dc067', '#4aa854', 190) + mosque(80, 210, 0.45) + tree(330, 208, 0.9));

  add('coins', 'Gold and silver coins', 'warm', '', () => `<rect x="0" y="0" width="400" height="240" fill="#f4efd9"/>` + [[120, 190, 1], [175, 196, 1], [230, 190, 1], [150, 168, 1], [205, 172, 1], [178, 146, 1]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 8}" rx="40" ry="12" fill="#a67c1a"/><ellipse cx="${x}" cy="${y}" rx="40" ry="12" fill="#e2b93b"/><ellipse cx="${x}" cy="${y}" rx="28" ry="7.5" fill="none" stroke="#a67c1a" stroke-width="2"/>`).join('') + `<path d="M300 60 a26 26 0 1 0 0 0" fill="none"/><circle cx="310" cy="80" r="26" fill="#e2b93b"/><circle cx="318" cy="76" r="21" fill="#f4efd9"/><g transform="translate(330 66)">${'<polygon points="0,-8 2,-2 8,-2 3,2 5,8 0,4 -5,8 -3,2 -8,-2 -2,-2" fill="#c98d1b"/>'}</g>`);

  /* ---------- Islamic geometric pattern (fallback) ---------- */
  function pattern(seed) {
    const hues = [[163, 100, 30], [205, 80, 32], [262, 45, 38], [38, 65, 36], [340, 50, 36], [150, 45, 30]];
    const h = hues[seed % hues.length];
    const c1 = `hsl(${h[0]} ${h[1]}% ${h[2]}%)`, c2 = `hsl(${h[0]} ${h[1]}% ${h[2] + 10}%)`;
    const star = (cx, cy, r, fill, stroke) => `<g transform="translate(${cx} ${cy})"><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="${fill}" stroke="${stroke}" stroke-width="2" transform="rotate(45)"/><circle r="${r * 0.38}" fill="none" stroke="${stroke}" stroke-width="2"/></g>`;
    let o = rect(c1);
    for (let i = -1; i < 6; i++) for (let j = -1; j < 4; j++) {
      const cx = i * 80 + (j % 2 ? 40 : 0), cy = j * 70;
      o += star(cx, cy, 30, c2, '#e8c565');
    }
    o += `<g transform="translate(200 120)"><circle r="58" fill="${c1}" stroke="#e8c565" stroke-width="3"/><g fill="#e8c565">${Array.from({ length: 8 }, (_, i) => `<polygon points="0,-46 9,-14 0,-22 -9,-14" transform="rotate(${i * 45})"/>`).join('')}</g><circle r="14" fill="#e8c565"/><circle r="7" fill="${c1}"/></g>`;
    return wrap(o);
  }

  G.ART = {
    scenes: S,
    pattern,
    render(id, seed) { return S[id] ? S[id].render() : pattern(seed || 0); },
    label(id) { return S[id] ? S[id].label : 'Islamic geometric pattern'; },
  };
})((window.GTV = window.GTV || {}));
