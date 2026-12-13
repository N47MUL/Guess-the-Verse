/* Guess the Verse - interface language (English / Bangla). Verse meanings follow the same choice. */
(function (G) {
  'use strict';
  const D = {
    en: {
      'doc.title': 'Guess the Verse – Quran Quiz',
      'doc.desc': 'Guess the Verse: an interactive Quran quiz in Bangla and English. Guess the Surah, choose the next verse, match mode, Jackpot and practice for all 114 Surahs.',
      'brand.a': 'Guess the ', 'brand.b': 'Verse',
      'skip': 'Skip to content', 'loading': 'Loading verses…', 'menu': 'Menu', 'settings': 'Settings', 'home.aria': 'Guess the Verse – home',
      'lang.label': 'Language', 'lang.locked': 'Language can be changed between games', 'lang.en': 'English', 'lang.bn': 'বাংলা',
      'nav.home': 'Home', 'nav.general': 'Guess the Surah', 'nav.next': 'Next Verse', 'nav.match': 'Match', 'nav.jackpot': 'Jackpot', 'nav.surah': 'Surah Practice',
      'foot.1': '<b>Guess the Verse</b> is a learning game, not a substitute for studying the Qur\'an with a qualified teacher.',
      'foot.2': 'Arabic text: Uthmani script from The Noble Qur\'an Encyclopedia (via <a href="https://github.com/risan/quran-json" target="_blank" rel="noopener">quran-json</a>). Bangla translation: Muhiuddin Khan (via <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil.net</a>). English translation: The Noble Qur\'an Encyclopedia (via quran-json). Recitation audio streamed from <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a>. Fonts: Amiri Quran, Hind Siliguri, Baloo Da 2, Nunito (SIL Open Font License).',
      'nav.about': 'About', 'about.eyebrow': 'About', 'about.title': 'About Guess the Verse',
      'about.lead': 'A friendly Quran quiz that helps you recognise verses, learn their meanings and listen to recitation, in Bangla or English.',
      'about.credits': 'Disclaimer & credits', 'about.feat': 'Features', 'about.dev': 'Developer', 'about.role': 'Undergraduate student, Department of Statistics, Shahjalal University of Science and Technology',
      'f.1.t': 'Guess the Surah', 'f.1.s': 'Name the Surah of a verse, from all 114 Surahs, in four difficulty levels.',
      'f.2.t': 'Choose the Next Verse', 'f.2.s': 'Four real verses, each with its own recitation. Pick the one that truly follows.',
      'f.3.t': 'Match Mode', 'f.3.s': 'Four rounds with point multipliers, streak bonuses and a 50:50 lifeline.',
      'f.4.t': 'Jackpot', 'f.4.s': 'A 2 or 3 minute race against the clock with short verses.',
      'f.5.t': 'Surah Practice', 'f.5.s': 'Pick any Surah: meanings, verse numbers, complete the verse, next verse and missing word.',
      'f.6.t': 'Bangla and English', 'f.6.s': 'Switch the whole game and the verse meanings between Bangla and English. Your choice is remembered.',
      'f.7.t': 'Recitation', 'f.7.s': 'Five reciters, with auto-play if you like. Audio streams from EveryAyah.com.',
      'f.8.t': 'Lively animations', 'f.8.s': 'Animated timers, streak banners, confetti and feedback that make every answer feel rewarding.',
      'f.9.t': 'Accurate text', 'f.9.s': 'All 6,236 verses bundled with Uthmani Arabic, Bangla and English text. Verse text works offline.',
      /* home */
      'home.eyebrow': 'A Quran quiz game', 'home.start': 'Start playing', 'home.practise': 'Practise a Surah',
      'chip.verses': '{n} verses', 'chip.langs': 'Bangla + English', 'chip.reciters': '{n} reciters', 'chip.offline': 'Works offline (text)',
      'home.choose': 'Choose your challenge', 'mode.best': 'Best: ', 'mode.new': 'New!', 'mode.play': 'Play',
      'm.general.tag': 'General quiz', 'm.general.title': 'Guess the Surah', 'm.general.sub': 'Name the Surah from a random verse, with recitation.',
      'm.next.tag': 'New', 'm.next.title': 'Choose the Next Verse', 'm.next.sub': 'Four verses, four recitations. Which one really comes next?',
      'm.match.tag': 'Round-based', 'm.match.title': 'Match Mode', 'm.match.sub': 'Four rounds that get harder. Earn points and beat the final round.',
      'm.jackpot.tag': 'Timed', 'm.jackpot.title': 'Jackpot', 'm.jackpot.sub': 'Answer as many as you can in 2 or 3 minutes.',
      'm.surah.tag': 'Practise', 'm.surah.title': 'Surah Practice', 'm.surah.sub': 'Pick any of the 114 Surahs and practise meanings, verse numbers and word recall.',
      'how.title': 'How it works',
      'how.1.b': 'Read & listen', 'how.1.s': 'A verse appears in Arabic with its meaning. Tap play to hear it.',
      'how.2.b': 'Beat the clock', 'how.2.s': 'Choose from four answers before the timer runs out.',
      'how.3.b': 'Learn', 'how.3.s': 'See the correct answer, the verse number and the meaning.',
      /* setup */
      'common.diff': 'Difficulty', 'common.time': 'Time per question', 'common.count': 'Questions', 'common.reciter': 'Reciter', 'common.back': 'Back', 'common.cancel': 'Cancel', 'common.done': 'Done',
      'sec': '{n} s', 'common.timeNote': 'Long verses get a little bonus reading time.',
      'diff.easy': 'Easy', 'diff.medium': 'Medium', 'diff.hard': 'Hard', 'diff.mixed': 'Mixed',
      'g.eyebrow': 'General quiz', 'g.lead': 'A verse appears with its meaning. Which Surah is it from?',
      'g.easy': 'Well-known surahs', 'g.medium': 'Wider range', 'g.hard': 'Lookalike answers', 'g.mixed': 'Gets harder', 'g.start': 'Start quiz',
      'n.eyebrow': 'New quiz', 'n.lead': 'A verse is shown. Four verses are offered, each with its own recitation. Pick the one that really follows it.',
      'n.easy': 'Famous surahs, options from anywhere', 'n.medium': 'Options from the same Surah', 'n.hard': 'Nearby verses of the same Surah',
      'n.note': 'Only verses whose exact text appears once in the Quran are used as questions, so the correct answer is never ambiguous. Tap the play button on an option to hear it.',
      'n.start': 'Start quiz',
      'mt.eyebrow': 'Round-based', 'mt.lead': 'Four rounds, each harder than the last. Points are multiplied as you climb, so keep your streak alive.',
      'mt.note': 'Each correct answer: 100 points + up to 50 speed bonus + streak bonus. You get one 50:50 lifeline per round (half points for that question).', 'mt.start': 'Start Match',
      'round': 'Round {n}', 'r.count': '{n} questions', 'r.time': '{n} s base time', 'r.mult': '×{n} points', 'r.life': '{n} × 50:50', 'r.start': 'Start round',
      'r.1.t': 'Warm-up', 'r.1.b': 'Famous and well-loved verses.', 'r.2.t': 'Getting serious', 'r.2.b': 'A mix of familiar and less familiar surahs.',
      'r.3.t': 'Scholar', 'r.3.b': 'A wider range of surahs and trickier options.', 'r.4.t': 'Master', 'r.4.b': 'Lookalike answers and a ticking clock.',
      'j.eyebrow': 'Timed challenge', 'j.lead': 'One countdown for the whole game. Questions keep coming: answer as many as you can. Short verses, four options each.',
      'j.dur': 'Duration', 'j.2': '2 minutes', 'j.3': '3 minutes', 'j.note': 'Correct: 10 points, +5 if you answer within 4 seconds, plus a streak bonus. A wrong answer breaks your streak. Recitation does not auto-play here, but you can tap play.', 'j.start': 'Start Jackpot',
      's.eyebrow': 'Surah practice', 's.title': 'Choose a Surah', 's.lead': 'Every question comes from the Surah you pick. Practise meanings, verse numbers, next verses and missing words.',
      's.search': 'Search by name or number (e.g. Fil, 105, الفيل)', 's.none': 'No Surah matches that search.', 's.info': '{n} verses · {t}', 's.meccan': 'Makki', 's.medinan': 'Madani',
      's.modal': 'Surah {n} · {c} verses', 's.easy': 'Meanings & words', 's.medium': 'Adds verse numbers', 's.hard': 'Next verse & recall', 's.start': 'Start', 's.err': 'Could not build questions for this Surah.', 's.another': 'Practise another Surah',
      /* settings */
      'set.preview': 'Preview reciter', 'set.auto': 'Auto-play recitation when a question appears', 'set.sfx': 'Sound effects', 'set.fx': 'Animations & confetti', 'set.tr': 'Show English transliteration under Arabic verses', 'foot.3': 'English transliteration of the verses: edition en.transliteration from <a href="https://alquran.cloud" target="_blank" rel="noopener">Al-Quran Cloud</a> (api.alquran.cloud), bundled with the app. It is a reading aid only and cannot replace learning the Arabic text.',
      'set.note': 'Recitation audio is streamed from <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a> and needs an internet connection. All verse text works offline.',
      /* quiz */
      'quit': 'Quit', 'quit.t': 'Quit this quiz?', 'quit.s': 'Your progress in this game will be lost.', 'quit.keep': 'Keep playing', 'quit.jt': 'Quit Jackpot?', 'quit.js': 'Your score will not be saved.',
      'qn': 'Question {i} of {n}', 'qn.r': '{r} · Q {i}/{n}', 'life': '50:50', 'life.left': '({n} left)', 'play.aria': 'Play recitation', 'audio.err': 'Audio unavailable (offline?)', 'audio.tap': 'Tap play to listen',
      'opt.play': 'Play this verse', 'opt.verse': 'Verse {n}',
      'q.surah': 'Which Surah is this verse from?', 'q.meaning': 'What is the meaning of this verse?', 'q.arabic': 'Which Arabic verse has this meaning?', 'q.number': 'Which verse number of Surah {surah} is this?',
      'q.complete': 'Complete the verse', 'q.next': 'Which verse comes next?', 'q.missing': 'Which word is missing?', 'q.nextverse': 'Choose the verse that comes next',
      'fb.ok': 'Correct!', 'fb.time': "Time's up!", 'fb.bad': 'Not quite.', 'fb.pts': '+{n} points', 'fb.quick': 'quick!',
      'fb.is': 'This is <b>Surah {name}</b> {ar}, verse <b>{a}</b> <span class="muted">({ref})</span> — “{m}”.',
      'fb.follow': 'The verse that follows is <b>{name} {ref}</b>.',
      'next': 'Next', 'results': 'See results',
      'streak.n': '{n} in a row!', 'streak.3': 'Nice streak', 'streak.5': 'On fire', 'streak.8': 'Unstoppable', 'streak.12': 'Legendary',
      /* results */
      'v.1': 'Outstanding!', 'v.1s': 'You know these verses beautifully.', 'v.2': 'Great job!', 'v.2s': 'Your recognition is strong. Keep going.',
      'v.3': 'Good effort', 'v.3s': 'You are getting there. Practise the surahs you missed.', 'v.4': 'Keep learning', 'v.4s': 'Every quiz makes the verses more familiar. Try Surah Practice to focus.',
      'res.points': 'points', 'res.newbest': 'New best!', 'res.best': 'Best: {n}', 'res.correct': 'Correct', 'res.wrong': 'Incorrect', 'res.acc': 'Accuracy', 'res.streak': 'Best streak', 'res.avg': 'Avg. time', 'res.answered': 'Answered',
      'res.again': 'Play again', 'res.home': 'Home', 'res.review': 'Review your answers ({n})', 'res.yours': 'Your answer: {x}', 'res.none': 'No answer', 'res.rround': 'Round', 'res.mult': 'Multiplier', 'res.pts': 'Points',
      'res.matchDone': 'Match Mode complete', 'res.jt': 'Jackpot · {n} minutes', 'res.jdone': 'Time is up! Here is how you did.', 'res.nextTitle': 'Choose the Next Verse', 'res.generalTitle': 'Guess the Surah',
    },
    bn: {
      'doc.title': 'আয়াত চেনো – কুরআন কুইজ',
      'doc.desc': 'আয়াত চেনো: বাংলা ও ইংরেজিতে কুরআনের ইন্টারঅ্যাকটিভ কুইজ। সূরা চেনা, পরের আয়াত বাছা, ম্যাচ মোড, জ্যাকপট এবং ১১৪টি সূরার অনুশীলন।',
      'brand.a': 'আয়াত ', 'brand.b': 'চেনো',
      'skip': 'মূল অংশে যান', 'loading': 'আয়াত লোড হচ্ছে…', 'menu': 'মেনু', 'settings': 'সেটিংস', 'home.aria': 'আয়াত চেনো – হোম',
      'lang.label': 'ভাষা', 'lang.locked': 'খেলার মাঝখানে নয়, দুই খেলার মাঝে ভাষা বদলান', 'lang.en': 'English', 'lang.bn': 'বাংলা',
      'nav.home': 'হোম', 'nav.general': 'সূরা চেনো', 'nav.next': 'পরের আয়াত', 'nav.match': 'ম্যাচ', 'nav.jackpot': 'জ্যাকপট', 'nav.surah': 'সূরা অনুশীলন',
      'foot.1': '<b>আয়াত চেনো</b> একটি শেখার খেলা; এটি যোগ্য শিক্ষকের কাছে কুরআন শেখার বিকল্প নয়।',
      'foot.2': 'আরবি পাঠ: দ্য নোবল কুরআন এনসাইক্লোপিডিয়ার উসমানি লিপি (<a href="https://github.com/risan/quran-json" target="_blank" rel="noopener">quran-json</a> সূত্রে)। বাংলা অনুবাদ: মুহিউদ্দীন খান (<a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil.net</a> সূত্রে)। ইংরেজি অনুবাদ: দ্য নোবল কুরআন এনসাইক্লোপিডিয়া (quran-json সূত্রে)। তিলাওয়াত অডিও <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a> থেকে স্ট্রিম হয়। ফন্ট: Amiri Quran, Hind Siliguri, Baloo Da 2, Nunito (SIL Open Font License)।',
      'nav.about': 'পরিচিতি', 'about.eyebrow': 'পরিচিতি', 'about.title': 'আয়াত চেনো সম্পর্কে',
      'about.lead': 'একটি বন্ধুত্বপূর্ণ কুরআন কুইজ, যা বাংলা বা ইংরেজিতে আপনাকে আয়াত চিনতে, অর্থ শিখতে ও তিলাওয়াত শুনতে সাহায্য করে।',
      'about.credits': 'সতর্কতা ও কৃতজ্ঞতা', 'about.feat': 'বৈশিষ্ট্য', 'about.dev': 'ডেভেলপার', 'about.role': 'স্নাতক শিক্ষার্থী, স্ট্যাটিস্টিকস বিভাগ, শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়',
      'f.1.t': 'সূরা চেনো', 'f.1.s': 'চার স্তরের কঠিনতায় ১১৪টি সূরার মধ্য থেকে আয়াতের সূরা চিনুন।',
      'f.2.t': 'পরের আয়াত বাছুন', 'f.2.s': 'চারটি আসল আয়াত, প্রতিটির নিজস্ব তিলাওয়াতসহ। যেটি সত্যিই পরে আসে সেটি বাছুন।',
      'f.3.t': 'ম্যাচ মোড', 'f.3.s': 'পয়েন্ট গুণক, ধারাবাহিকতার বোনাস ও ৫০:৫০ সাহায্যসহ চারটি রাউন্ড।',
      'f.4.t': 'জ্যাকপট', 'f.4.s': 'ছোট আয়াত নিয়ে ২ বা ৩ মিনিটের সময়ের লড়াই।',
      'f.5.t': 'সূরা অনুশীলন', 'f.5.s': 'যেকোনো সূরা বেছে নিন: অর্থ, আয়াত নম্বর, আয়াত সম্পূর্ণ করা, পরের আয়াত ও বাদ পড়া শব্দ।',
      'f.6.t': 'বাংলা ও ইংরেজি', 'f.6.s': 'পুরো খেলা ও আয়াতের অর্থ বাংলা বা ইংরেজিতে বদলে নিন। আপনার পছন্দ মনে রাখা হয়।',
      'f.7.t': 'তিলাওয়াত', 'f.7.s': 'পাঁচজন ক্বারী, চাইলে নিজে নিজে চালু হবে। অডিও EveryAyah.com থেকে আসে।',
      'f.8.t': 'প্রাণবন্ত অ্যানিমেশন', 'f.8.s': 'অ্যানিমেটেড টাইমার, ধারার ব্যানার, কনফেটি ও ফিডব্যাকে প্রতিটি উত্তর উপভোগ্য হয়।',
      'f.9.t': 'নির্ভুল পাঠ', 'f.9.s': 'উসমানি আরবি, বাংলা ও ইংরেজিসহ ৬,২৩৬টি আয়াতই সাথে দেওয়া আছে। আয়াতের লেখা অফলাইনেও চলে।',
      'home.eyebrow': 'একটি কুরআন কুইজ গেম', 'home.start': 'খেলা শুরু করুন', 'home.practise': 'সূরা অনুশীলন',
      'chip.verses': '{n}টি আয়াত', 'chip.langs': 'বাংলা + ইংরেজি', 'chip.reciters': '{n} জন ক্বারী', 'chip.offline': 'টেক্সট অফলাইনেও চলে',
      'home.choose': 'আপনার চ্যালেঞ্জ বেছে নিন', 'mode.best': 'সেরা: ', 'mode.new': 'নতুন!', 'mode.play': 'খেলুন',
      'm.general.tag': 'সাধারণ কুইজ', 'm.general.title': 'সূরা চেনো', 'm.general.sub': 'তিলাওয়াত শুনে ও আয়াত পড়ে সূরার নাম বলুন।',
      'm.next.tag': 'নতুন', 'm.next.title': 'পরের আয়াত বাছুন', 'm.next.sub': 'চারটি আয়াত, চারটি তিলাওয়াত। কোনটি আসলে পরের আয়াত?',
      'm.match.tag': 'রাউন্ডভিত্তিক', 'm.match.title': 'ম্যাচ মোড', 'm.match.sub': 'চারটি ক্রমশ কঠিন রাউন্ড। পয়েন্ট জিতুন, শেষ রাউন্ড পার করুন।',
      'm.jackpot.tag': 'সময়ের লড়াই', 'm.jackpot.title': 'জ্যাকপট', 'm.jackpot.sub': '২ বা ৩ মিনিটে যত পারেন উত্তর দিন।',
      'm.surah.tag': 'অনুশীলন', 'm.surah.title': 'সূরা অনুশীলন', 'm.surah.sub': '১১৪টি সূরার যেকোনোটি বেছে অর্থ, আয়াত নম্বর ও শব্দ অনুশীলন করুন।',
      'how.title': 'কীভাবে খেলবেন',
      'how.1.b': 'পড়ুন ও শুনুন', 'how.1.s': 'আরবি আয়াত ও তার অর্থ দেখুন। তিলাওয়াত শুনতে প্লে চাপুন।',
      'how.2.b': 'সময়ের আগে উত্তর দিন', 'how.2.s': 'টাইমার শেষ হওয়ার আগে চারটি উত্তরের একটি বেছে নিন।',
      'how.3.b': 'শিখুন', 'how.3.s': 'সঠিক উত্তর, আয়াত নম্বর ও অর্থ দেখুন।',
      'common.diff': 'কঠিনতা', 'common.time': 'প্রতি প্রশ্নের সময়', 'common.count': 'প্রশ্নের সংখ্যা', 'common.reciter': 'ক্বারী', 'common.back': 'ফিরে যান', 'common.cancel': 'বাতিল', 'common.done': 'ঠিক আছে',
      'sec': '{n} সেকেন্ড', 'common.timeNote': 'লম্বা আয়াতে পড়ার জন্য একটু বাড়তি সময় মেলে।',
      'diff.easy': 'সহজ', 'diff.medium': 'মাঝারি', 'diff.hard': 'কঠিন', 'diff.mixed': 'মিশ্র',
      'g.eyebrow': 'সাধারণ কুইজ', 'g.lead': 'একটি আয়াত ও তার অর্থ দেখানো হবে। এটি কোন সূরার?',
      'g.easy': 'পরিচিত সূরা', 'g.medium': 'আরও বিস্তৃত', 'g.hard': 'কাছাকাছি উত্তর', 'g.mixed': 'ক্রমশ কঠিন', 'g.start': 'কুইজ শুরু করুন',
      'n.eyebrow': 'নতুন কুইজ', 'n.lead': 'একটি আয়াত দেখানো হবে। চারটি আয়াত থাকবে, প্রতিটির আলাদা তিলাওয়াতসহ। যেটি আসলে পরের আয়াত সেটি বেছে নিন।',
      'n.easy': 'পরিচিত সূরা, বিকল্প যেকোনো জায়গা থেকে', 'n.medium': 'একই সূরা থেকে বিকল্প', 'n.hard': 'একই সূরার কাছাকাছি আয়াত',
      'n.note': 'শুধু সেই আয়াতই প্রশ্নে আসে যার হুবহু পাঠ কুরআনে একবারই আছে, তাই সঠিক উত্তর নিয়ে কখনো দ্বিধা থাকে না। শুনতে প্রতিটি বিকল্পের প্লে বোতাম চাপুন।',
      'n.start': 'কুইজ শুরু করুন',
      'mt.eyebrow': 'রাউন্ডভিত্তিক', 'mt.lead': 'চারটি রাউন্ড, প্রতিটি আগেরটির চেয়ে কঠিন। যত এগোবেন পয়েন্ট তত গুণ হবে, তাই ধারা ধরে রাখুন।',
      'mt.note': 'প্রতিটি সঠিক উত্তরে ১০০ পয়েন্ট + সর্বোচ্চ ৫০ গতির বোনাস + ধারাবাহিকতার বোনাস। প্রতি রাউন্ডে একটি ৫০:৫০ সাহায্য পাবেন (সেই প্রশ্নে অর্ধেক পয়েন্ট)।', 'mt.start': 'ম্যাচ শুরু করুন',
      'round': 'রাউন্ড {n}', 'r.count': '{n}টি প্রশ্ন', 'r.time': 'মূল সময় {n} সেকেন্ড', 'r.mult': '×{n} পয়েন্ট', 'r.life': '{n} × ৫০:৫০', 'r.start': 'রাউন্ড শুরু করুন',
      'r.1.t': 'ওয়ার্ম-আপ', 'r.1.b': 'বিখ্যাত ও প্রিয় আয়াত।', 'r.2.t': 'জমে উঠছে', 'r.2.b': 'পরিচিত ও কম পরিচিত সূরার মিশ্রণ।',
      'r.3.t': 'বিদ্বান', 'r.3.b': 'আরও বিস্তৃত সূরা ও কঠিন বিকল্প।', 'r.4.t': 'ওস্তাদ', 'r.4.b': 'কাছাকাছি উত্তর আর ছুটে চলা ঘড়ি।',
      'j.eyebrow': 'সময়ের চ্যালেঞ্জ', 'j.lead': 'পুরো খেলার জন্য একটিই কাউন্টডাউন। প্রশ্ন আসতেই থাকবে, যত পারেন উত্তর দিন। ছোট আয়াত, চারটি করে বিকল্প।',
      'j.dur': 'সময়', 'j.2': '২ মিনিট', 'j.3': '৩ মিনিট', 'j.note': 'সঠিক উত্তরে ১০ পয়েন্ট, ৪ সেকেন্ডের মধ্যে দিলে +৫, সঙ্গে ধারাবাহিকতার বোনাস। ভুল উত্তরে ধারা ভেঙে যায়। এখানে তিলাওয়াত নিজে চলে না, তবে প্লে চাপতে পারেন।', 'j.start': 'জ্যাকপট শুরু করুন',
      's.eyebrow': 'সূরা অনুশীলন', 's.title': 'একটি সূরা বাছুন', 's.lead': 'প্রতিটি প্রশ্ন আপনার বাছাই করা সূরা থেকে আসবে। অর্থ, আয়াত নম্বর, পরের আয়াত ও বাদ পড়া শব্দ অনুশীলন করুন।',
      's.search': 'নাম বা নম্বর দিয়ে খুঁজুন (যেমন Fil, 105, الفيل)', 's.none': 'কোনো সূরা মেলেনি।', 's.info': '{n}টি আয়াত · {t}', 's.meccan': 'মাক্কী', 's.medinan': 'মাদানী',
      's.modal': 'সূরা {n} · {c}টি আয়াত', 's.easy': 'অর্থ ও শব্দ', 's.medium': 'আয়াত নম্বরসহ', 's.hard': 'পরের আয়াত ও স্মরণ', 's.start': 'শুরু করুন', 's.err': 'এই সূরার জন্য প্রশ্ন বানানো যায়নি।', 's.another': 'আরেকটি সূরা অনুশীলন',
      'set.preview': 'ক্বারীর নমুনা শুনুন', 'set.auto': 'প্রশ্ন আসলে তিলাওয়াত নিজে চালু হোক', 'set.sfx': 'সাউন্ড ইফেক্ট', 'set.fx': 'অ্যানিমেশন ও কনফেটি', 'set.tr': 'আরবি আয়াতের নিচে ইংরেজি উচ্চারণ (ট্রান্সলিটারেশন) দেখান', 'foot.3': 'আয়াতের ইংরেজি ট্রান্সলিটারেশন: <a href="https://alquran.cloud" target="_blank" rel="noopener">Al-Quran Cloud</a> (api.alquran.cloud)-এর en.transliteration সংস্করণ, অ্যাপের সাথে সংযুক্ত। এটি শুধু পড়ায় সাহায্য করার জন্য, আরবি পাঠের বিকল্প নয়।',
      'set.note': 'তিলাওয়াত অডিও <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a> থেকে স্ট্রিম হয়, তাই ইন্টারনেট লাগে। আয়াতের লেখা অফলাইনেও চলে।',
      'quit': 'বের হন', 'quit.t': 'কুইজ ছেড়ে দেবেন?', 'quit.s': 'এই খেলার অগ্রগতি হারিয়ে যাবে।', 'quit.keep': 'খেলা চালিয়ে যান', 'quit.jt': 'জ্যাকপট ছেড়ে দেবেন?', 'quit.js': 'আপনার স্কোর সংরক্ষিত হবে না।',
      'qn': 'প্রশ্ন {i} / {n}', 'qn.r': '{r} · প্রশ্ন {i}/{n}', 'life': '৫০:৫০', 'life.left': '(আর {n}টি)', 'play.aria': 'তিলাওয়াত চালান', 'audio.err': 'অডিও পাওয়া যায়নি (অফলাইন?)', 'audio.tap': 'শুনতে প্লে চাপুন',
      'opt.play': 'এই আয়াত শুনুন', 'opt.verse': 'আয়াত {n}',
      'q.surah': 'এই আয়াতটি কোন সূরার?', 'q.meaning': 'এই আয়াতের অর্থ কোনটি?', 'q.arabic': 'কোন আরবি আয়াতের এই অর্থ?', 'q.number': 'এটি সূরা {surah}-এর কত নম্বর আয়াত?',
      'q.complete': 'আয়াতটি সম্পূর্ণ করুন', 'q.next': 'পরের আয়াত কোনটি?', 'q.missing': 'কোন শব্দটি বাদ পড়েছে?', 'q.nextverse': 'পরের আয়াতটি বেছে নিন',
      'fb.ok': 'সঠিক!', 'fb.time': 'সময় শেষ!', 'fb.bad': 'হয়নি।', 'fb.pts': '+{n} পয়েন্ট', 'fb.quick': 'দ্রুত!',
      'fb.is': 'এটি <b>সূরা {name}</b> {ar}-এর <b>{a}</b> নম্বর আয়াত <span class="muted">({ref})</span>।',
      'fb.follow': 'পরের আয়াতটি হলো <b>{name} {ref}</b>।',
      'next': 'পরেরটি', 'results': 'ফলাফল দেখুন',
      'streak.n': 'টানা {n}টি!', 'streak.3': 'চমৎকার ধারা', 'streak.5': 'জ্বলে উঠেছেন', 'streak.8': 'অপ্রতিরোধ্য', 'streak.12': 'কিংবদন্তি',
      'v.1': 'অসাধারণ!', 'v.1s': 'আয়াতগুলো আপনার বেশ ভালোই চেনা।', 'v.2': 'চমৎকার!', 'v.2s': 'আপনার চেনার দক্ষতা ভালো। চালিয়ে যান।',
      'v.3': 'ভালো চেষ্টা', 'v.3s': 'আপনি এগোচ্ছেন। যে সূরাগুলো ভুল হয়েছে সেগুলো অনুশীলন করুন।', 'v.4': 'শিখতে থাকুন', 'v.4s': 'প্রতিটি কুইজে আয়াতগুলো আরও চেনা হবে। মনোযোগ দিতে সূরা অনুশীলন করে দেখুন।',
      'res.points': 'পয়েন্ট', 'res.newbest': 'নতুন সেরা!', 'res.best': 'সেরা: {n}', 'res.correct': 'সঠিক', 'res.wrong': 'ভুল', 'res.acc': 'নির্ভুলতা', 'res.streak': 'সেরা ধারা', 'res.avg': 'গড় সময়', 'res.answered': 'উত্তর দেওয়া',
      'res.again': 'আবার খেলুন', 'res.home': 'হোম', 'res.review': 'উত্তর পর্যালোচনা ({n})', 'res.yours': 'আপনার উত্তর: {x}', 'res.none': 'উত্তর দেননি', 'res.rround': 'রাউন্ড', 'res.mult': 'গুণক', 'res.pts': 'পয়েন্ট',
      'res.matchDone': 'ম্যাচ মোড সম্পন্ন', 'res.jt': 'জ্যাকপট · {n} মিনিট', 'res.jdone': 'সময় শেষ! আপনার ফলাফল দেখুন।', 'res.nextTitle': 'পরের আয়াত বাছুন', 'res.generalTitle': 'সূরা চেনো',
    },
  };

  /* Surah names as commonly written in Bangladesh (where a Surah has two names, the more familiar one) */
  const SURAH_BN = ["আল-ফাতিহা", "আল-বাকারা", "আলে ইমরান", "আন-নিসা", "আল-মায়িদা", "আল-আনআম", "আল-আরাফ", "আল-আনফাল", "আত-তাওবা", "ইউনুস", "হুদ", "ইউসুফ", "আর-রাদ", "ইবরাহীম", "আল-হিজর", "আন-নাহল", "বনী ইসরাঈল", "আল-কাহফ", "মারইয়াম", "ত্বা-হা", "আল-আম্বিয়া", "আল-হজ্জ", "আল-মুমিনূন", "আন-নূর", "আল-ফুরকান", "আশ-শুআরা", "আন-নামল", "আল-কাসাস", "আল-আনকাবূত", "আর-রূম", "লুকমান", "আস-সাজদা", "আল-আহযাব", "সাবা", "ফাতির", "ইয়াসীন", "আস-সাফফাত", "সোয়াদ", "আয-যুমার", "আল-মুমিন", "হা-মীম আস-সাজদা", "আশ-শূরা", "আয-যুখরুফ", "আদ-দুখান", "আল-জাসিয়া", "আল-আহকাফ", "মুহাম্মাদ", "আল-ফাতহ", "আল-হুজুরাত", "ক্বাফ", "আয-যারিয়াত", "আত-তূর", "আন-নাজম", "আল-কামার", "আর-রহমান", "আল-ওয়াকিয়া", "আল-হাদীদ", "আল-মুজাদালা", "আল-হাশর", "আল-মুমতাহিনা", "আস-সফ", "আল-জুমুআ", "আল-মুনাফিকূন", "আত-তাগাবুন", "আত-তালাক", "আত-তাহরীম", "আল-মুলক", "আল-কলম", "আল-হাক্কাহ", "আল-মাআরিজ", "নূহ", "আল-জিন", "আল-মুযযাম্মিল", "আল-মুদ্দাসসির", "আল-কিয়ামাহ", "আদ-দাহর", "আল-মুরসালাত", "আন-নাবা", "আন-নাযিআত", "আবাসা", "আত-তাকভীর", "আল-ইনফিতার", "আল-মুতাফফিফীন", "আল-ইনশিকাক", "আল-বুরূজ", "আত-তারিক", "আল-আলা", "আল-গাশিয়াহ", "আল-ফজর", "আল-বালাদ", "আশ-শামস", "আল-লাইল", "আদ-দুহা", "আলাম নাশরাহ", "আত-তীন", "আল-আলাক", "আল-কদর", "আল-বাইয়্যিনাহ", "আয-যিলযাল", "আল-আদিয়াত", "আল-কারিয়াহ", "আত-তাকাসুর", "আল-আসর", "আল-হুমাযাহ", "আল-ফীল", "কুরাইশ", "আল-মাউন", "আল-কাউসার", "আল-কাফিরূন", "আন-নাসর", "আল-লাহাব", "আল-ইখলাস", "আল-ফালাক", "আন-নাস"];

  let lang = 'en';
  try { const v = JSON.parse(localStorage.getItem('gtv.lang')); if (v === 'bn' || v === 'en') lang = v; else if (/^bn/i.test(navigator.language || '')) lang = 'bn'; } catch (e) { /* ignore */ }
  const listeners = new Set();
  const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
  const I = {
    get lang() { return lang; },
    set(l) {
      if (l !== 'bn' && l !== 'en') return;
      lang = l; try { localStorage.setItem('gtv.lang', JSON.stringify(l)); } catch (e) { /* private mode */ }
      document.documentElement.lang = l; listeners.forEach((f) => f(l));
    },
    on(f) { listeners.add(f); },
    /** add strings for a language from another file (js/i18n-stage1.js) */
    extend(l, obj) { D[l] = Object.assign(D[l] || {}, obj); },
    /** digits in the current language (০১২… for Bangla) */
    N(x) { const s = String(x); return lang === 'bn' ? s.replace(/\d/g, (d) => BN_DIGITS[d]) : s; },
    T(k, vars) {
      let s = (D[lang] && D[lang][k]) || D.en[k] || k;
      if (vars) s = s.replace(/\{(\w+)\}/g, (m, n) => (n in vars ? (typeof vars[n] === 'number' ? I.N(vars[n]) : vars[n]) : m));
      return s;
    },
    /** the verse meaning in the current language */
    meaning(o) { return o[lang]; },
    /** Surah name in the current language (Bangla script in Bangla mode) */
    sName(n) { return lang === 'bn' ? SURAH_BN[n - 1] : G.SURAHS[n - 1].en; },
    /** English meaning of the name; none in Bangla mode */
    surahSub(n) { return lang === 'bn' ? '' : G.ENS[n - 1]; },
  };
  document.documentElement.lang = lang;
  G.I18N = I;
})((window.GTV = window.GTV || {}));
