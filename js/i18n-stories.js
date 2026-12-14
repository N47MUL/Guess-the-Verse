/* Guess the Verse - strings for the Quran Stories quiz (js/stories.js) */
(function (G) {
  'use strict';
  const en = {
    'm.stories.tag': 'New', 'm.stories.title': 'Quran Stories', 'm.stories.sub': 'Whose story is this? Which Surah tells it? What does a Surah teach?',
    'stories.eyebrow': 'Stories and lessons',
    'stories.lead': 'Guess the prophet or person from a story in the Quran, find the Surah that tells it, and learn the main message of short Surahs.',
    'stories.note': 'Questions use well-known accounts from the Quran. The answer screen names the Surah so you can read the story yourself.',
    'q.story.who': 'Whose story is this?', 'q.story.place': 'Which Surah?', 'q.story.theme': 'What is the main message of Surah {surah}?', 'q.story.themeS': 'Which Surah teaches this?',
    'fb.story.who': 'This is the story of {who}. Read it in Surah {surahs}.', 'fb.story.place': 'The answer is Surah {name}.', 'fb.story.theme': 'Surah {name}: {t}.',
    'rtype.story': 'Quran stories',
  };
  const bn = {
    'm.stories.tag': 'নতুন', 'm.stories.title': 'কুরআনের কাহিনি', 'm.stories.sub': 'এটি কার কাহিনি? কোন সূরায় আছে? সূরাটি কী শেখায়?',
    'stories.eyebrow': 'কাহিনি ও শিক্ষা',
    'stories.lead': 'কুরআনের কাহিনি থেকে নবী বা ব্যক্তিকে চিনুন, কোন সূরায় তা আছে খুঁজে বের করুন এবং ছোট সূরাগুলোর মূল শিক্ষা জানুন।',
    'stories.note': 'প্রশ্নগুলো কুরআনের সুপরিচিত বর্ণনা থেকে নেওয়া। উত্তরের পর সূরার নাম দেখানো হয়, যাতে আপনি নিজে কাহিনিটি পড়তে পারেন।',
    'q.story.who': 'এটি কার কাহিনি?', 'q.story.place': 'কোন সূরা?', 'q.story.theme': 'সূরা {surah}-এর মূল শিক্ষা কী?', 'q.story.themeS': 'কোন সূরা এই শিক্ষা দেয়?',
    'fb.story.who': 'এটি {who}-এর কাহিনি। সূরা {surahs}-এ পড়ুন।', 'fb.story.place': 'উত্তর সূরা {name}।', 'fb.story.theme': 'সূরা {name}: {t}।',
    'rtype.story': 'কুরআনের কাহিনি',
  };
  G.I18N.extend('en', en); G.I18N.extend('bn', bn);
})((window.GTV = window.GTV || {}));
