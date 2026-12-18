/* Guess the Verse - content tables for the Adventure modes and the new quiz types (English + Bangla).
 * Only well-known accounts from the Quran are used. To add more, append an entry to a table below. */
(function (G) {
  'use strict';
  const D = {};

  /* ---------- Story chains: events of a prophet's story in order (Story Chain, Daily Story card) ----------
   * ic = illustration (emoji), s = Surah(s) where it is told, ev = events in the right order */
  D.CHAINS = [
    { id: 'yusuf', ic: '🌟', s: [12], who: { en: 'Prophet Yusuf (Joseph)', bn: 'ইউসুফ (আ.)' }, ev: [
      { ic: '🌙', en: 'Yusuf dreams of eleven stars, the sun and the moon bowing to him', bn: 'ইউসুফ স্বপ্নে দেখেন এগারোটি তারা, সূর্য ও চাঁদ তাঁকে সিজদা করছে' },
      { ic: '🕳️', en: 'His brothers throw him into a well', bn: 'ভাইয়েরা তাঁকে কূপে ফেলে দেয়' },
      { ic: '🐪', en: 'A caravan finds him and he is sold in Egypt', bn: 'একটি কাফেলা তাঁকে পায় এবং মিসরে বিক্রি করে দেয়' },
      { ic: '⛓️', en: 'He is sent to prison and explains the dreams of two prisoners', bn: 'তাঁকে কারাগারে পাঠানো হয় এবং তিনি দুই বন্দির স্বপ্নের ব্যাখ্যা দেন' },
      { ic: '👑', en: 'He becomes a trusted minister and his family is reunited', bn: 'তিনি বিশ্বস্ত মন্ত্রী হন এবং পরিবারের সঙ্গে মিলিত হন' } ] },
    { id: 'nuh', ic: '🚢', s: [71, 11, 23], who: { en: 'Prophet Nuh (Noah)', bn: 'নূহ (আ.)' }, ev: [
      { ic: '📣', en: 'Nuh calls his people to worship Allah for a very long time', bn: 'নূহ দীর্ঘ সময় ধরে নিজের জাতিকে আল্লাহর ইবাদতের দিকে ডাকেন' },
      { ic: '🔨', en: 'Allah tells him to build an ark', bn: 'আল্লাহ তাঁকে একটি নৌকা বানাতে বলেন' },
      { ic: '🌧️', en: 'The great flood begins and he boards with the believers and pairs of animals', bn: 'মহাপ্লাবন শুরু হয় এবং তিনি মুমিনদের ও জোড়ায় জোড়ায় প্রাণী নিয়ে নৌকায় ওঠেন' },
      { ic: '🌊', en: 'The disbelievers are drowned', bn: 'অবিশ্বাসীরা ডুবে যায়' },
      { ic: '⛰️', en: 'The ark comes to rest on Mount Judi', bn: 'নৌকা জূদী পাহাড়ে থামে' } ] },
    { id: 'ibrahim', ic: '🔥', s: [21, 37, 14, 2], who: { en: 'Prophet Ibrahim (Abraham)', bn: 'ইবরাহিম (আ.)' }, ev: [
      { ic: '🗿', en: 'Ibrahim breaks the idols of his people', bn: 'ইবরাহিম নিজের জাতির মূর্তিগুলো ভেঙে ফেলেন' },
      { ic: '🔥', en: 'He is thrown into a great fire and Allah makes it cool and safe', bn: 'তাঁকে বিশাল আগুনে ফেলা হয় আর আল্লাহ তা শীতল ও নিরাপদ করে দেন' },
      { ic: '🏜️', en: 'He leaves Hajar and baby Ismail in the valley of Makkah', bn: 'তিনি হাজেরা ও শিশু ইসমাঈলকে মক্কার উপত্যকায় রেখে আসেন' },
      { ic: '🐏', en: 'He is ready to sacrifice his son, and Allah sends a ram instead', bn: 'তিনি পুত্রকে কুরবানি করতে প্রস্তুত হন, আল্লাহ বদলে একটি দুম্বা পাঠান' },
      { ic: '🕋', en: 'Ibrahim and Ismail raise the foundations of the Kaaba', bn: 'ইবরাহিম ও ইসমাঈল কাবার ভিত্তি উঠান' } ] },
    { id: 'musa', ic: '🪄', s: [28, 20, 26], who: { en: 'Prophet Musa (Moses)', bn: 'মূসা (আ.)' }, ev: [
      { ic: '🧺', en: 'His mother places baby Musa in the river', bn: 'মা শিশু মূসাকে নদীতে ভাসিয়ে দেন' },
      { ic: '🏃', en: 'Musa leaves Egypt and reaches Madyan', bn: 'মূসা মিসর ছেড়ে মাদইয়ানে পৌঁছান' },
      { ic: '🔥', en: 'Allah speaks to him and gives him the staff sign', bn: 'আল্লাহ তাঁর সঙ্গে কথা বলেন এবং লাঠির নিদর্শন দেন' },
      { ic: '🐍', en: 'His staff swallows the magicians\' tricks before Pharaoh', bn: 'ফিরআউনের সামনে তাঁর লাঠি জাদুকরদের কৌশল গিলে ফেলে' },
      { ic: '🌊', en: 'The sea splits and Bani Israel cross safely', bn: 'সাগর দুভাগ হয় এবং বনি ইসরাঈল নিরাপদে পার হয়' } ] },
    { id: 'yunus', ic: '🐋', s: [37, 21, 10], who: { en: 'Prophet Yunus (Jonah)', bn: 'ইউনুস (আ.)' }, ev: [
      { ic: '😔', en: 'Yunus leaves his people in distress', bn: 'ইউনুস মন খারাপ করে নিজের জাতিকে ছেড়ে যান' },
      { ic: '🚢', en: 'He boards a ship and is cast into the sea', bn: 'তিনি জাহাজে ওঠেন এবং সাগরে নিক্ষিপ্ত হন' },
      { ic: '🐋', en: 'A great fish swallows him', bn: 'একটি বিশাল মাছ তাঁকে গিলে ফেলে' },
      { ic: '🤲', en: 'In the darkness he calls: there is no god but You, glory be to You', bn: 'অন্ধকারে তিনি ডাকেন: আপনি ছাড়া কোনো ইলাহ নেই, আপনি পবিত্র' },
      { ic: '🌿', en: 'Allah saves him and he is placed on the shore', bn: 'আল্লাহ তাঁকে রক্ষা করেন এবং তীরে পৌঁছে দেন' } ] },
    { id: 'ayyub', ic: '🌱', s: [21, 38], who: { en: 'Prophet Ayyub (Job)', bn: 'আইয়ুব (আ.)' }, ev: [
      { ic: '🏡', en: 'Ayyub lives with health, family and blessings', bn: 'আইয়ুব সুস্থতা, পরিবার ও নিয়ামতের মধ্যে ছিলেন' },
      { ic: '🤒', en: 'He is tested with illness and loss', bn: 'তাঁকে অসুস্থতা ও ক্ষতির পরীক্ষায় ফেলা হয়' },
      { ic: '🤲', en: 'He stays patient and calls upon his Lord', bn: 'তিনি ধৈর্য ধরেন এবং প্রতিপালককে ডাকেন' },
      { ic: '💧', en: 'Allah tells him to strike the ground and a spring flows', bn: 'আল্লাহ তাঁকে মাটিতে আঘাত করতে বলেন, ফলে একটি ঝরনা বের হয়' },
      { ic: '🌟', en: 'He is healed and blessed again', bn: 'তিনি সুস্থ হন এবং আবার নিয়ামতপ্রাপ্ত হন' } ] },
  ];

  /* ---------- Prophet Timeline: chronological order (well-known order), plus a one-line story hint for matching ---------- */
  D.PROPHETS = [
    { id: 'adam', ic: '🌍', en: 'Adam', bn: 'আদম (আ.)', h: { en: 'The first human. Allah taught him the names and the angels bowed to him.', bn: 'প্রথম মানুষ। আল্লাহ তাঁকে নাম শিখিয়েছিলেন আর ফেরেশতারা সিজদা করেছিল।' } },
    { id: 'nuh', ic: '🚢', en: 'Nuh', bn: 'নূহ (আ.)', h: { en: 'He built the ark when the great flood came.', bn: 'মহাপ্লাবনের সময় তিনি নৌকা বানিয়েছিলেন।' } },
    { id: 'hud', ic: '🌪️', en: 'Hud', bn: 'হূদ (আ.)', h: { en: 'He was sent to the proud people of ʿAd.', bn: 'তিনি শক্তির অহংকারী আদ জাতির কাছে প্রেরিত হন।' } },
    { id: 'salih', ic: '🐪', en: 'Salih', bn: 'সালিহ (আ.)', h: { en: 'A she-camel was sent as a sign to the Thamud.', bn: 'সামূদ জাতির কাছে নিদর্শন হিসেবে একটি উটনী পাঠানো হয়।' } },
    { id: 'ibrahim', ic: '🔥', en: 'Ibrahim', bn: 'ইবরাহিম (আ.)', h: { en: 'The fire became cool and safe for him; he raised the Kaaba.', bn: 'আগুন তাঁর জন্য শীতল ও নিরাপদ হয়; তিনি কাবা নির্মাণ করেন।' } },
    { id: 'lut', ic: '🏚️', en: 'Lut', bn: 'লূত (আ.)', h: { en: 'He warned his town; only his family (except his wife) was saved.', bn: 'তিনি নিজের শহরকে সতর্ক করেন; স্ত্রী ছাড়া তাঁর পরিবার রক্ষা পায়।' } },
    { id: 'yusuf', ic: '🕳️', en: 'Yusuf', bn: 'ইউসুফ (আ.)', h: { en: 'Thrown in a well as a boy, he later became a minister in Egypt.', bn: 'ছোটবেলায় কূপে নিক্ষিপ্ত হন, পরে মিসরের মন্ত্রী হন।' } },
    { id: 'musa', ic: '🌊', en: 'Musa', bn: 'মূসা (আ.)', h: { en: 'His staff turned into a serpent and the sea split for his people.', bn: 'তাঁর লাঠি সাপ হয়ে যায় আর তাঁর জাতির জন্য সাগর দুভাগ হয়।' } },
    { id: 'dawud', ic: '🎶', en: 'Dawud', bn: 'দাঊদ (আ.)', h: { en: 'He received the Zabur and defeated Jalut (Goliath).', bn: 'তিনি যাবুর পান এবং জালুতকে পরাজিত করেন।' } },
    { id: 'sulayman', ic: '🐜', en: 'Sulayman', bn: 'সুলাইমান (আ.)', h: { en: 'He understood the speech of ants and birds.', bn: 'তিনি পিঁপড়া ও পাখির কথা বুঝতেন।' } },
    { id: 'isa', ic: '👶', en: 'Isa', bn: 'ঈসা (আ.)', h: { en: 'Born to Maryam without a father; he spoke from the cradle.', bn: 'মারইয়ামের গর্ভে পিতা ছাড়া জন্ম; তিনি দোলনায় কথা বলেন।' } },
    { id: 'muhammad', ic: '🌙', en: 'Muhammad ﷺ', bn: 'মুহাম্মদ (সা.)', h: { en: 'The last messenger, to whom the Quran was revealed.', bn: 'শেষ রাসূল, যাঁর ওপর কুরআন নাজিল হয়।' } },
  ];

  /* ---------- Who is speaking? [surah, ayah, speaker, who-id]. Speaker: allah | prophet | angel ---------- */
  D.SPEAKERS = [
    [2, 152, 'allah'], [2, 186, 'allah'], [15, 9, 'allah'], [51, 56, 'allah'], [21, 69, 'allah'], [20, 14, 'allah'], [20, 12, 'allah'],
    [12, 4, 'prophet', 'Yusuf', 'ইউসুফ (আ.)'], [21, 87, 'prophet', 'Yunus', 'ইউনুস (আ.)'], [20, 25, 'prophet', 'Musa', 'মূসা (আ.)'], [37, 102, 'prophet', 'Ibrahim', 'ইবরাহিম (আ.)'],
    [19, 30, 'prophet', 'Isa', 'ঈসা (আ.)'], [28, 24, 'prophet', 'Musa', 'মূসা (আ.)'], [14, 40, 'prophet', 'Ibrahim', 'ইবরাহিম (আ.)'], [21, 83, 'prophet', 'Ayyub', 'আইয়ুব (আ.)'],
    [12, 84, 'prophet', 'Yaqub', 'ইয়াকুব (আ.)'], [71, 26, 'prophet', 'Nuh', 'নূহ (আ.)'], [7, 23, 'prophet', 'Adam', 'আদম (আ.)'],
    [19, 19, 'angel', 'Jibril', 'জিবরাইল'], [11, 81, 'angel'], [3, 42, 'angel'], [15, 53, 'angel'], [3, 45, 'angel'],
  ];

  /* ---------- Meaning Match: [Arabic, English, Bangla] ---------- */
  D.WORDS = [
    ['رَبّ', 'Lord', 'প্রতিপালক', 'rabb'], ['كِتَاب', 'Book', 'কিতাব', 'kitaab'], ['يَوْم', 'Day', 'দিন', 'yawm'], ['لَيْل', 'Night', 'রাত', 'layl'], ['شَمْس', 'Sun', 'সূর্য', 'shams'], ['قَمَر', 'Moon', 'চাঁদ', 'qamar'],
    ['سَمَاء', 'Sky', 'আকাশ', 'samaa’'], ['أَرْض', 'Earth', 'পৃথিবী', 'ard'], ['مَاء', 'Water', 'পানি', 'maa’'], ['نَار', 'Fire', 'আগুন', 'naar'], ['جَنَّة', 'Paradise', 'জান্নাত', 'jannah'], ['نُور', 'Light', 'আলো', 'noor'],
    ['عِلْم', 'Knowledge', 'জ্ঞান', '’ilm'], ['صَبْر', 'Patience', 'ধৈর্য', 'sabr'], ['رَحْمَة', 'Mercy', 'দয়া', 'rahmah'], ['صَلَاة', 'Prayer', 'নামাজ', 'salaah'], ['قَلْب', 'Heart', 'অন্তর', 'qalb'], ['رَسُول', 'Messenger', 'রাসূল', 'rasool'],
    ['مَلَك', 'Angel', 'ফেরেশতা', 'malak'], ['سَلَام', 'Peace', 'শান্তি', 'salaam'], ['حَمْد', 'Praise', 'প্রশংসা', 'hamd'], ['هُدَى', 'Guidance', 'পথনির্দেশ', 'hudaa'], ['حَقّ', 'Truth', 'সত্য', 'haqq'], ['جَبَل', 'Mountain', 'পাহাড়', 'jabal'],
    ['بَحْر', 'Sea', 'সমুদ্র', 'bahr'], ['شَجَرَة', 'Tree', 'গাছ', 'shajarah'], ['طَعَام', 'Food', 'খাবার', 'ta’aam'], ['أَخ', 'Brother', 'ভাই', 'akh'], ['أَب', 'Father', 'পিতা', 'ab'], ['أُمّ', 'Mother', 'মা', 'umm'],
    ['بَيْت', 'House', 'ঘর', 'bayt'], ['مَال', 'Wealth', 'সম্পদ', 'maal'], ['ذِكْر', 'Remembrance', 'স্মরণ', 'dhikr'], ['دِين', 'Religion', 'ধর্ম', 'deen'], ['ظُلُمَات', 'Darknesses', 'অন্ধকারসমূহ', 'dhulumaat'], ['مَطَر', 'Rain', 'বৃষ্টি', 'matar'],
    ['رِيَاح', 'Winds', 'বাতাস', 'riyaah'], ['سَفِينَة', 'Ship', 'নৌকা', 'safeenah'], ['نَجْم', 'Star', 'তারা', 'najm'], ['عَيْن', 'Eye', 'চোখ', '’ayn'], ['يَد', 'Hand', 'হাত', 'yad'], ['لِسَان', 'Tongue', 'জিহ্বা', 'lisaan'],
    ['خَيْر', 'Good', 'কল্যাণ', 'khayr'], ['ذَنْب', 'Sin', 'পাপ', 'dhanb'], ['تَوْبَة', 'Repentance', 'তওবা', 'tawbah'], ['جَهَنَّم', 'Hellfire', 'জাহান্নাম', 'jahannam'], ['إِيمَان', 'Faith', 'ঈমান', 'eemaan'], ['شُكْر', 'Gratitude', 'কৃতজ্ঞতা', 'shukr'],
    ['صِرَاط', 'Path', 'পথ', 'siraat'], ['عَبْد', 'Servant', 'বান্দা', '’abd'], ['كَلِمَة', 'Word', 'বাণী', 'kalimah'], ['فَجْر', 'Dawn', 'ভোর', 'fajr'],
  ];

  /* ---------- Detective / Escape: Surahs worth asking about (all have a clear identity) ---------- */
  D.FAMOUS_SURAHS = [1, 2, 3, 12, 18, 19, 21, 36, 55, 56, 67, 71, 78, 87, 89, 93, 94, 95, 96, 97, 99, 101, 103, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 17, 19, 20, 24, 27, 28, 31, 48, 49, 50, 54, 62, 65, 66, 75, 76, 82, 85, 91, 92, 100, 102, 104];

  G.ADVDATA = D;
})((window.GTV = window.GTV || {}));
