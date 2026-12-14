/* Guess the Verse - colourful clip-art for shop avatars and badges (small multi-colour SVGs, animated via css/polish.css) */
(function (G) {
  'use strict';
  const svg = (cls, body) => `<svg class="art ${cls}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${body}</svg>`;
  const AVATAR = {
    user: svg('a-user', '<circle cx="24" cy="18" r="9" fill="#f7c59a"/><path d="M8 44c1-10 7-15 16-15s15 5 16 15z" fill="#4fb3e8"/><path d="M15 16c0-6 4-9 9-9s9 3 9 9c-3-3-6-4-9-4s-6 1-9 4z" fill="#5b3a29"/><circle cx="20.5" cy="19" r="1.3" fill="#3b2a20"/><circle cx="27.5" cy="19" r="1.3" fill="#3b2a20"/><path d="M21 23c1.5 1.5 4.5 1.5 6 0" stroke="#c0623a" stroke-width="1.4" fill="none" stroke-linecap="round"/>'),
    cap: svg('a-cap', '<circle cx="24" cy="26" r="11" fill="#f7c59a"/><path d="M11 20c0-9 6-14 13-14s13 5 13 14z" fill="#fff"/><path d="M11 20h26v4H11z" fill="#23a35d"/><path d="M14 13c2-4 6-6 10-6s8 2 10 6" stroke="#bfe9cf" stroke-width="1.4" fill="none"/><circle cx="20" cy="28" r="1.3" fill="#3b2a20"/><circle cx="28" cy="28" r="1.3" fill="#3b2a20"/><path d="M21 32c1.5 1.5 4.5 1.5 6 0" stroke="#c0623a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M8 44c1-6 6-8 16-8s15 2 16 8z" fill="#23a35d"/>'),
    book: svg('a-book', '<path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2z" fill="#fde9a8" stroke="#d9a017" stroke-width="2" stroke-linejoin="round"/><path d="M24 12v28" stroke="#d9a017" stroke-width="2"/><path d="M10 18c3-.7 7-.4 10 1M10 24c3-.7 7-.4 10 1M38 18c-3-.7-7-.4-10 1M38 24c-3-.7-7-.4-10 1" stroke="#23a35d" stroke-width="2" stroke-linecap="round"/><path d="M33 6l1 2.4 2.6.3-2 1.8.6 2.6-2.2-1.3-2.2 1.3.6-2.6-2-1.8 2.6-.3z" fill="#ffc83d"/>'),
    sprout: svg('a-sprout', '<path d="M24 42V24" stroke="#2a8f4f" stroke-width="3" stroke-linecap="round"/><path d="M24 26C14 26 8 20 8 11c10 0 16 5 16 15z" fill="#6fd69a"/><path d="M24 22c0-8 5-13 15-13 0 9-6 14-15 13z" fill="#23a35d"/><ellipse cx="24" cy="43" rx="12" ry="3" fill="#a8744a"/>'),
    sparkles: svg('a-sparkles', '<path d="M22 6l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#ffc83d"/><path d="M38 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ff7b9c"/><path d="M10 30l1.5 3.5L15 35l-3.5 1.5L10 40l-1.5-3.5L5 35l3.5-1.5z" fill="#4fb3e8"/>'),
    crown: svg('a-crown', '<path d="M5 15l9 9 10-15 10 15 9-9-4 24H9z" fill="#ffc83d" stroke="#d9a017" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="39" width="30" height="5" rx="1.5" fill="#d9a017"/><circle cx="5" cy="14" r="3" fill="#ff7b6b"/><circle cx="24" cy="8" r="3" fill="#4fb3e8"/><circle cx="43" cy="14" r="3" fill="#6fd69a"/><circle cx="24" cy="31" r="3" fill="#ff7b9c"/>'),
  };
  const BADGE = {
    devoted: svg('b-devoted', '<circle cx="24" cy="24" r="20" fill="#fde0ea"/><path d="M24 37C10 28 10 15 18 13c4-1 6 2 6 4 0-2 2-5 6-4 8 2 8 15-6 24z" fill="#e0527f"/><path d="M17 17c1-2 3-2 4-1" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>'),
    steadfast: svg('b-steadfast', '<circle cx="24" cy="24" r="20" fill="#d6f2e8"/><path d="M24 7l13 5v10c0 9-6 15-13 19-7-4-13-10-13-19V12z" fill="#0f9d75"/><path d="M24 7l13 5v10c0 9-6 15-13 19z" fill="#0b7a5a"/><path d="M17 24l5 5 9-10" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    none: svg('b-none', '<circle cx="24" cy="20" r="12" fill="#cfe6f6"/><path d="M16 30l-4 14 12-6 12 6-4-14z" fill="#4fb3e8"/><circle cx="24" cy="20" r="7" fill="#fff" opacity=".7"/>'),
    learner: svg('b-learner', '<circle cx="24" cy="24" r="20" fill="#d8f5e3"/><path d="M24 38V24" stroke="#2a8f4f" stroke-width="3" stroke-linecap="round"/><path d="M24 26C16 26 11 21 11 13c8 0 13 4 13 13z" fill="#6fd69a"/><path d="M24 23c0-7 4-11 13-11 0 8-5 12-13 11z" fill="#23a35d"/>'),
    hunter: svg('b-hunter', '<circle cx="24" cy="24" r="20" fill="#ff7b6b"/><circle cx="24" cy="24" r="14" fill="#fff"/><circle cx="24" cy="24" r="8" fill="#ff7b6b"/><circle cx="24" cy="24" r="3.5" fill="#fff"/><path d="M24 24l14-14" stroke="#7e3410" stroke-width="2.5" stroke-linecap="round"/><path d="M33 8l5 1-1 5z" fill="#ffc83d"/>'),
    keeper: svg('b-keeper', '<path d="M24 4c2 7 11 11 11 22a11 11 0 01-22 0c0-5 3-7 4-11 2 2 3 4 3 6 3-4 4-10 4-17z" fill="#ff8a3d"/><path d="M24 24c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 1 1 2 2 2 3z" fill="#ffd166"/>'),
    star: svg('b-star', '<path d="M24 3l6 13.5 14.5 1.3-11 9.6 3.3 14.3L24 34.2 11.2 41.7l3.3-14.3-11-9.6L18 16.5z" fill="#ffc83d" stroke="#d9a017" stroke-width="2" stroke-linejoin="round"/><path d="M24 11l3.4 8 8.6.8-6.5 5.7" stroke="#fff3c4" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  };
  G.ART = { avatar: (id) => AVATAR[id] || AVATAR.user, badge: (id) => BADGE[id] || BADGE.none };
  /* Original soft, glossy chibi kids (boy with a white topi and kurta, girl with a white hijab) that react to answers.
   * mood = idle | happy | sad. Every call gets its own gradient ids, so several kids can share one page. */
  let kidN = 0;
  function kid(who, mood) {
    const u = 'k' + (++kidN), girl = who === 'girl';
    const defs = `<defs><radialGradient id="${u}s" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffe3c8"/><stop offset="1" stop-color="#f4b98f"/></radialGradient>`
      + `<linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe9f5"/></linearGradient>`
      + `<radialGradient id="${u}i" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#8a5a3a"/><stop offset="1" stop-color="#2b160c"/></radialGradient>`
      + `<linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${girl ? '#ffd1e3' : '#c9ecff'}"/><stop offset="1" stop-color="${girl ? '#ff9fc4' : '#7cc7f2'}"/></linearGradient></defs>`;
    const eye = (cx) => {
      if (mood === 'happy') return `<path d="M${cx - 8} 53q8-12 16 0" stroke="#2b160c" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      const big = mood === 'sad' ? 1.06 : 1;
      return `<ellipse cx="${cx}" cy="52" rx="${8.5 * big}" ry="${10.5 * big}" fill="url(#${u}i)"/><circle cx="${cx - 3}" cy="47.5" r="3.6" fill="#fff"/><circle cx="${cx + 3.5}" cy="56" r="1.8" fill="#fff" opacity=".9"/>`
        + (mood === 'sad' ? `<ellipse cx="${cx}" cy="60" rx="6" ry="2" fill="#bfe6ff" opacity=".75"/>` : '');
    };
    const brows = mood === 'sad' ? '<path d="M28 42l13-5M72 42l-13-5" stroke="#5a3a28" stroke-width="2.6" stroke-linecap="round"/>' : '<path d="M30 39q6-4 12-1M70 39q-6-4-12-1" stroke="#5a3a28" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>';
    const mouth = mood === 'happy' ? '<path d="M39 66q11 14 22 0z" fill="#b5322f"/><path d="M43 70q7 5 14 0q-7-3-14 0z" fill="#ff8a8a"/>'
      : mood === 'sad' ? '<path d="M41 71q9-8 18 0" stroke="#b5322f" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : '<path d="M42 66q8 7 16 0" stroke="#b5322f" stroke-width="3" fill="none" stroke-linecap="round"/>';
    const cheeks = `<ellipse cx="29" cy="64" rx="6" ry="4" fill="#ff7f9a" opacity="${mood === 'sad' ? '.35' : '.6'}"/><ellipse cx="71" cy="64" rx="6" ry="4" fill="#ff7f9a" opacity="${mood === 'sad' ? '.35' : '.6'}"/>`;
    const tear = mood === 'sad' ? '<path d="M30 62q-4 8 0 11q4-3 0-11z" fill="#8fd3ff" stroke="#5fb4ea" stroke-width=".8"/>' : '';
    const hands = mood === 'happy'
      ? `<path d="M30 92L14 66" stroke="url(#${u}s)" stroke-width="9" stroke-linecap="round"/><path d="M70 92L86 66" stroke="url(#${u}s)" stroke-width="9" stroke-linecap="round"/>`
      : mood === 'sad' ? `<circle cx="40" cy="100" r="5.500" fill="url(#${u}s)"/><circle cx="60" cy="100" r="5.500" fill="url(#${u}s)"/>`
      : `<circle cx="31" cy="101" r="5.500" fill="url(#${u}s)"/><circle cx="69" cy="101" r="5.500" fill="url(#${u}s)"/>`;
    const sparks = mood === 'happy' ? '<path d="M8 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffc83d"/><path d="M92 14l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z" fill="#ff7b9c"/>' : '';
    let body, head;
    if (girl) {
      body = `<ellipse cx="50" cy="114" rx="30" ry="6" fill="#000" opacity=".08"/><path d="M26 118c0-20 8-30 24-30s24 10 24 30z" fill="url(#${u}w)" stroke="#d3dff0" stroke-width="1.200"/><path d="M40 90q10 8 20 0" stroke="#ffb3cf" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="101" r="2.200" fill="#ff8fb8"/>${hands}`;
      head = `<path d="M50 8C22 8 12 30 12 54c0 22 10 36 22 40h32c12-4 22-18 22-40C88 30 78 8 50 8z" fill="url(#${u}w)" stroke="#cfdcee" stroke-width="1.500"/><path d="M50 12C28 12 20 30 20 52" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="50" cy="55" rx="31" ry="30" fill="url(#${u}s)"/><path d="M19 48c4-22 18-30 31-30s27 8 31 30c-8-12-18-16-31-16s-23 4-31 16z" fill="url(#${u}w)"/>`;
    } else {
      body = `<ellipse cx="50" cy="114" rx="30" ry="6" fill="#000" opacity=".08"/><path d="M24 118c0-20 8-30 26-30s26 10 26 30z" fill="url(#${u}w)" stroke="#d3dff0" stroke-width="1.200"/><path d="M50 89v22" stroke="#cfdcee" stroke-width="1.500"/><circle cx="45" cy="97" r="1.600" fill="#7cc7f2"/><circle cx="45" cy="105" r="1.600" fill="#7cc7f2"/><path d="M40 89q10 7 20 0" stroke="#7cc7f2" stroke-width="3" fill="none" stroke-linecap="round"/>${hands}`;
      head = `<ellipse cx="14" cy="56" rx="5" ry="7" fill="url(#${u}s)"/><ellipse cx="86" cy="56" rx="5" ry="7" fill="url(#${u}s)"/><ellipse cx="50" cy="54" rx="36" ry="34" fill="url(#${u}s)"/><path d="M15 40c2-10 10-15 35-15s33 5 35 15c-4-4-14-7-35-7s-31 3-35 7z" fill="#4a2c1a"/><path d="M14 38C14 14 30 5 50 5s36 9 36 33z" fill="url(#${u}w)" stroke="#cfdcee" stroke-width="1.500"/><path d="M14 33h72v6H14z" fill="url(#${u}c)"/><path d="M30 8q-4 12-2 25M50 5v28M70 8q4 12 2 25" stroke="#dbe6f3" stroke-width="1.400" fill="none"/><path d="M26 14q6-6 14-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    const face = `${brows}${eye(36)}${eye(64)}<path d="M48 61q2 2 4 0" stroke="#d98a64" stroke-width="2" fill="none" stroke-linecap="round"/>${cheeks}${mouth}${tear}`;
    return `<svg class="art kid kid-${mood}" viewBox="0 0 100 120" aria-hidden="true" focusable="false">${defs}${body}${head}${face}${sparks}</svg>`;
  }
  G.ART.kid = kid;
})(window);