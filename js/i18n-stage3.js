/* Guess the Verse - strings for Stage 3 (Learn Mode, Juz Mode, Memorisation Test, Duel Mode, Kids Mode).
 * NOTE for proofreading: the Bangla below was written for this release and should be read by a native speaker. */
(function (G) {
  'use strict';
  const en = {
    'home.s3': 'Learn and have fun',
    'm.learn.tag': 'New', 'm.learn.title': 'Learn Mode', 'm.learn.sub': 'Flashcards by Surah: read, listen, then mark what you know.',
    'm.juz.tag': 'New', 'm.juz.title': 'Juz Mode', 'm.juz.sub': 'Pick a Juz from 1 to 30 and play quizzes from its verses.',
    'm.memo.tag': 'New', 'm.memo.title': 'Memorisation Test', 'm.memo.sub': 'Words are hidden. Fill the gaps from memory.',
    'm.duel.tag': 'New', 'm.duel.title': 'Duel Mode', 'm.duel.sub': 'Two players, one device. Same questions, who wins?',
    'm.kids.tag': 'New', 'm.kids.title': 'Kids Mode', 'm.kids.sub': 'Short Surahs, big buttons, easy questions and no timer.',
    'learn.known': 'Known: {n}', 'memo.due': 'Due: {n}',
    /* Learn */
    'learn.eyebrow': 'Flashcards', 'learn.lead': 'Choose a Surah. Each card shows the verse with its transliteration and recitation. Tap "Show meaning", then tell the app if you know it.',
    'learn.pick': 'Choose a Surah', 'learn.progress': '{k} of {n} verses known', 'learn.start': 'Study the next {n}', 'learn.restart': 'Start this Surah again',
    'learn.card': 'Card {i} of {n}', 'learn.show': 'Show meaning', 'learn.know': 'I know it', 'learn.again': 'Review again', 'learn.note': 'Cards you mark "Review again" come back at the end of the round. Each newly known verse gives +{xp} XP. Your progress stays on this device.',
    'learn.done': 'Round complete', 'learn.done.s': 'You know {k} cards and {r} need another look.', 'learn.more': 'Next round', 'learn.allknown': 'You know every verse of this Surah. Well done!', 'learn.surahs': 'Surahs', 'learn.listen': 'Listen',
    /* Juz */
    'juz.lead': 'Choose a Juz. The questions use only the verses inside it.', 'juz.pick': 'Choose a Juz', 'juz.n': 'Juz {n}', 'juz.range': 'From {a} to {b}', 'juz.verses': '{n} verses',
    'juz.note': 'Juz boundaries come from Al-Quran Cloud (api.alquran.cloud) and were checked against the bundled text for all 6,236 verses.', 'juz.selected': 'Selected: Juz {n}',
    /* Memorisation */
    'memo.eyebrow': 'Recall', 'memo.lead': 'Some words of a verse are hidden. Tap the right words to fill the gaps. Verses you miss come back sooner.',
    'memo.scope': 'Which verses?', 'memo.amma': 'Juz Amma (Surahs 78 to 114)', 'memo.level': 'How much is hidden?', 'memo.l.easy': 'One word', 'memo.l.medium': 'Three words', 'memo.l.hard': 'Half the verse',
    'memo.review': 'Review weak verses ({n})', 'memo.noreview': 'No weak verses are due. Keep practising!', 'memo.sr': 'Spaced repetition: a verse you recall comes back after 1, 3, 7, 14 and then 30 days. A verse you miss comes back right away.',
    'memo.q': 'Fill the missing words', 'memo.qn': 'Verse {i} of {n}', 'memo.tip': 'Tap a word to put it in the next gap. Tap a filled gap to take the word back.', 'memo.check': 'Check', 'memo.reset': 'Clear', 'memo.left': '{n} to go',
    'memo.ok': 'All correct!', 'memo.bad': 'Not quite. The right words are shown in green.', 'memo.next': 'Next verse', 'memo.finish': 'See result', 'memo.box': 'Next review: {d}', 'memo.back': 'Back soon',
    'memo.done': 'Memorisation result', 'memo.res': 'You recalled {k} of {n} verses.', 'memo.xp': '+{n} XP', 'memo.none': 'There are not enough suitable verses here. Try another level or Surah.', 'memo.again': 'Try again', 'memo.today': 'today', 'memo.days': 'in {n} days', 'memo.tomorrow': 'tomorrow',
    /* Duel */
    'duel.eyebrow': 'Two players', 'duel.lead': 'Both players answer the same questions on one device, one after the other. Most correct answers wins.', 'duel.name': 'Player {n} name', 'duel.p': 'Player {n}',
    'duel.note': 'Duel is just for fun. It does not give XP or coins.', 'duel.turn': '{name}, it is your turn', 'duel.pass': 'Pass the device to {name}. The other player should look away.', 'duel.ready': 'I am ready',
    'duel.q': 'Question {i} of {n}', 'duel.locked': 'Answer locked in', 'duel.locked.s': 'Pass the device to {name}.', 'duel.reveal': 'Answer', 'duel.correct': 'correct', 'duel.wrong': 'wrong', 'duel.score': 'Score',
    'duel.win': '{name} wins!', 'duel.draw': 'It is a draw!', 'duel.final': 'Final score', 'duel.rematch': 'Rematch', 'duel.home': 'Home', 'duel.nextq': 'Next question', 'duel.see': 'See winner', 'duel.is': 'The answer is Surah {name}.',
    /* Kids */
    'kids.eyebrow': 'For young learners', 'kids.lead': 'Easy questions from the short Surahs near the end of the Quran. No timer, no hurry.', 'kids.note': 'Surahs {a} to {b} only. You earn stars, and XP too.',
    'kids.start': 'Let us play!', 'kids.stars': 'stars', 'kids.res': 'You won {n} stars!', 'kids.great': 'Well done, little star!',
    'kq.surah': 'Which Surah is this from?', 'kq.meaning': 'What does this verse mean?', 'kq.arabic': 'Which verse means this?', 'kq.missing': 'Which word is missing?',
    /* profile + achievements */
    'prof.s3': 'Learning progress', 'prof.learned': 'Verses learned', 'prof.held': 'Memorised well', 'prof.due': 'Due for review', 'prof.stars': 'Kids stars', 'prof.duels': 'Duels played', 'prof.s3.go': 'Open Learn Mode',
    'ach.learner50': 'Flashcard fan', 'ach.learner50.d': 'Mark 50 verses as known in Learn Mode', 'ach.learner300': 'Growing library', 'ach.learner300.d': 'Mark 300 verses as known in Learn Mode',
    'ach.memo10': 'Sharp memory', 'ach.memo10.d': 'Recall 10 verses in the Memorisation Test', 'ach.juzfan': 'Juz explorer', 'ach.juzfan.d': 'Finish a quiz in Juz Mode',
    'ach.duelist': 'Duelist', 'ach.duelist.d': 'Finish a Duel with a friend', 'ach.kidstar': 'Little star', 'ach.kidstar.d': 'Collect 30 stars in Kids Mode',
  };
  const bn = {
    'home.s3': 'শিখুন ও মজা করুন',
    'm.learn.tag': 'নতুন', 'm.learn.title': 'শেখার মোড', 'm.learn.sub': 'সূরা ধরে ফ্ল্যাশকার্ড: পড়ুন, শুনুন, তারপর যা জানেন তা চিহ্নিত করুন।',
    'm.juz.tag': 'নতুন', 'm.juz.title': 'পারা মোড', 'm.juz.sub': '১ থেকে ৩০-এর মধ্যে একটি পারা বেছে তার আয়াত থেকে কুইজ খেলুন।',
    'm.memo.tag': 'নতুন', 'm.memo.title': 'মুখস্থ পরীক্ষা', 'm.memo.sub': 'কিছু শব্দ লুকানো থাকবে। স্মৃতি থেকে ফাঁকা ঘর পূরণ করুন।',
    'm.duel.tag': 'নতুন', 'm.duel.title': 'দ্বৈত মোড', 'm.duel.sub': 'দুইজন খেলোয়াড়, একটি ডিভাইস। একই প্রশ্ন, কে জিতবে?',
    'm.kids.tag': 'নতুন', 'm.kids.title': 'শিশুদের মোড', 'm.kids.sub': 'ছোট সূরা, বড় বোতাম, সহজ প্রশ্ন আর কোনো টাইমার নেই।',
    'learn.known': 'জানা আছে: {n}', 'memo.due': 'বাকি: {n}',
    'learn.eyebrow': 'ফ্ল্যাশকার্ড', 'learn.lead': 'একটি সূরা বেছে নিন। প্রতিটি কার্ডে আয়াত, ইংরেজি উচ্চারণ ও তিলাওয়াত থাকবে। "অর্থ দেখুন" চেপে জানিয়ে দিন আয়াতটি আপনার জানা কি না।',
    'learn.pick': 'একটি সূরা বেছে নিন', 'learn.progress': '{n}টির মধ্যে {k}টি আয়াত জানা', 'learn.start': 'পরবর্তী {n}টি পড়ুন', 'learn.restart': 'এই সূরা আবার শুরু করুন',
    'learn.card': 'কার্ড {i} / {n}', 'learn.show': 'অর্থ দেখুন', 'learn.know': 'জানি', 'learn.again': 'আবার দেখব', 'learn.note': '"আবার দেখব" চিহ্নিত কার্ড রাউন্ডের শেষে ফিরে আসবে। নতুন করে জানা প্রতিটি আয়াতে +{xp} XP। আপনার অগ্রগতি এই ডিভাইসেই থাকে।',
    'learn.done': 'রাউন্ড শেষ', 'learn.done.s': '{k}টি কার্ড আপনার জানা, আর {r}টি আবার দেখতে হবে।', 'learn.more': 'পরের রাউন্ড', 'learn.allknown': 'এই সূরার সব আয়াত আপনার জানা। চমৎকার!', 'learn.surahs': 'সূরাসমূহ', 'learn.listen': 'শুনুন',
    'juz.lead': 'একটি পারা বেছে নিন। প্রশ্নগুলো শুধু সেই পারার আয়াত থেকে আসবে।', 'juz.pick': 'একটি পারা বেছে নিন', 'juz.n': 'পারা {n}', 'juz.range': '{a} থেকে {b}', 'juz.verses': '{n}টি আয়াত',
    'juz.note': 'পারার সীমানা আল-কুরআন ক্লাউড (api.alquran.cloud) থেকে নেওয়া এবং ৬,২৩৬টি আয়াতের জন্যই অ্যাপের কুরআন-পাঠের সঙ্গে মিলিয়ে দেখা হয়েছে।', 'juz.selected': 'নির্বাচিত: পারা {n}',
    'memo.eyebrow': 'স্মরণ', 'memo.lead': 'আয়াতের কিছু শব্দ লুকানো থাকবে। সঠিক শব্দে ট্যাপ করে ফাঁকা ঘর পূরণ করুন। যে আয়াতে ভুল হবে তা তাড়াতাড়ি ফিরে আসবে।',
    'memo.scope': 'কোন আয়াতগুলো?', 'memo.amma': 'আমপারা (সূরা ৭৮ থেকে ১১৪)', 'memo.level': 'কতটা লুকানো থাকবে?', 'memo.l.easy': 'একটি শব্দ', 'memo.l.medium': 'তিনটি শব্দ', 'memo.l.hard': 'আয়াতের অর্ধেক',
    'memo.review': 'দুর্বল আয়াত ঝালাই করুন ({n})', 'memo.noreview': 'এখন ঝালাই করার মতো দুর্বল আয়াত নেই। অনুশীলন চালিয়ে যান!', 'memo.sr': 'বিরতি দিয়ে পুনরাবৃত্তি: যে আয়াত মনে করতে পারবেন তা ১, ৩, ৭, ১৪ ও তারপর ৩০ দিন পর ফিরে আসবে। ভুল হলে আয়াতটি সঙ্গে সঙ্গে ফিরে আসবে।',
    'memo.q': 'বাদ পড়া শব্দগুলো পূরণ করুন', 'memo.qn': 'আয়াত {i} / {n}', 'memo.tip': 'শব্দে ট্যাপ করলে তা পরের ফাঁকা ঘরে বসবে। ভরা ঘরে ট্যাপ করলে শব্দটি ফিরে আসবে।', 'memo.check': 'যাচাই করুন', 'memo.reset': 'মুছুন', 'memo.left': 'আর {n}টি বাকি',
    'memo.ok': 'সবগুলো সঠিক!', 'memo.bad': 'হয়নি। সঠিক শব্দগুলো সবুজে দেখানো হয়েছে।', 'memo.next': 'পরের আয়াত', 'memo.finish': 'ফলাফল দেখুন', 'memo.box': 'পরবর্তী ঝালাই: {d}', 'memo.back': 'শীঘ্রই ফিরবে',
    'memo.done': 'মুখস্থ পরীক্ষার ফলাফল', 'memo.res': '{n}টির মধ্যে {k}টি আয়াত আপনি মনে করতে পেরেছেন।', 'memo.xp': '+{n} XP', 'memo.none': 'এখানে যথেষ্ট উপযুক্ত আয়াত নেই। অন্য স্তর বা সূরা চেষ্টা করুন।', 'memo.again': 'আবার চেষ্টা করুন', 'memo.today': 'আজ', 'memo.days': '{n} দিন পর', 'memo.tomorrow': 'আগামীকাল',
    'duel.eyebrow': 'দুইজন খেলোয়াড়', 'duel.lead': 'একই ডিভাইসে দুইজন একই প্রশ্নের উত্তর দেবেন, একজনের পর একজন। বেশি সঠিক উত্তর যার, সে জিতবে।', 'duel.name': 'খেলোয়াড় {n}-এর নাম', 'duel.p': 'খেলোয়াড় {n}',
    'duel.note': 'দ্বৈত মোড শুধু মজার জন্য। এতে XP বা কয়েন পাওয়া যায় না।', 'duel.turn': '{name}, এখন আপনার পালা', 'duel.pass': 'ডিভাইসটি {name}-কে দিন। অন্যজন অন্য দিকে তাকিয়ে থাকুন।', 'duel.ready': 'আমি প্রস্তুত',
    'duel.q': 'প্রশ্ন {i} / {n}', 'duel.locked': 'উত্তর নিশ্চিত হয়েছে', 'duel.locked.s': 'ডিভাইসটি {name}-কে দিন।', 'duel.reveal': 'উত্তর', 'duel.correct': 'সঠিক', 'duel.wrong': 'ভুল', 'duel.score': 'স্কোর',
    'duel.win': '{name} জিতেছেন!', 'duel.draw': 'খেলা ড্র হয়েছে!', 'duel.final': 'চূড়ান্ত স্কোর', 'duel.rematch': 'আবার খেলুন', 'duel.home': 'হোম', 'duel.nextq': 'পরের প্রশ্ন', 'duel.see': 'বিজয়ী দেখুন', 'duel.is': 'উত্তর: সূরা {name}।',
    'kids.eyebrow': 'ছোটদের জন্য', 'kids.lead': 'কুরআনের শেষ দিকের ছোট সূরা থেকে সহজ প্রশ্ন। কোনো টাইমার নেই, তাড়াহুড়োও নেই।', 'kids.note': 'শুধু সূরা {a} থেকে {b}। আপনি তারা পাবেন, সঙ্গে XP-ও।',
    'kids.start': 'চলো খেলি!', 'kids.stars': 'তারা', 'kids.res': 'আপনি {n}টি তারা জিতেছেন!', 'kids.great': 'দারুণ, ছোট্ট তারা!',
    'kq.surah': 'এটি কোন সূরার আয়াত?', 'kq.meaning': 'এই আয়াতের অর্থ কী?', 'kq.arabic': 'কোন আয়াতের এই অর্থ?', 'kq.missing': 'কোন শব্দটি বাদ পড়েছে?',
    'prof.s3': 'শেখার অগ্রগতি', 'prof.learned': 'শেখা আয়াত', 'prof.held': 'ভালোভাবে মুখস্থ', 'prof.due': 'ঝালাইয়ের বাকি', 'prof.stars': 'শিশু মোডের তারা', 'prof.duels': 'খেলা দ্বৈত', 'prof.s3.go': 'শেখার মোড খুলুন',
    'ach.learner50': 'ফ্ল্যাশকার্ড ভক্ত', 'ach.learner50.d': 'শেখার মোডে ৫০টি আয়াত "জানি" চিহ্নিত করুন', 'ach.learner300': 'বেড়ে ওঠা ভান্ডার', 'ach.learner300.d': 'শেখার মোডে ৩০০টি আয়াত "জানি" চিহ্নিত করুন',
    'ach.memo10': 'তীক্ষ্ণ স্মৃতি', 'ach.memo10.d': 'মুখস্থ পরীক্ষায় ১০টি আয়াত মনে করুন', 'ach.juzfan': 'পারা অন্বেষক', 'ach.juzfan.d': 'পারা মোডে একটি কুইজ শেষ করুন',
    'ach.duelist': 'দ্বৈত যোদ্ধা', 'ach.duelist.d': 'বন্ধুর সঙ্গে একটি দ্বৈত খেলা শেষ করুন', 'ach.kidstar': 'ছোট্ট তারা', 'ach.kidstar.d': 'শিশুদের মোডে ৩০টি তারা জমান',
  };
  G.I18N.extend('en', en); G.I18N.extend('bn', bn);
})((window.GTV = window.GTV || {}));
