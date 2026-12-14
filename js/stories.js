/* Guess the Verse - Quran Stories quiz: "Whose story is this?", "Which Surah tells this story?" and "What does this Surah teach?".
 * Content lives in the three tables below (FIGURES, TALES, THEMES) so more questions are easy to add: append an entry with
 * English + Bangla text and the Surah number(s). Only well-established accounts that are in the Quran are used; keep wording simple.
 * Plugs into app.js through GTV.UI (routes, MODES, KINDS) and GTV.ENGINE.EXT (Mistake Review rebuild). */
(function (G) {
  'use strict';
  const { ENGINE: E, PROG: PR, I18N, UI } = G;
  const { T, N, $, h, esc, ic, setView, toast, startSession, bindChips, readChips, diffChips, countChips, resultsView, setBest, MODES, KINDS } = UI;
  const { shuffle, pick, nextId, EXT } = E;
  const sn = (n) => I18N.sName(n);

  /* ---------- people in the stories (answer options for "whose story") ---------- */
  const FIGURES = {
    adam: { en: 'Prophet Adam', bn: 'আদম (আ.)' }, nuh: { en: 'Prophet Nuh (Noah)', bn: 'নূহ (আ.)' }, hud: { en: 'Prophet Hud', bn: 'হূদ (আ.)' },
    salih: { en: 'Prophet Salih', bn: 'সালিহ (আ.)' }, ibrahim: { en: 'Prophet Ibrahim (Abraham)', bn: 'ইবরাহিম (আ.)' }, lut: { en: 'Prophet Lut (Lot)', bn: 'লূত (আ.)' },
    yaqub: { en: 'Prophet Yaqub (Jacob)', bn: 'ইয়াকুব (আ.)' }, yusuf: { en: 'Prophet Yusuf (Joseph)', bn: 'ইউসুফ (আ.)' }, ayyub: { en: 'Prophet Ayyub (Job)', bn: 'আইয়ুব (আ.)' },
    shuayb: { en: 'Prophet Shuayb', bn: 'শুআইব (আ.)' }, musa: { en: 'Prophet Musa (Moses)', bn: 'মূসা (আ.)' }, harun: { en: 'Prophet Harun (Aaron)', bn: 'হারুন (আ.)' },
    dawud: { en: 'Prophet Dawud (David)', bn: 'দাঊদ (আ.)' }, sulayman: { en: 'Prophet Sulayman (Solomon)', bn: 'সুলাইমান (আ.)' }, yunus: { en: 'Prophet Yunus (Jonah)', bn: 'ইউনুস (আ.)' },
    zakariya: { en: 'Prophet Zakariya', bn: 'যাকারিয়া (আ.)' }, isa: { en: 'Prophet Isa (Jesus)', bn: 'ঈসা (আ.)' }, muhammad: { en: 'Prophet Muhammad ﷺ', bn: 'মুহাম্মদ (সা.)' },
    maryam: { en: 'Maryam (Mary)', bn: 'মারইয়াম (আ.)' }, luqman: { en: 'Luqman the Wise', bn: 'লুকমান' }, dhulqarnayn: { en: 'Dhul-Qarnayn', bn: 'যুল-কারনাইন' },
    firawn: { en: 'Firʿawn (Pharaoh)', bn: 'ফিরআউন' }, qarun: { en: 'Qarun (Korah)', bn: 'কারূন' }, saba: { en: 'The Queen of Sheba', bn: 'সাবার রানি' },
  };

  /* ---------- "Whose story is this?" d = easy | medium | hard; s = Surah(s) where it is told (first one is shown in the answer) ---------- */
  const TALES = [
    { w: 'adam', d: 'easy', s: [2, 7], en: 'Allah taught him the names of all things. The angels were told to bow to him, but Iblis refused out of pride.', bn: 'আল্লাহ তাঁকে সবকিছুর নাম শিখিয়েছিলেন। ফেরেশতাদের তাঁকে সিজদা করতে বলা হলে ইবলিস অহংকার করে অস্বীকার করেছিল।' },
    { w: 'nuh', d: 'easy', s: [11, 71], en: 'He called his people for a very long time, then built an ark by Allah\'s command when the great flood came.', bn: 'তিনি দীর্ঘ সময় ধরে নিজের জাতিকে আল্লাহর দিকে ডেকেছিলেন, তারপর মহাপ্লাবন আসার সময় আল্লাহর নির্দেশে নৌকা (জাহাজ) বানিয়েছিলেন।' },
    { w: 'ibrahim', d: 'easy', s: [21], en: 'His people threw him into a great fire, but Allah said: "O fire, be cool and safe for Ibrahim."', bn: 'তাঁর জাতি তাঁকে বিশাল আগুনে নিক্ষেপ করেছিল, কিন্তু আল্লাহ বললেন, "হে আগুন, তুমি ইবরাহিমের জন্য শীতল ও নিরাপদ হয়ে যাও।"' },
    { w: 'ibrahim', d: 'medium', s: [21], en: 'He broke the idols of his people into pieces, leaving only the biggest one, so that they would think.', bn: 'তিনি নিজের জাতির মূর্তিগুলো ভেঙে টুকরো করেছিলেন, শুধু সবচেয়ে বড়টি রেখেছিলেন, যাতে তারা ভেবে দেখে।' },
    { w: 'yusuf', d: 'easy', s: [12], en: 'As a boy he dreamed that eleven stars, the sun and the moon were bowing down to him. His brothers later threw him into a well.', bn: 'ছোটবেলায় তিনি স্বপ্নে দেখেছিলেন এগারোটি তারা, সূর্য ও চাঁদ তাঁকে সিজদা করছে। পরে তাঁর ভাইয়েরা তাঁকে কূপে ফেলে দিয়েছিল।' },
    { w: 'musa', d: 'easy', s: [20, 26], en: 'Allah turned his staff into a moving serpent, and later he struck the sea with it so that it parted for his people.', bn: 'আল্লাহ তাঁর লাঠিকে সাপে পরিণত করেছিলেন, পরে লাঠি দিয়ে সাগরে আঘাত করলে সাগর দু\'ভাগ হয়ে তাঁর জাতিকে পথ করে দিয়েছিল।' },
    { w: 'yunus', d: 'easy', s: [37, 21], en: 'He was swallowed by a great fish and called out in the darkness: "There is no god but You, glory be to You! I was among the wrongdoers."', bn: 'একটি বিশাল মাছ তাঁকে গিলে ফেলেছিল, তখন তিনি অন্ধকারের মধ্যে ডাকলেন, "আপনি ছাড়া কোনো ইলাহ নেই, আপনি পবিত্র! আমি অবশ্যই জালিমদের অন্তর্ভুক্ত ছিলাম।"' },
    { w: 'ayyub', d: 'medium', s: [21, 38], en: 'He was tested with great suffering, yet stayed patient and called upon his Lord, who removed his suffering.', bn: 'তিনি কঠিন কষ্টের পরীক্ষায় পড়েছিলেন, তবু ধৈর্য ধরে তাঁর রবকে ডেকেছিলেন, আর আল্লাহ তাঁর কষ্ট দূর করে দিয়েছিলেন।' },
    { w: 'sulayman', d: 'medium', s: [27], en: 'He understood the speech of an ant and of birds, and the wind and the jinn were made to serve him.', bn: 'তিনি পিঁপড়া ও পাখিদের কথা বুঝতেন, আর বাতাস ও জিনকে তাঁর অনুগত করে দেওয়া হয়েছিল।' },
    { w: 'dawud', d: 'medium', s: [34, 38, 2], en: 'Allah gave him the Zabur and made iron soft for him. He also defeated the mighty Jalut (Goliath).', bn: 'আল্লাহ তাঁকে যাবুর দিয়েছিলেন এবং তাঁর জন্য লোহাকে নরম করে দিয়েছিলেন। তিনি শক্তিশালী জালূতকেও পরাজিত করেছিলেন।' },
    { w: 'isa', d: 'easy', s: [19, 3], en: 'He was born to Maryam without a father, and spoke from the cradle as a baby.', bn: 'তিনি পিতা ছাড়াই মারইয়ামের গর্ভে জন্ম নিয়েছিলেন এবং শিশু অবস্থায় দোলনায় কথা বলেছিলেন।' },
    { w: 'salih', d: 'medium', s: [7, 11, 26], en: 'His people, the Thamud, were sent a she-camel as a sign. They harmed her and were then struck by a mighty cry.', bn: 'তাঁর জাতি সামূদকে নিদর্শনস্বরূপ একটি উটনী দেওয়া হয়েছিল। তারা সেটিকে আঘাত করলে তারা এক প্রচণ্ড শব্দে ধ্বংস হয়েছিল।' },
    { w: 'hud', d: 'hard', s: [7, 11, 26], en: 'He called the people of ʿAd, who were proud of their strength and tall buildings, to worship Allah alone.', bn: 'তিনি আদ জাতিকে এক আল্লাহর ইবাদতের দিকে ডেকেছিলেন, যারা নিজেদের শক্তি ও উঁচু দালান নিয়ে গর্ব করত।' },
    { w: 'lut', d: 'medium', s: [7, 11, 26], en: 'He warned his people against their shameful deeds. Only his family (except his wife) was saved, and the town was destroyed.', bn: 'তিনি নিজের জাতিকে তাদের অশ্লীল কাজ থেকে সতর্ক করেছিলেন। তাঁর স্ত্রী ছাড়া পরিবারকে রক্ষা করা হয়েছিল এবং জনপদটি ধ্বংস হয়েছিল।' },
    { w: 'shuayb', d: 'hard', s: [7, 11, 26], en: 'He told the people of Madyan to stop cheating in weights and measures and to be honest in trade.', bn: 'তিনি মাদইয়ানবাসীকে মাপ ও ওজনে কম দেওয়া বন্ধ করে ব্যবসায় সৎ হতে বলেছিলেন।' },
    { w: 'zakariya', d: 'medium', s: [19, 3], en: 'In his old age he quietly asked Allah for a child, and was given the good news of a son named Yahya.', bn: 'বৃদ্ধ বয়সে তিনি নীরবে আল্লাহর কাছে সন্তান চেয়েছিলেন, আর ইয়াহইয়া নামে এক পুত্রের সুসংবাদ পেয়েছিলেন।' },
    { w: 'yaqub', d: 'hard', s: [12], en: 'He lost his beloved son, cried until his eyes turned white from sorrow, yet said: "So patience is beautiful."', bn: 'তিনি প্রিয় পুত্রকে হারিয়ে এত কেঁদেছিলেন যে দুঃখে তাঁর চোখ সাদা হয়ে গিয়েছিল, তবু বলেছিলেন, "সুতরাং সুন্দর ধৈর্যই শ্রেয়।"' },
    { w: 'harun', d: 'hard', s: [20, 25], en: 'He was made a helper and minister to his brother, a great prophet who asked Allah for support in facing Pharaoh.', bn: 'তাঁকে তাঁর ভাইয়ের সাহায্যকারী ও সহযোগী করা হয়েছিল, যে ভাই ফিরআউনের মুখোমুখি হতে আল্লাহর কাছে সাহায্য চেয়েছিলেন।' },
    { w: 'muhammad', d: 'easy', s: [17], en: 'He was taken by night from the Sacred Mosque (Makkah) to the Farthest Mosque (Jerusalem).', bn: 'তাঁকে এক রাতে মসজিদুল হারাম (মক্কা) থেকে মসজিদুল আকসা (বাইতুল মুকাদ্দাস) পর্যন্ত ভ্রমণ করানো হয়েছিল।' },
    { w: 'maryam', d: 'medium', s: [19], en: 'She withdrew to a quiet place, rested beneath a palm tree, and was told to eat its dates and to vow silence.', bn: 'তিনি এক নির্জন স্থানে সরে গিয়েছিলেন, খেজুর গাছের নিচে বিশ্রাম নিয়েছিলেন এবং তাঁকে খেজুর খেতে ও নীরবতার মানত করতে বলা হয়েছিল।' },
    { w: 'luqman', d: 'medium', s: [31], en: 'Allah gave him wisdom. He advised his son: do not associate anything with Allah, be thankful, and keep up the prayer.', bn: 'আল্লাহ তাঁকে হিকমত (প্রজ্ঞা) দিয়েছিলেন। তিনি নিজের ছেলেকে উপদেশ দিয়েছিলেন, আল্লাহর সঙ্গে কাউকে শরিক কোরো না, কৃতজ্ঞ থেকো এবং সালাত কায়েম করো।' },
    { w: 'dhulqarnayn', d: 'hard', s: [18], en: 'A just and powerful ruler who travelled far and built a strong barrier of iron and molten copper to protect a people from Yajuj and Majuj.', bn: 'একজন ন্যায়পরায়ণ ও শক্তিশালী শাসক, যিনি দূর-দূরান্তে ভ্রমণ করেছিলেন এবং লোহা ও গলিত তামা দিয়ে মজবুত প্রাচীর বানিয়ে এক জাতিকে ইয়াজুজ-মাজুজ থেকে রক্ষা করেছিলেন।' },
    { w: 'firawn', d: 'easy', s: [10, 79, 28], en: 'A tyrant ruler who claimed "I am your lord, the most high", and who was drowned in the sea while chasing the people of Musa.', bn: 'এক অত্যাচারী শাসক, যে দাবি করেছিল "আমিই তোমাদের সর্বোচ্চ রব", এবং মূসা (আ.)-এর জাতিকে ধাওয়া করতে গিয়ে সাগরে ডুবে মরেছিল।' },
    { w: 'qarun', d: 'hard', s: [28], en: 'He was given so much wealth that the keys of his treasures were heavy for a group of strong men. He became arrogant and the earth swallowed him.', bn: 'তাকে এত সম্পদ দেওয়া হয়েছিল যে তার ধনভান্ডারের চাবিগুলো একদল শক্তিশালী লোকের জন্যও ভারী ছিল। সে অহংকারী হয়েছিল এবং ভূমি তাকে গ্রাস করেছিল।' },
    { w: 'saba', d: 'hard', s: [27], en: 'She ruled a people who worshipped the sun. After a message from Sulayman brought by a hoopoe, she ended up submitting to Allah together with him.', bn: 'তিনি এমন এক জাতিকে শাসন করতেন যারা সূর্যের পূজা করত। হুদহুদ পাখির আনা সুলাইমান (আ.)-এর চিঠির পর তিনি সুলাইমান (আ.)-এর সঙ্গে আল্লাহর কাছে আত্মসমর্পণ করেছিলেন।' },
  ];

  /* ---------- "Which Surah tells this story?" Only stories with one clear home Surah. x = Surahs that must NOT appear as wrong options ---------- */
  const PLACES = [
    { s: 12, d: 'easy', x: [], en: 'Which Surah tells the story of Yusuf from his dream to the family\'s reunion?', bn: 'কোন সূরায় ইউসুফ (আ.)-এর স্বপ্ন থেকে শুরু করে পরিবারের সঙ্গে পুনর্মিলন পর্যন্ত কাহিনি বলা হয়েছে?' },
    { s: 18, d: 'easy', x: [], en: 'In which Surah do we read about the young men who took shelter in a cave and slept for many years?', bn: 'কোন সূরায় সেই যুবকদের কথা আছে যারা গুহায় আশ্রয় নিয়ে বহু বছর ঘুমিয়েছিল?' },
    { s: 18, d: 'medium', x: [], en: 'In which Surah does Musa travel to meet a servant of Allah who had special knowledge (the story of Musa and al-Khidr)?', bn: 'কোন সূরায় মূসা (আ.) আল্লাহর এক বিশেষ জ্ঞানপ্রাপ্ত বান্দার (খিযির) সঙ্গে সাক্ষাতে যান?' },
    { s: 18, d: 'hard', x: [], en: 'In which Surah is the story of Dhul-Qarnayn told?', bn: 'কোন সূরায় যুল-কারনাইনের কাহিনি বলা হয়েছে?' },
    { s: 105, d: 'easy', x: [], en: 'Which short Surah tells how Allah protected the Kaaba from an army with elephants?', bn: 'কোন ছোট সূরায় বলা হয়েছে, আল্লাহ হাতিবাহিনী থেকে কাবাকে রক্ষা করেছিলেন?' },
    { s: 19, d: 'easy', x: [3], en: 'Which Surah is named after the mother of Isa and tells of his miraculous birth?', bn: 'কোন সূরা ঈসা (আ.)-এর মায়ের নামে এবং তাতে তাঁর অলৌকিক জন্মের কথা আছে?' },
    { s: 31, d: 'easy', x: [], en: 'Which Surah is named after a wise man who advised his son?', bn: 'কোন সূরা এমন এক প্রজ্ঞাবান মানুষের নামে, যিনি নিজের ছেলেকে উপদেশ দিয়েছিলেন?' },
    { s: 27, d: 'medium', x: [34, 38, 21], en: 'Which Surah is named after a tiny creature that warned its fellows about Sulayman\'s army, and also tells of the hoopoe and the Queen of Sheba?', bn: 'কোন সূরা এমন ক্ষুদ্র প্রাণীর নামে, যে সুলাইমান (আ.)-এর বাহিনী সম্পর্কে সঙ্গীদের সতর্ক করেছিল, এবং যেখানে হুদহুদ ও সাবার রানির কথাও আছে?' },
    { s: 71, d: 'easy', x: [11, 7, 26, 23, 54], en: 'Which Surah is named after the prophet who built the ark?', bn: 'কোন সূরা সেই নবীর নামে, যিনি নৌকা (জাহাজ) বানিয়েছিলেন?' },
    { s: 2, d: 'medium', x: [], en: 'Which Surah, the longest in the Quran, is named after a cow in the story of Banu Israil?', bn: 'কুরআনের দীর্ঘতম কোন সূরাটি বনী ইসরাইলের এক গাভির কাহিনির কারণে সেই নামে পরিচিত?' },
    { s: 111, d: 'hard', x: [], en: 'Which short Surah speaks about Abu Lahab, an uncle of the Prophet who opposed him, and his wife?', bn: 'কোন ছোট সূরায় নবী ﷺ-এর বিরোধিতাকারী চাচা আবু লাহাব ও তার স্ত্রীর কথা বলা হয়েছে?' },
  ];
  /* Surahs that are safe wrong options for any place question (none of them tells a story above) */
  const SAFE = [1, 55, 56, 67, 78, 82, 93, 94, 99, 101, 102, 103, 107, 108, 109, 110, 112, 113, 114, 76, 75, 73, 74, 96, 97, 100];

  /* ---------- What each Surah teaches (widely agreed main theme). Each theme must differ clearly from the others. ---------- */
  const THEMES = [
    { s: 1, d: 'easy', en: 'Praising Allah and asking Him to guide us on the straight path', bn: 'আল্লাহর প্রশংসা করা এবং সরল পথের হিদায়াত চাওয়া' },
    { s: 112, d: 'easy', en: 'Allah is One, the Self-Sufficient, and nothing is like Him', bn: 'আল্লাহ এক, অমুখাপেক্ষী এবং কেউ তাঁর সমকক্ষ নয়' },
    { s: 109, d: 'easy', en: 'Clear separation between worshipping Allah alone and worshipping others: "To you your religion, to me mine"', bn: 'এক আল্লাহর ইবাদত ও অন্যদের ইবাদতের মধ্যে স্পষ্ট পার্থক্য: "তোমাদের জন্য তোমাদের দ্বীন, আমার জন্য আমার দ্বীন"' },
    { s: 113, d: 'easy', en: 'Seeking refuge in Allah from the evil of what He created, darkness and envy', bn: 'আল্লাহর সৃষ্টির অনিষ্ট, অন্ধকার ও হিংসুকের হিংসা থেকে তাঁর কাছে আশ্রয় চাওয়া' },
    { s: 114, d: 'easy', en: 'Seeking refuge in Allah from the whisperer who whispers in people\'s hearts', bn: 'মানুষের অন্তরে কুমন্ত্রণাদাতার কুমন্ত্রণা থেকে আল্লাহর কাছে আশ্রয় চাওয়া' },
    { s: 108, d: 'medium', en: 'Allah gave the Prophet abundance, so pray and offer sacrifice for Him alone', bn: 'আল্লাহ নবী ﷺ-কে প্রাচুর্য দিয়েছেন, তাই শুধু তাঁরই জন্য সালাত পড়ুন ও কুরবানি করুন' },
    { s: 110, d: 'medium', en: 'When Allah\'s help and victory come and people enter Islam in crowds, glorify Allah and seek His forgiveness', bn: 'আল্লাহর সাহায্য ও বিজয় এলে এবং মানুষ দলে দলে ইসলামে প্রবেশ করলে তাঁর পবিত্রতা ঘোষণা ও ক্ষমা প্রার্থনা করা' },
    { s: 105, d: 'easy', en: 'Allah protected His House, the Kaaba, from the army of elephants', bn: 'আল্লাহ হাতিবাহিনী থেকে তাঁর ঘর কাবাকে রক্ষা করেছিলেন' },
    { s: 106, d: 'medium', en: 'Be grateful and worship the Lord of this House, who fed the Quraysh and made them safe', bn: 'এই ঘরের রবের ইবাদত করা, যিনি কুরাইশদের খাদ্য দিয়েছেন ও নিরাপদ রেখেছেন' },
    { s: 107, d: 'hard', en: 'Denying the Judgement leads to ignoring orphans and the poor, and to careless prayer', bn: 'বিচার দিবসকে অস্বীকার করলে ইয়াতিম ও অভাবীকে অবহেলা এবং সালাতে উদাসীনতা আসে' },
    { s: 111, d: 'hard', en: 'Abu Lahab\'s wealth and effort did not save him from loss', bn: 'আবু লাহাবের সম্পদ ও চেষ্টা তাকে ক্ষতি থেকে রক্ষা করতে পারেনি' },
    { s: 103, d: 'medium', en: 'All people are at a loss except those who believe, do good, and advise each other to truth and patience', bn: 'ঈমানদার, সৎকর্মশীল এবং একে অপরকে সত্য ও ধৈর্যের উপদেশ দানকারী ছাড়া সব মানুষ ক্ষতির মধ্যে আছে' },
    { s: 102, d: 'hard', en: 'Competing for more worldly things distracts people until they reach the grave', bn: 'দুনিয়ার বেশি বেশি পাওয়ার প্রতিযোগিতা মানুষকে কবরে যাওয়া পর্যন্ত উদাসীন রাখে' },
    { s: 104, d: 'hard', en: 'Woe to those who backbite and mock others, and who pile up wealth', bn: 'ধ্বংস তাদের জন্য যারা পেছনে নিন্দা ও বিদ্রূপ করে এবং সম্পদ জমা করে' },
    { s: 99, d: 'medium', en: 'On the Last Day the earth will shake, and every deed, even an atom\'s weight, will be seen', bn: 'শেষ দিনে পৃথিবী প্রকম্পিত হবে এবং অণু পরিমাণ প্রতিটি আমলও দেখানো হবে' },
    { s: 94, d: 'easy', en: 'With hardship comes ease, so keep striving and turn to your Lord', bn: 'কষ্টের সঙ্গেই স্বস্তি আছে, তাই চেষ্টা চালিয়ে যান এবং রবের দিকে মনোযোগী হোন' },
    { s: 93, d: 'medium', en: 'Allah has not abandoned the Prophet; remember His favours, be kind to the orphan and do not turn away the beggar', bn: 'আল্লাহ নবী ﷺ-কে ত্যাগ করেননি; তাঁর নিয়ামত স্মরণ করুন, ইয়াতিমের প্রতি সদয় হোন এবং ভিক্ষুককে ফিরিয়ে দেবেন না' },
    { s: 96, d: 'medium', en: 'The first revelation: read in the name of your Lord who created, and seek knowledge', bn: 'প্রথম ওহি: আপনার রবের নামে পড়ুন, যিনি সৃষ্টি করেছেন, এবং জ্ঞান অর্জন করুন' },
    { s: 55, d: 'medium', en: 'Counting Allah\'s many blessings: "Which of your Lord\'s favours will you deny?"', bn: 'আল্লাহর অসংখ্য নিয়ামত গণনা: "তোমরা উভয়ে তোমাদের রবের কোন নিয়ামতকে অস্বীকার করবে?"' },
    { s: 56, d: 'hard', en: 'The Day of Judgement, when people will be in three groups', bn: 'কিয়ামতের দিন, যখন মানুষ তিন দলে বিভক্ত হবে' },
    { s: 67, d: 'hard', en: 'Allah\'s kingdom over everything, and life and death as a test of who does best in deeds', bn: 'সবকিছুর উপর আল্লাহর রাজত্ব এবং জীবন ও মৃত্যু, কে সবচেয়ে সুন্দর আমল করে তার পরীক্ষা' },
    { s: 12, d: 'easy', en: 'Patience and trust in Allah through hardship, and forgiveness after wrongdoing', bn: 'কঠিন সময়ে আল্লাহর উপর ধৈর্য ও ভরসা রাখা এবং অন্যায়ের পর ক্ষমা করা' },
    { s: 18, d: 'hard', en: 'Four trials: faith, wealth, knowledge and power, shown through four stories', bn: 'চারটি পরীক্ষা: ঈমান, সম্পদ, জ্ঞান ও ক্ষমতা, যা চারটি কাহিনির মাধ্যমে দেখানো হয়েছে' },
    { s: 31, d: 'medium', en: 'Wisdom: thanking Allah, worshipping Him alone, good manners and respect for parents', bn: 'প্রজ্ঞা: আল্লাহর শুকরিয়া, একমাত্র তাঁরই ইবাদত, উত্তম আচরণ ও পিতামাতার প্রতি সম্মান' },
    { s: 49, d: 'hard', en: 'Good manners and brotherhood: no mocking, no suspicion, no backbiting', bn: 'উত্তম আচরণ ও ভ্রাতৃত্ব: বিদ্রূপ, সন্দেহ ও গিবত নয়' },
    { s: 71, d: 'hard', en: 'Nuh calling his people to Allah night and day, and asking them to seek forgiveness', bn: 'নূহ (আ.) দিনরাত নিজের জাতিকে আল্লাহর দিকে ডাকছেন এবং ক্ষমা চাইতে বলছেন' },
    { s: 76, d: 'hard', en: 'The reward of the righteous who feed the poor, the orphan and the captive for Allah\'s sake', bn: 'সৎকর্মশীলদের পুরস্কার, যারা আল্লাহর সন্তুষ্টির জন্য অভাবী, ইয়াতিম ও বন্দিকে খাবার দেয়' },
  ];

  /* Themes that sound alike must never be options in the same question */
  const CLASH = new Set(['113:114', '105:106', '12:94', '12:103', '94:103', '55:108', '55:93', '102:104', '104:107'].flatMap((k) => { const [a, b] = k.split(':'); return [a + ':' + b, b + ':' + a]; }));
  const clash = (a, b) => CLASH.has(a + ':' + b);
  const pickOthers = (self) => { const out = []; for (const k of shuffle(THEMES.map((x, i) => i))) { const o = THEMES[k]; if (o.s !== self.s && !clash(o.s, self.s) && !out.some((p) => p.s === o.s || clash(p.s, o.s))) out.push(o); if (out.length === 3) break; } return out; };

  /* ---------- question builders ---------- */
  const TIME = { easy: 20, medium: 22, hard: 24 };   // seconds: clues are read, not just glanced at
  const uniq = (arr) => [...new Set(arr)];
  const clue = (en, bn, s) => ({ s, a: 1, ar: '', w: 1, en, bn });
  const finish = (q) => Object.assign({ id: nextId(), noAudio: true }, q);

  /* kind 1: whose story is this? */
  function whoQ(i, diff) {
    const t = TALES[i]; if (!t) return null;
    const wrong = shuffle(Object.keys(FIGURES).filter((k) => k !== t.w)).slice(0, 3);
    const opts = shuffle([t.w].concat(wrong)).map((k) => ({ k, ok: k === t.w, tx: FIGURES[k] }));
    return finish({
      kind: 'story', st: 'who', diff: diff || t.d, pk: 'q.story.who', verse: clue(t.en, t.bn, t.s[0]), show: { ar: false, bn: true }, options: opts, answer: opts.findIndex((o) => o.ok),
      time: TIME[diff || t.d], audio: { s: t.s[0], a: 1, auto: false }, fb: { who: t.w, s: t.s }, src: { t: 'story', s: t.s[0], a: i * 10 + 1, d: diff || t.d },
    });
  }
  /* kind 2: which Surah tells this story? */
  function placeQ(i, diff) {
    const p = PLACES[i]; if (!p) return null;
    const wrong = shuffle(SAFE.filter((n) => n !== p.s && !p.x.includes(n))).slice(0, 3);
    const opts = shuffle([p.s].concat(wrong)).map((n) => Object.assign(E.surahOpt(n), { ok: n === p.s }));
    return finish({
      kind: 'story', st: 'place', diff: diff || p.d, pk: 'q.story.place', verse: clue(p.en, p.bn, p.s), show: { ar: false, bn: true }, options: opts, answer: opts.findIndex((o) => o.ok),
      time: TIME[diff || p.d], audio: { s: p.s, a: 1, auto: false }, fb: { s: p.s }, src: { t: 'story', s: p.s, a: i * 10 + 2, d: diff || p.d },
    });
  }
  /* kind 3: what does this Surah teach? (the Surah name is shown) / kind 4: which Surah teaches this? */
  function themeQ(i, diff, rev) {
    const t = THEMES[i]; if (!t) return null;
    const picks = pickOthers(t);
    const sName = G.SURAHS[t.s - 1];
    if (!rev) {
      const opts = shuffle([t].concat(picks)).map((x) => ({ ok: x === t, tx: { en: x.en, bn: x.bn } }));
      return finish({
        kind: 'story', st: 'theme', diff: diff || t.d, pk: 'q.story.theme', pp: { sn: t.s }, verse: { s: t.s, a: 1, ar: sName.ar, w: 1, en: '', bn: '' }, partial: sName.ar, show: { ar: 'partial', bn: false },
        options: opts, answer: opts.findIndex((o) => o.ok), time: TIME[diff || t.d] + 6, audio: { s: t.s, a: 1, auto: false }, fb: { s: t.s }, src: { t: 'story', s: t.s, a: i * 10 + 3, d: diff || t.d },
      });
    }
    const wrongS = picks.map((x) => x.s);
    const opts = shuffle([t.s].concat(wrongS)).map((n) => Object.assign(E.surahOpt(n), { ok: n === t.s }));
    return finish({
      kind: 'story', st: 'themeS', diff: diff || t.d, pk: 'q.story.themeS', verse: clue(t.en, t.bn, t.s), show: { ar: false, bn: true }, options: opts, answer: opts.findIndex((o) => o.ok),
      time: TIME[diff || t.d], audio: { s: t.s, a: 1, auto: false }, fb: { s: t.s }, src: { t: 'story', s: t.s, a: i * 10 + 4, d: diff || t.d },
    });
  }

  /* Every playable question is (kind, index). Mistake Review rebuilds from src.a = index * 10 + kind. */
  const POOL = [];
  TALES.forEach((_, i) => POOL.push({ k: 1, i, d: TALES[i].d }));
  PLACES.forEach((_, i) => POOL.push({ k: 2, i, d: PLACES[i].d }));
  THEMES.forEach((_, i) => { POOL.push({ k: 3, i, d: THEMES[i].d }); POOL.push({ k: 4, i, d: THEMES[i].d }); });
  const build = (k, i, d) => (k === 1 ? whoQ(i, d) : k === 2 ? placeQ(i, d) : themeQ(i, d, k === 4));
  EXT.story = (src) => build(src.a % 10, Math.floor(src.a / 10), src.d);

  function storyQuiz(diff, count) {
    const want = (n) => (diff === 'mixed' ? (n < count * 0.35 ? 'easy' : n < count * 0.75 ? 'medium' : 'hard') : diff);
    const out = [], used = new Set(), usedTheme = new Set();
    let guard = 0;
    while (out.length < count && guard++ < 600) {
      const d = want(out.length);
      let c = shuffle(POOL.filter((p) => p.d === d && !used.has(p.k + ':' + p.i)));
      if (!c.length || guard > 300) c = shuffle(POOL.filter((p) => !used.has(p.k + ':' + p.i)));
      if (!c.length) break;
      // keep the mix varied: do not ask the same Surah theme twice in one quiz (both directions)
      const p = c.find((x) => (x.k < 3 || !usedTheme.has(THEMES[x.i].s))) || c[0];
      used.add(p.k + ':' + p.i); if (p.k >= 3) usedTheme.add(THEMES[p.i].s);
      const q = build(p.k, p.i, p.d); if (q) out.push(q);
    }
    return out;
  }

  /* ---------- answer explanations ---------- */
  KINDS.story = {
    reveal() {},
    explain(q) {
      if (q.st === 'who') {
        const f = FIGURES[q.fb.who], surahs = q.fb.s.slice(0, 3).map((n) => esc(sn(n))).join(', ');
        return T('fb.story.who', { who: esc(f[I18N.lang] || f.en), surahs });
      }
      if (q.st === 'place') return T('fb.story.place', { name: esc(sn(q.fb.s)) });
      const th = THEMES.find((x) => x.s === q.fb.s);
      return T('fb.story.theme', { name: esc(sn(q.fb.s)), t: esc(th[I18N.lang] || th.en) });
    },
  };

  /* ---------- setup page and route ---------- */
  const id = 'stories';
  const view = () => {
    const v = h(`<div class="setup card"><p class="eyebrow">${ic('book')} ${T('stories.eyebrow')}</p><h1>${T('m.stories.title')}</h1><p class="lead">${T('stories.lead')}</p>
      <div class="setup-grid"><div><h3>${ic('flame')} ${T('common.diff')}</h3>${diffChips('s2', true, 'mixed')}</div>
      <div><h3>${ic('list')} ${T('common.count')}</h3>${countChips([5, 10, 15], 10)}</div></div>
      <p class="note">${ic('info')} <span>${T('stories.note')}</span></p>
      <div class="row"><button class="btn primary big" id="go">${UI.ICON.play} ${T('n.start')}</button><a class="btn ghost" href="#/">${ic('back')} ${T('common.back')}</a></div></div>`);
    setView(v, id); bindChips(v);
    $('#go', v).onclick = () => {
      const qs = storyQuiz(readChips(v, 'diff'), +readChips(v, 'count'));
      if (!qs.length) { toast(T('s.err')); return; }
      startSession({ mode: id, icon: 'book', labelKey: 'm.stories.title', bestKey: id, rounds: [{ questions: qs, mult: 1, lifelines: 1 }] });
    };
  };
  UI.routes['#/' + id] = view;
  MODES[id] = { finish(sess) { const nb = setBest(id, sess.score); resultsView({ title: () => T('m.stories.title'), sess, accKey: id, extra: { newBest: nb }, again: view }); } };

  G.STORIES = { TALES, PLACES, THEMES, FIGURES, POOL, storyQuiz, build };
  G.APP.route();
})((window.GTV = window.GTV || {}));
