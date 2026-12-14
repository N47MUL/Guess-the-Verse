/* Guess the Verse - level titles (English / Bangla). Humble learner names; none claims a religious rank.
   Levels 1-30 each have a name, grouped into six tiers of five levels. Level 31+ share one closing title. */
(function () {
  const TIERS = [
    { color: '#2e9e5b', t: ['Beginner', 'শুরুর পথে'] },
    { color: '#1f8fb3', t: ['Explorer', 'অনুসন্ধানী'] },
    { color: '#6b6fd6', t: ['Learner', 'শিক্ষার্থী'] },
    { color: '#c47a12', t: ['Reflector', 'চিন্তাশীল'] },
    { color: '#b8476b', t: ['Devoted', 'নিবেদিত'] },
    { color: '#0f7a5a', t: ['Steadfast', 'অবিচল'] },
  ];
  const NAMES = [
    ['Seeker', 'অন্বেষী'], ['First Steps', 'প্রথম পদক্ষেপ'], ['Curious Heart', 'জিজ্ঞাসু মন'], ['Early Riser', 'ভোরের পথিক'], ['Open Page', 'খোলা পাতা'],
    ['Verse Explorer', 'আয়াতের অনুসন্ধানী'], ['Surah Walker', 'সূরার পথচারী'], ['Quiet Listener', 'মনোযোগী শ্রোতা'], ['Word Gatherer', 'শব্দ-সংগ্রাহক'], ['Path Finder', 'পথ-সন্ধানী'],
    ['Eager Student', 'আগ্রহী ছাত্র'], ['Daily Reader', 'নিয়মিত পাঠক'], ['Meaning Seeker', 'অর্থের সন্ধানী'], ['Growing Learner', 'ক্রমবর্ধমান শিক্ষার্থী'], ['Verse Keeper', 'আয়াতের সঙ্গী'],
    ['Thoughtful Reader', 'ভাবুক পাঠক'], ['Patient Learner', 'ধৈর্যশীল শিক্ষার্থী'], ['Heart Opener', 'হৃদয়ের দ্বার'], ['Light Seeker', 'আলোর সন্ধানী'], ['Ponderer', 'গভীর চিন্তক'],
    ['Faithful Learner', 'নিষ্ঠাবান শিক্ষার্থী'], ['Dedicated Reciter', 'নিবেদিত পাঠক'], ['Memory Builder', 'স্মৃতি-নির্মাতা'], ['Consistent Soul', 'ধারাবাহিক মন'], ['Devoted Student', 'একনিষ্ঠ ছাত্র'],
    ['Steady Traveler', 'স্থির পথিক'], ['Enduring Learner', 'অধ্যবসায়ী শিক্ষার্থী'], ['Radiant Mind', 'আলোকিত মন'], ['Humble Scholar-at-Heart', 'বিনয়ী জ্ঞানপিপাসু'], ['Companion of the Quran', 'কুরআনের সঙ্গী'],
  ];
  const LAST = ['Lifelong Student', 'আজীবন শিক্ষার্থী'];
  function titleOf(level, lang) {
    const i = lang === 'bn' ? 1 : 0, n = Math.max(1, level | 0);
    return n > NAMES.length ? LAST[i] : NAMES[n - 1][i];
  }
  const tierOf = (level) => TIERS[Math.min(TIERS.length - 1, Math.floor((Math.max(1, level | 0) - 1) / 5))];
  window.GTV = window.GTV || {};
  window.GTV.TITLES = { NAMES, TIERS, titleOf, tierOf,
    /* small coloured chip, e.g. "Seeker" */
    chip(level) { const lang = window.I18N ? I18N.lang : 'en', t = tierOf(level); return `<span class="lvl-title" style="--tc:${t.color}">${titleOf(level, lang)}</span>`; } };
})();
