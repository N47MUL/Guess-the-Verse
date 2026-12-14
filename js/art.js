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
    none: svg('b-none', '<circle cx="24" cy="20" r="12" fill="#cfe6f6"/><path d="M16 30l-4 14 12-6 12 6-4-14z" fill="#4fb3e8"/><circle cx="24" cy="20" r="7" fill="#fff" opacity=".7"/>'),
    learner: svg('b-learner', '<circle cx="24" cy="24" r="20" fill="#d8f5e3"/><path d="M24 38V24" stroke="#2a8f4f" stroke-width="3" stroke-linecap="round"/><path d="M24 26C16 26 11 21 11 13c8 0 13 4 13 13z" fill="#6fd69a"/><path d="M24 23c0-7 4-11 13-11 0 8-5 12-13 11z" fill="#23a35d"/>'),
    hunter: svg('b-hunter', '<circle cx="24" cy="24" r="20" fill="#ff7b6b"/><circle cx="24" cy="24" r="14" fill="#fff"/><circle cx="24" cy="24" r="8" fill="#ff7b6b"/><circle cx="24" cy="24" r="3.5" fill="#fff"/><path d="M24 24l14-14" stroke="#7e3410" stroke-width="2.5" stroke-linecap="round"/><path d="M33 8l5 1-1 5z" fill="#ffc83d"/>'),
    keeper: svg('b-keeper', '<path d="M24 4c2 7 11 11 11 22a11 11 0 01-22 0c0-5 3-7 4-11 2 2 3 4 3 6 3-4 4-10 4-17z" fill="#ff8a3d"/><path d="M24 24c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 1 1 2 2 2 3z" fill="#ffd166"/>'),
    star: svg('b-star', '<path d="M24 3l6 13.5 14.5 1.3-11 9.6 3.3 14.3L24 34.2 11.2 41.7l3.3-14.3-11-9.6L18 16.5z" fill="#ffc83d" stroke="#d9a017" stroke-width="2" stroke-linejoin="round"/><path d="M24 11l3.4 8 8.6.8-6.5 5.7" stroke="#fff3c4" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  };
  G.ART = { avatar: (id) => AVATAR[id] || AVATAR.user, badge: (id) => BADGE[id] || BADGE.none };
  /* friendly flat-faced kids (boy with a topi, girl with a hijab) that react to answers: mood = idle | happy | sad */
  function kid(who, mood) {
    const skin = '#f7c59a', mouth = mood === 'happy' ? '<path d="M18 33c1.5 4 10.500 4 12 0z" fill="#b5432f"/>' : mood === 'sad' ? '<path d="M19 35c2-2.500 8-2.500 10 0" stroke="#b5432f" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : '<path d="M19 33c2 2 8 2 10 0" stroke="#b5432f" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    const eyes = mood === 'happy' ? '<path d="M16.500 25q2-3 4 0M27.500 25q2-3 4 0" stroke="#3b2a20" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : '<circle cx="19" cy="25" r="1.800" fill="#3b2a20"/><circle cx="29" cy="25" r="1.800" fill="#3b2a20"/>' + (mood === 'sad' ? '<path d="M15.500 20.500l5 1.500M32.500 20.500l-5 1.500" stroke="#3b2a20" stroke-width="1.300" stroke-linecap="round"/>' : '');
    const cheeks = '<circle cx="15" cy="30" r="2.200" fill="#ff9d8a" opacity=".6"/><circle cx="33" cy="30" r="2.200" fill="#ff9d8a" opacity=".6"/>';
    const arms = mood === 'happy' ? '<path d="M8 40l-3-12M40 40l3-12" stroke="#f7c59a" stroke-width="4" stroke-linecap="round"/>' : '';
    const body = who === 'girl'
      ? `<path d="M6 48c0-9 7-12 18-12s18 3 18 12z" fill="#e8639a"/>${arms}<path d="M24 5C12 5 8 15 8 27c0 6 2 9 4 11h24c2-2 4-5 4-11 0-12-4-22-16-22z" fill="#7c6ae0"/><ellipse cx="24" cy="27" rx="13" ry="12" fill="${skin}"/>`
      : `<path d="M6 48c0-9 7-12 18-12s18 3 18 12z" fill="#2a8fcb"/>${arms}<circle cx="24" cy="27" r="13" fill="${skin}"/><path d="M11 21c0-9 5-13 13-13s13 4 13 13z" fill="#fff" stroke="#d6e4ee" stroke-width="1"/><path d="M11 21h26v2.500H11z" fill="#23a35d"/>`;
    return svg('kid kid-' + mood, body + eyes + cheeks + mouth);
  }
  G.ART.kid = kid;
})(window);