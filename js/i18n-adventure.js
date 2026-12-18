/* Guess the Verse - strings for the Adventure modes and the new quiz types (EN + BN) */
(function (G) {
  'use strict';
  const en = {
    'adv.home.adventures': 'Adventures', 'adv.home.quizzes': 'Brain Games', 'nav.fun': 'Fun Zone', 'home.more': 'More quizzes', 'home.train': 'My progress & shop', 'home.s3': 'Learn & practise', 'adv.eyebrow.adventure': 'Adventure', 'adv.eyebrow.quiz': 'Quiz type',
    'adv.points': 'points', 'adv.newbest': 'New best!', 'adv.xp': 'XP', 'adv.finish': 'Finish', 'adv.true': 'True', 'adv.false': 'False', 'adv.makki': 'Makkah (Makki)', 'adv.madani': 'Madinah (Madani)',
    'adv.q.of': 'Question {a} of {t}', 'adv.case': 'Case {n}/{t}', 'adv.lvl': 'Level {n}',
    /* card titles */
    'm.adv.detective.tag': 'Adventure', 'm.adv.detective.title': 'Mystery Verse Detective', 'm.adv.detective.sub': 'Clues appear one by one. Find the Surah with the fewest clues.',
    'm.adv.escape.tag': 'Adventure', 'm.adv.escape.title': 'Surah Escape Room', 'm.adv.escape.sub': 'Answer 5 in a row to unlock the door before time runs out.',
    'm.adv.boss.tag': 'Adventure', 'm.adv.boss.title': 'Boss Battles', 'm.adv.boss.sub': 'Clear levels. Every 10th level is a boss with 3 hearts.',
    'm.adv.treasure.tag': 'Adventure', 'm.adv.treasure.title': 'Treasure Hunt Map', 'm.adv.treasure.sub': 'Each right answer is a step toward the treasure chest.',
    'm.adv.garden.tag': 'Calm', 'm.adv.garden.title': 'Garden', 'm.adv.garden.sub': 'A plant grows with each day you play. No pressure.',
    'm.adv.chain.tag': 'Adventure', 'm.adv.chain.title': 'Story Chain', 'm.adv.chain.sub': 'Put the events of a prophet\'s story in order.',
    'm.adv.cloud.tag': 'Adventure', 'm.adv.cloud.title': 'Cloud Verse Quiz', 'm.adv.cloud.sub': 'A word cloud of key words. Guess the Surah.',
    'm.adv.tf.tag': 'Quiz', 'm.adv.tf.title': 'True or False', 'm.adv.tf.sub': 'Quick-fire claims. Swipe or tap.',
    'm.adv.speaker.tag': 'Quiz', 'm.adv.speaker.title': 'Who Is Speaking?', 'm.adv.speaker.sub': 'Allah, a prophet or an angel?',
    'm.adv.meaning.tag': 'Quiz', 'm.adv.meaning.title': 'Meaning Match', 'm.adv.meaning.sub': 'Flip cards and match Arabic words to meanings.',
    'm.adv.puzzle.tag': 'Quiz', 'm.adv.puzzle.title': 'Verse Puzzle', 'm.adv.puzzle.sub': 'Drag the words into the right order.',
    'm.adv.timeline.tag': 'Quiz', 'm.adv.timeline.title': 'Prophet Timeline', 'm.adv.timeline.sub': 'Put prophets in order or match each to a story.',
    'm.adv.speed.tag': 'Quiz', 'm.adv.speed.title': 'Speed Run', 'm.adv.speed.sub': '60 seconds of mixed questions. Streaks give bonuses.',
    'm.adv.story.tag': 'Daily', 'm.adv.story.title': 'Daily Story Card', 'm.adv.story.sub': 'One short story a day, then 3 questions.',
    /* question bank */
    'adv.q.surah': 'Which Surah is this verse from?', 'adv.q.meaning': 'What does this verse mean?', 'adv.q.type': 'Was Surah {name} revealed in Makkah or Madinah?', 'adv.q.count': 'How many verses does Surah {name} have?',
    'adv.q.next': 'Which Surah comes right after Surah {name}?', 'adv.q.word': 'What does this word mean?', 'adv.q.story': 'Whose story is this?',
    'adv.fb.surah': 'It is from Surah {name}, verse {ref}.', 'adv.fb.type': 'Surah {name} is {t}.', 'adv.fb.count': 'Surah {name} has {n} verses.', 'adv.fb.next': 'After Surah {a} comes Surah {b}.',
    'adv.fb.word': '{ar} means "{m}".', 'adv.fb.story': 'This is the story of {who}. Read it in Surah {s}.',
    /* detective */
    'adv.detective.lead': 'A Surah is hiding. Clues appear one by one: a word, the place it was revealed, the number of verses, a prophet or lesson. The fewer clues you need, the more points you win.',
    'adv.det.note': '1st clue 100 points, 2nd 80, 3rd 60, 4th 40, 5th 20. A wrong guess shows the next clue.', 'adv.det.cases': 'Cases', 'adv.det.case': 'Case {n}', 'adv.det.clue': 'Clue {n}', 'adv.det.more': 'Reveal next clue', 'adv.det.who': 'Which Surah is it?',
    'adv.det.wrong': 'Not that one. Here is another clue.', 'adv.det.fb': 'The Surah is {name}.', 'adv.det.stamp.ok': 'SOLVED', 'adv.det.stamp.bad': 'CASE OPEN', 'adv.det.done': 'Cases closed', 'adv.det.solved': 'Correct: {a} of {b}', 'adv.det.avg': 'Average clues used: {n}',
    'adv.det.c.word': 'Key words in this Surah: "{a}", "{b}".', 'adv.det.c.word2': 'More key words: "{a}", "{b}".', 'adv.det.c.type': 'It was revealed in {t}.', 'adv.det.c.count': 'It has {n} verses.', 'adv.det.c.theme': 'Its message: {t}.', 'adv.det.c.prophet': 'It mentions {who}.', 'adv.det.c.start': 'It begins with these words:',
    /* escape room */
    'adv.escape.lead': 'You are locked in! Answer 5 questions in a row to open all 5 locks. One mistake and the locks close again. Beat the clock to escape.', 'adv.esc.note': 'The timer runs for the whole room, not each question.', 'adv.esc.room': 'Choose a room',
    'adv.esc.room.wood': 'Wooden door', 'adv.esc.room.iron': 'Iron door', 'adv.esc.room.gold': 'Golden door', 'adv.esc.streak': 'Locks open: {n}/{t}', 'adv.esc.win': 'You escaped!', 'adv.esc.lose': 'Time is up', 'adv.esc.l1': 'Correct answers: {n}', 'adv.esc.l2': 'Mistakes: {n}', 'adv.esc.l3': 'Seconds left: {n}', 'adv.esc.l4': 'The door stayed shut. Try again!',
    /* boss */
    'adv.boss.lead': 'Clear levels one by one. Every 10th level is a boss with a hard mixed round. You have 3 hearts. A wrong answer costs a heart.', 'adv.boss.note': 'You can replay any cleared level. Bosses give the biggest rewards the first time.', 'adv.boss.play': 'Play level {n}', 'adv.boss.hp': 'Boss health: {n}',
    'adv.boss.win': 'Boss defeated!', 'adv.lvl.win': 'Level cleared!', 'adv.boss.lose': 'You lost all hearts', 'adv.boss.l2': 'Hearts left: {n}', 'adv.boss.l3': 'Try again, you can do it!', 'adv.boss.unlocked': 'Level {n} unlocked', 'adv.boss.nextlvl': 'Next level {n}', 'adv.boss.auto': 'Starting level {n} in {s}s…',
    /* treasure */
    'adv.treasure.lead': 'Answer correctly to move your explorer one step along the map toward the treasure chest. Wrong answers bring a storm, and you stay where you are.', 'adv.tr.note': 'Reach step 8 within 11 questions to open the chest.', 'adv.tr.steps': 'Step {a}/{t}', 'adv.tr.qleft': 'Questions left: {n}',
    'adv.tr.win': 'You found the treasure!', 'adv.tr.lose': 'The map ran out', 'adv.tr.l1': 'Steps reached: {n}', 'adv.tr.l2': 'The chest is full of coins!', 'adv.tr.l3': 'So close. Try another map!',
    /* garden */
    'adv.garden.lead': 'Your plant grows a little each day you come. If you skip days it simply rests and droops. Come back and water it, and it wakes up. You never lose its growth.', 'adv.garden.water': 'Water the plant', 'adv.garden.again': 'Water again', 'adv.garden.drag': 'Drag me to the plant',
    'adv.garden.m.seed': 'A tiny seed is waiting. Water it to start!', 'adv.garden.m.happy': 'Your plant is happy and healthy.', 'adv.garden.m.thirsty': 'Your plant is a little thirsty. A drink will cheer it up.', 'adv.garden.m.wilted': 'Your plant is resting. No worries, water it and it will wake up!',
    'adv.garden.days': '{n} days of care', 'adv.garden.stage': 'Stage {n}/{t}', 'adv.garden.next': '{n} more days to grow', 'adv.garden.max': 'Fully grown!', 'adv.garden.week': 'Last 7 days', 'adv.garden.flower': 'Flower', 'adv.garden.k.rose': 'Rose', 'adv.garden.k.sun': 'Sunflower', 'adv.garden.k.lily': 'Lily', 'adv.garden.k.tulip': 'Tulip',
    'adv.garden.note': 'No pressure: watering takes one easy question, and finishing the Daily Challenge also counts as a day.', 'adv.garden.q': 'Water with one question', 'adv.garden.q.s': 'Answer to give your plant a drink. Any answer works, learning is the point.', 'adv.garden.already': 'Already watered today. Come back tomorrow!', 'adv.garden.grew': 'Your plant grew!',
    /* chain */
    'adv.chain.lead': 'Cards show the events of a prophet\'s story, but they are mixed up. Drag them into the right order, or tap two cards to swap them.', 'adv.ch.pick': 'Choose a story', 'adv.ch.random': 'Surprise me (3 stories)', 'adv.ch.events': '{n} events', 'adv.ch.hint': 'Drag the cards, or tap two to swap.', 'adv.ch.check': 'Check order',
    'adv.ch.no': 'Not yet. {n} cards are in the right place.', 'adv.ch.ok': 'Perfect order! This story is told in Surah {s}.', 'adv.ch.reveal': 'Here is the right order. Read the story in the Quran to learn more.', 'adv.ch.done': 'Chains complete', 'adv.ch.l1': 'Solved first try: {a} of {b}',
    /* cloud */
    'adv.cloud.lead': 'A cloud of key words floats by. They all come from one Surah. Can you guess which Surah it is?', 'adv.cloud.note': 'Use the hint to see key Arabic words too. A hint costs some points.', 'adv.cloud.q': 'Which Surah are these words from?', 'adv.cloud.hint': 'Show Arabic words', 'adv.cloud.fb': 'The words are from Surah {name}.', 'adv.cloud.done': 'Cloud cleared',
    /* true / false */
    'adv.tf.lead': 'A claim appears. Is it true or false? Swipe the card right for True and left for False, or tap a button. Be quick, a timer is running!', 'adv.tf.note': 'Faster answers give more points. Streaks add a bonus.', 'adv.tf.done': 'Quick-fire finished',
    'adv.tf.type': 'Surah {name} was revealed in {t}.', 'adv.tf.count': 'Surah {name} has {n} verses.', 'adv.tf.verse': 'This verse is from Surah {name}.', 'adv.tf.next': 'Surah {b} comes right after Surah {a}.', 'adv.tf.word': 'This word means "{m}".', 'adv.tf.story': 'This event: "{e}" is from the story of {who}.',
    /* who speaks */
    'adv.speaker.lead': 'Read the verse and decide who is speaking in it: Allah, a prophet, or an angel.', 'adv.sp.note': 'Look at the words: who is talking, and who are they talking to?', 'adv.sp.q': 'Who is speaking?', 'adv.sp.allah': 'Allah', 'adv.sp.prophet': 'A prophet', 'adv.sp.angel': 'An angel', 'adv.sp.prophetN': 'Prophet {n}',
    'adv.sp.fb': 'The speaker is {who}. Surah {ref}.', 'adv.sp.done': 'Speakers identified',
    /* meaning match */
    'adv.meaning.lead': 'Flip two cards at a time. Match each Arabic word with its meaning. Fewer moves means more points.', 'adv.mm.note': 'The meanings follow your language setting.', 'adv.mm.pairs': 'Pairs', 'adv.mm.moves': 'moves', 'adv.mm.moves.n': 'Moves: {n}', 'adv.mm.card': 'Card', 'adv.mm.done': 'All pairs matched', 'adv.mm.l1': 'Moves used: {n}',
    /* verse puzzle */
    'adv.puzzle.lead': 'The words of a verse are scrambled. Drag them into the right order, from right to left like Arabic is read.', 'adv.pz.note': 'Hard puzzles hide the meaning until you ask for a hint.', 'adv.pz.hint': 'Show meaning', 'adv.pz.drag': 'Drag a word, or tap two words to swap them.', 'adv.pz.done': 'Puzzles done',
    /* timeline */
    'adv.timeline.lead': 'Put prophets in order from the oldest to the newest, or match each prophet to his story.', 'adv.tl.note': 'The order follows the commonly taught sequence of the prophets.', 'adv.tl.how': 'How to play', 'adv.tl.order': 'Put in order', 'adv.tl.order.s': 'Drag prophets along the timeline', 'adv.tl.match': 'Match stories', 'adv.tl.match.s': 'Pair each prophet with his story',
    'adv.tl.q': 'Which prophet came first? Drag them into order.', 'adv.tl.oldest': 'Oldest', 'adv.tl.newest': 'Newest', 'adv.tl.ok': 'The timeline is right!', 'adv.tl.mq': 'Tap a prophet, then tap his story.', 'adv.tl.done': 'Timeline complete',
    /* speed run */
    'adv.speed.lead': 'You have 60 seconds. Answer as many mixed questions as you can. A streak of 5 doubles your points and adds 3 seconds. A streak of 10 triples them.', 'adv.sr.note': 'A wrong answer breaks your streak, but the clock keeps going.', 'adv.sr.cnt': 'Correct: {n}', 'adv.sr.bonus': '+3 seconds!', 'adv.sr.done': 'Time is up', 'adv.sr.l1': 'Correct answers: {a} of {b}', 'adv.sr.beststreak': 'Best streak: {n}',
    /* daily story */
    'adv.story.lead': 'Every day there is a new short story card from the Quran. Read it, then answer 3 questions.', 'adv.story.today': 'Today\'s story', 'adv.story.done': 'Done today', 'adv.story.streak': 'Story streak: {n} days', 'adv.story.note': 'The first time each day gives the full reward. You can replay for fun.', 'adv.story.read': 'Read today\'s story', 'adv.story.replay': 'Read again',
    'adv.story.part': 'Part {a} of {t}', 'adv.story.toquiz': 'Start the questions', 'adv.story.q1': 'What happened first in this story?', 'adv.story.q2': 'What happened right after this?', 'adv.story.q3': 'Which Surah tells the story of {who}?', 'adv.story.fb1': 'It began with: {e}', 'adv.story.fb2': 'Next: {e}', 'adv.story.fb3': 'Read it in Surah {s}.', 'adv.story.end': 'Story complete', 'adv.story.again.note': 'Replay finished. Come back tomorrow for a new story!',
  };
  const bn = {
    'adv.home.adventures': 'অ্যাডভেঞ্চার', 'adv.home.quizzes': 'ব্রেইন গেমস', 'nav.fun': 'মজার জগৎ', 'home.more': 'আরও কুইজ', 'home.train': 'আমার অগ্রগতি ও শপ', 'home.s3': 'শিখুন ও অনুশীলন', 'adv.eyebrow.adventure': 'অ্যাডভেঞ্চার', 'adv.eyebrow.quiz': 'কুইজের ধরন',
    'adv.points': 'পয়েন্ট', 'adv.newbest': 'নতুন সেরা!', 'adv.xp': 'এক্সপি', 'adv.finish': 'শেষ করুন', 'adv.true': 'সত্য', 'adv.false': 'মিথ্যা', 'adv.makki': 'মক্কা (মাক্কী)', 'adv.madani': 'মদিনা (মাদানী)',
    'adv.q.of': 'প্রশ্ন {a}/{t}', 'adv.case': 'কেস {n}/{t}', 'adv.lvl': 'লেভেল {n}',
    'm.adv.detective.tag': 'অ্যাডভেঞ্চার', 'm.adv.detective.title': 'রহস্যময় আয়াতের গোয়েন্দা', 'm.adv.detective.sub': 'একে একে সূত্র আসবে। কম সূত্রে সূরা খুঁজে বের করুন।',
    'm.adv.escape.tag': 'অ্যাডভেঞ্চার', 'm.adv.escape.title': 'সূরা এসকেপ রুম', 'm.adv.escape.sub': 'সময় শেষের আগে পরপর ৫টি উত্তর দিয়ে দরজা খুলুন।',
    'm.adv.boss.tag': 'অ্যাডভেঞ্চার', 'm.adv.boss.title': 'বস ব্যাটল', 'm.adv.boss.sub': 'লেভেল পার করুন। প্রতি ১০ম লেভেলে বস, ৩টি হার্ট।',
    'm.adv.treasure.tag': 'অ্যাডভেঞ্চার', 'm.adv.treasure.title': 'গুপ্তধনের মানচিত্র', 'm.adv.treasure.sub': 'প্রতিটি সঠিক উত্তরে গুপ্তধনের দিকে এক ধাপ এগোন।',
    'm.adv.garden.tag': 'শান্ত', 'm.adv.garden.title': 'বাগান', 'm.adv.garden.sub': 'প্রতিদিন খেললে গাছ বড় হয়। কোনো চাপ নেই।',
    'm.adv.chain.tag': 'অ্যাডভেঞ্চার', 'm.adv.chain.title': 'কাহিনির শিকল', 'm.adv.chain.sub': 'নবীর কাহিনির ঘটনাগুলো ক্রমে সাজান।',
    'm.adv.cloud.tag': 'অ্যাডভেঞ্চার', 'm.adv.cloud.title': 'মেঘ-শব্দ কুইজ', 'm.adv.cloud.sub': 'মূল শব্দের মেঘ দেখে সূরা চিনুন।',
    'm.adv.tf.tag': 'কুইজ', 'm.adv.tf.title': 'সত্য না মিথ্যা', 'm.adv.tf.sub': 'দ্রুত দাবি। সোয়াইপ করুন বা ট্যাপ করুন।',
    'm.adv.speaker.tag': 'কুইজ', 'm.adv.speaker.title': 'কে বলছেন?', 'm.adv.speaker.sub': 'আল্লাহ, নবী নাকি ফেরেশতা?',
    'm.adv.meaning.tag': 'কুইজ', 'm.adv.meaning.title': 'অর্থ মেলানো', 'm.adv.meaning.sub': 'কার্ড উল্টে আরবি শব্দের অর্থ মেলান।',
    'm.adv.puzzle.tag': 'কুইজ', 'm.adv.puzzle.title': 'আয়াত পাজল', 'm.adv.puzzle.sub': 'শব্দগুলো টেনে সঠিক ক্রমে বসান।',
    'm.adv.timeline.tag': 'কুইজ', 'm.adv.timeline.title': 'নবীদের সময়রেখা', 'm.adv.timeline.sub': 'নবীদের ক্রম সাজান বা কাহিনির সঙ্গে মেলান।',
    'm.adv.speed.tag': 'কুইজ', 'm.adv.speed.title': 'স্পিড রান', 'm.adv.speed.sub': '৬০ সেকেন্ডে মিশ্র প্রশ্ন। ধারাবাহিক উত্তরে বোনাস।',
    'm.adv.story.tag': 'প্রতিদিন', 'm.adv.story.title': 'প্রতিদিনের কাহিনি কার্ড', 'm.adv.story.sub': 'প্রতিদিন একটি ছোট কাহিনি, তারপর ৩টি প্রশ্ন।',
    'adv.q.surah': 'এই আয়াতটি কোন সূরার?', 'adv.q.meaning': 'এই আয়াতের অর্থ কী?', 'adv.q.type': 'সূরা {name} কি মক্কায় না মদিনায় নাজিল হয়েছে?', 'adv.q.count': 'সূরা {name}-এ কতটি আয়াত আছে?',
    'adv.q.next': 'সূরা {name}-এর ঠিক পরের সূরা কোনটি?', 'adv.q.word': 'এই শব্দটির অর্থ কী?', 'adv.q.story': 'এটি কার কাহিনি?',
    'adv.fb.surah': 'এটি সূরা {name}-এর আয়াত {ref}।', 'adv.fb.type': 'সূরা {name} {t}।', 'adv.fb.count': 'সূরা {name}-এ {n}টি আয়াত আছে।', 'adv.fb.next': 'সূরা {a}-এর পরে সূরা {b}।',
    'adv.fb.word': '{ar} মানে "{m}"।', 'adv.fb.story': 'এটি {who}-এর কাহিনি। সূরা {s}-এ পড়ুন।',
    'adv.detective.lead': 'একটি সূরা লুকিয়ে আছে। একে একে সূত্র আসবে: একটি শব্দ, কোথায় নাজিল, আয়াত সংখ্যা, একজন নবী বা শিক্ষা। যত কম সূত্র লাগবে তত বেশি পয়েন্ট।',
    'adv.det.note': 'প্রথম সূত্রে ১০০, দ্বিতীয়টিতে ৮০, তৃতীয়টিতে ৬০, চতুর্থটিতে ৪০, পঞ্চমটিতে ২০ পয়েন্ট। ভুল অনুমানে পরের সূত্র দেখা যায়।', 'adv.det.cases': 'কেস', 'adv.det.case': 'কেস {n}', 'adv.det.clue': 'সূত্র {n}', 'adv.det.more': 'পরের সূত্র দেখুন', 'adv.det.who': 'কোন সূরা?',
    'adv.det.wrong': 'এটি নয়। আরেকটি সূত্র দেখুন।', 'adv.det.fb': 'সূরাটি {name}।', 'adv.det.stamp.ok': 'সমাধান', 'adv.det.stamp.bad': 'কেস খোলা', 'adv.det.done': 'কেস শেষ', 'adv.det.solved': 'সঠিক: {b}-এর মধ্যে {a}', 'adv.det.avg': 'গড়ে সূত্র লেগেছে: {n}',
    'adv.det.c.word': 'এই সূরার মূল শব্দ: "{a}", "{b}"।', 'adv.det.c.word2': 'আরও মূল শব্দ: "{a}", "{b}"।', 'adv.det.c.type': 'এটি {t} নাজিল হয়েছে।', 'adv.det.c.count': 'এতে {n}টি আয়াত আছে।', 'adv.det.c.theme': 'এর শিক্ষা: {t}।', 'adv.det.c.prophet': 'এতে {who}-এর কথা আছে।', 'adv.det.c.start': 'এটি শুরু হয়েছে এই কথাগুলো দিয়ে:',
    'adv.escape.lead': 'আপনি আটকা পড়েছেন! পরপর ৫টি প্রশ্নের সঠিক উত্তর দিয়ে ৫টি তালা খুলুন। একটি ভুল হলে তালা আবার বন্ধ। সময়ের আগে বেরিয়ে আসুন।', 'adv.esc.note': 'টাইমার পুরো ঘরের জন্য, প্রতিটি প্রশ্নের জন্য নয়।', 'adv.esc.room': 'ঘর বেছে নিন',
    'adv.esc.room.wood': 'কাঠের দরজা', 'adv.esc.room.iron': 'লোহার দরজা', 'adv.esc.room.gold': 'সোনার দরজা', 'adv.esc.streak': 'খোলা তালা: {n}/{t}', 'adv.esc.win': 'আপনি বেরিয়ে এসেছেন!', 'adv.esc.lose': 'সময় শেষ', 'adv.esc.l1': 'সঠিক উত্তর: {n}', 'adv.esc.l2': 'ভুল: {n}', 'adv.esc.l3': 'বাকি সেকেন্ড: {n}', 'adv.esc.l4': 'দরজা বন্ধ রয়ে গেল। আবার চেষ্টা করুন!',
    'adv.boss.lead': 'একটি একটি করে লেভেল পার করুন। প্রতি ১০ম লেভেলে বস, কঠিন মিশ্র রাউন্ড। আপনার ৩টি হার্ট। ভুল উত্তরে একটি হার্ট যায়।', 'adv.boss.note': 'পার করা যেকোনো লেভেল আবার খেলতে পারবেন। প্রথমবার বস হারালে সবচেয়ে বড় পুরস্কার।', 'adv.boss.play': 'লেভেল {n} খেলুন', 'adv.boss.hp': 'বসের শক্তি: {n}',
    'adv.boss.win': 'বস পরাজিত!', 'adv.lvl.win': 'লেভেল পার!', 'adv.boss.lose': 'সব হার্ট শেষ', 'adv.boss.l2': 'বাকি হার্ট: {n}', 'adv.boss.l3': 'আবার চেষ্টা করুন, আপনি পারবেন!', 'adv.boss.unlocked': 'লেভেল {n} খুলেছে', 'adv.boss.nextlvl': 'পরের লেভেল {n}', 'adv.boss.auto': '{s} সেকেন্ডে লেভেল {n} শুরু হচ্ছে…',
    'adv.treasure.lead': 'সঠিক উত্তর দিলে আপনার অভিযাত্রী মানচিত্রে গুপ্তধনের দিকে এক ধাপ এগোবে। ভুল হলে ঝড় আসে, আপনি একই জায়গায় থাকেন।', 'adv.tr.note': '১১টি প্রশ্নের মধ্যে ৮ম ধাপে পৌঁছালে সিন্দুক খুলবে।', 'adv.tr.steps': 'ধাপ {a}/{t}', 'adv.tr.qleft': 'বাকি প্রশ্ন: {n}',
    'adv.tr.win': 'গুপ্তধন পেয়েছেন!', 'adv.tr.lose': 'মানচিত্র শেষ', 'adv.tr.l1': 'পৌঁছানো ধাপ: {n}', 'adv.tr.l2': 'সিন্দুক কয়েনে ভরা!', 'adv.tr.l3': 'খুব কাছাকাছি। আরেকটি মানচিত্র চেষ্টা করুন!',
    'adv.garden.lead': 'প্রতিদিন এলে আপনার গাছ একটু একটু বড় হয়। দিন বাদ গেলে গাছ শুধু বিশ্রাম নেয় ও ঝিমিয়ে পড়ে। ফিরে এসে পানি দিলেই জেগে ওঠে। বড় হওয়া কখনো হারায় না।', 'adv.garden.water': 'গাছে পানি দিন', 'adv.garden.again': 'আবার পানি দিন', 'adv.garden.drag': 'আমাকে গাছের কাছে টানুন',
    'adv.garden.m.seed': 'একটি ছোট বীজ অপেক্ষা করছে। পানি দিয়ে শুরু করুন!', 'adv.garden.m.happy': 'আপনার গাছ সুখী ও সতেজ।', 'adv.garden.m.thirsty': 'আপনার গাছ একটু তৃষ্ণার্ত। পানি পেলে খুশি হবে।', 'adv.garden.m.wilted': 'আপনার গাছ বিশ্রাম নিচ্ছে। চিন্তা নেই, পানি দিলেই জেগে উঠবে!',
    'adv.garden.days': '{n} দিনের যত্ন', 'adv.garden.stage': 'ধাপ {n}/{t}', 'adv.garden.next': 'বড় হতে আরও {n} দিন', 'adv.garden.max': 'পুরো বড় হয়েছে!', 'adv.garden.week': 'গত ৭ দিন', 'adv.garden.flower': 'ফুল', 'adv.garden.k.rose': 'গোলাপ', 'adv.garden.k.sun': 'সূর্যমুখী', 'adv.garden.k.lily': 'লিলি', 'adv.garden.k.tulip': 'টিউলিপ',
    'adv.garden.note': 'কোনো চাপ নেই: পানি দিতে একটি সহজ প্রশ্নের উত্তর দিতে হয়, আর দৈনিক চ্যালেঞ্জ শেষ করলেও একদিন গোনা হয়।', 'adv.garden.q': 'একটি প্রশ্নের উত্তর দিয়ে পানি দিন', 'adv.garden.q.s': 'গাছকে পানি দিতে উত্তর দিন। যেকোনো উত্তরেই হবে, শেখাই আসল।', 'adv.garden.already': 'আজ পানি দেওয়া হয়ে গেছে। কাল আবার আসুন!', 'adv.garden.grew': 'আপনার গাছ বড় হয়েছে!',
    'adv.chain.lead': 'কার্ডে একজন নবীর কাহিনির ঘটনাগুলো আছে, কিন্তু এলোমেলো। টেনে সঠিক ক্রমে সাজান, অথবা দুটি কার্ডে ট্যাপ করে অদলবদল করুন।', 'adv.ch.pick': 'একটি কাহিনি বেছে নিন', 'adv.ch.random': 'চমক দিন (৩টি কাহিনি)', 'adv.ch.events': '{n}টি ঘটনা', 'adv.ch.hint': 'কার্ড টানুন, অথবা দুটিতে ট্যাপ করে অদলবদল করুন।', 'adv.ch.check': 'ক্রম মিলিয়ে দেখুন',
    'adv.ch.no': 'এখনো হয়নি। {n}টি কার্ড ঠিক জায়গায় আছে।', 'adv.ch.ok': 'একদম ঠিক ক্রম! কাহিনিটি সূরা {s}-এ আছে।', 'adv.ch.reveal': 'এই হলো সঠিক ক্রম। আরও জানতে কুরআনে কাহিনিটি পড়ুন।', 'adv.ch.done': 'শিকল সম্পূর্ণ', 'adv.ch.l1': 'প্রথমবারেই ঠিক: {b}-এর মধ্যে {a}',
    'adv.cloud.lead': 'মূল শব্দের একটি মেঘ ভেসে যাচ্ছে। সব শব্দ একটি সূরা থেকে নেওয়া। বলুন তো সূরাটি কোনটি?', 'adv.cloud.note': 'হিন্টে আরবি মূল শব্দও দেখা যায়। হিন্ট নিলে কিছু পয়েন্ট কমে।', 'adv.cloud.q': 'এই শব্দগুলো কোন সূরার?', 'adv.cloud.hint': 'আরবি শব্দ দেখান', 'adv.cloud.fb': 'শব্দগুলো সূরা {name}-এর।', 'adv.cloud.done': 'মেঘ পরিষ্কার',
    'adv.tf.lead': 'একটি দাবি আসবে। এটি সত্য না মিথ্যা? কার্ড ডানে সোয়াইপ করলে সত্য, বামে করলে মিথ্যা, অথবা বোতামে ট্যাপ করুন। তাড়াতাড়ি, টাইমার চলছে!', 'adv.tf.note': 'দ্রুত উত্তরে বেশি পয়েন্ট। ধারাবাহিক উত্তরে বোনাস।', 'adv.tf.done': 'দ্রুত রাউন্ড শেষ',
    'adv.tf.type': 'সূরা {name} {t} নাজিল হয়েছে।', 'adv.tf.count': 'সূরা {name}-এ {n}টি আয়াত আছে।', 'adv.tf.verse': 'এই আয়াতটি সূরা {name}-এর।', 'adv.tf.next': 'সূরা {a}-এর ঠিক পরে সূরা {b}।', 'adv.tf.word': 'এই শব্দের অর্থ "{m}"।', 'adv.tf.story': 'এই ঘটনা: "{e}" {who}-এর কাহিনির।',
    'adv.speaker.lead': 'আয়াতটি পড়ুন এবং ঠিক করুন এতে কে কথা বলছেন: আল্লাহ, একজন নবী, নাকি একজন ফেরেশতা।', 'adv.sp.note': 'কথাগুলো দেখুন: কে বলছেন, আর কাকে বলছেন?', 'adv.sp.q': 'কে বলছেন?', 'adv.sp.allah': 'আল্লাহ', 'adv.sp.prophet': 'একজন নবী', 'adv.sp.angel': 'একজন ফেরেশতা', 'adv.sp.prophetN': 'নবী {n}',
    'adv.sp.fb': 'বক্তা {who}। সূরা {ref}।', 'adv.sp.done': 'বক্তা চেনা শেষ',
    'adv.meaning.lead': 'একবারে দুটি কার্ড উল্টান। প্রতিটি আরবি শব্দের সঙ্গে তার অর্থ মেলান। কম চালে বেশি পয়েন্ট।', 'adv.mm.note': 'অর্থগুলো আপনার ভাষা অনুযায়ী আসবে।', 'adv.mm.pairs': 'জোড়া', 'adv.mm.moves': 'চাল', 'adv.mm.moves.n': 'চাল: {n}', 'adv.mm.card': 'কার্ড', 'adv.mm.done': 'সব জোড়া মিলেছে', 'adv.mm.l1': 'চাল লেগেছে: {n}',
    'adv.puzzle.lead': 'আয়াতের শব্দগুলো এলোমেলো। আরবির মতো ডান থেকে বামে ক্রমে টেনে বসান।', 'adv.pz.note': 'কঠিন পাজলে হিন্ট না চাইলে অর্থ দেখা যায় না।', 'adv.pz.hint': 'অর্থ দেখান', 'adv.pz.drag': 'শব্দ টানুন, অথবা দুটি শব্দে ট্যাপ করে অদলবদল করুন।', 'adv.pz.done': 'পাজল শেষ',
    'adv.timeline.lead': 'নবীদের সবচেয়ে পুরোনো থেকে নতুন ক্রমে সাজান, অথবা প্রতিটি নবীকে তাঁর কাহিনির সঙ্গে মেলান।', 'adv.tl.note': 'ক্রম সাধারণভাবে শেখানো নবীদের ধারা অনুযায়ী।', 'adv.tl.how': 'কীভাবে খেলবেন', 'adv.tl.order': 'ক্রমে সাজান', 'adv.tl.order.s': 'সময়রেখায় নবীদের টেনে বসান', 'adv.tl.match': 'কাহিনি মেলান', 'adv.tl.match.s': 'প্রতিটি নবীকে তাঁর কাহিনির সঙ্গে জোড়া দিন',
    'adv.tl.q': 'কোন নবী আগে এসেছেন? টেনে ক্রমে সাজান।', 'adv.tl.oldest': 'সবচেয়ে পুরোনো', 'adv.tl.newest': 'সবচেয়ে নতুন', 'adv.tl.ok': 'সময়রেখা ঠিক হয়েছে!', 'adv.tl.mq': 'একজন নবীতে ট্যাপ করুন, তারপর তাঁর কাহিনিতে ট্যাপ করুন।', 'adv.tl.done': 'সময়রেখা সম্পূর্ণ',
    'adv.speed.lead': 'আপনার হাতে ৬০ সেকেন্ড। যত পারেন মিশ্র প্রশ্নের উত্তর দিন। পরপর ৫টি সঠিক হলে পয়েন্ট দ্বিগুণ ও ৩ সেকেন্ড বাড়ে। ১০টি হলে তিনগুণ।', 'adv.sr.note': 'ভুল উত্তরে ধারা ভাঙে, কিন্তু ঘড়ি চলতেই থাকে।', 'adv.sr.cnt': 'সঠিক: {n}', 'adv.sr.bonus': '+৩ সেকেন্ড!', 'adv.sr.done': 'সময় শেষ', 'adv.sr.l1': 'সঠিক উত্তর: {b}-এর মধ্যে {a}', 'adv.sr.beststreak': 'সেরা ধারা: {n}',
    'adv.story.lead': 'প্রতিদিন কুরআন থেকে একটি নতুন ছোট কাহিনি কার্ড থাকে। পড়ুন, তারপর ৩টি প্রশ্নের উত্তর দিন।', 'adv.story.today': 'আজকের কাহিনি', 'adv.story.done': 'আজ শেষ', 'adv.story.streak': 'কাহিনির ধারা: {n} দিন', 'adv.story.note': 'প্রতিদিন প্রথমবার পূর্ণ পুরস্কার। মজার জন্য আবার খেলতে পারেন।', 'adv.story.read': 'আজকের কাহিনি পড়ুন', 'adv.story.replay': 'আবার পড়ুন',
    'adv.story.part': 'অংশ {a}/{t}', 'adv.story.toquiz': 'প্রশ্ন শুরু করুন', 'adv.story.q1': 'এই কাহিনিতে প্রথমে কী ঘটেছিল?', 'adv.story.q2': 'এর ঠিক পরে কী ঘটেছিল?', 'adv.story.q3': '{who}-এর কাহিনি কোন সূরায় আছে?', 'adv.story.fb1': 'শুরুটা ছিল: {e}', 'adv.story.fb2': 'এরপর: {e}', 'adv.story.fb3': 'সূরা {s}-এ পড়ুন।', 'adv.story.end': 'কাহিনি সম্পূর্ণ', 'adv.story.again.note': 'আবার খেলা শেষ। নতুন কাহিনির জন্য কাল আসুন!',
  };
  G.I18N.extend('en', en); G.I18N.extend('bn', bn);
})((window.GTV = window.GTV || {}));
