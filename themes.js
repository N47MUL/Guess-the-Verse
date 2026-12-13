/* Guess the Verse - maps verses to illustrations.
 * A scene is chosen only when the verse itself mentions the subject (keyword match on the
 * Arabic text) or when a whole short surah is about that subject. Otherwise an Islamic
 * geometric pattern is shown, so illustrations never mislead. */
(function (G) {
  'use strict';
  /* normalise Arabic: strip marks, unify letter shapes (keeps alef so clitics can be stripped) */
  const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]/g;
  function norm(s) {
    return s.replace(MARKS, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ـ/g, '');
  }
  function stems(tok) {
    const base = new Set([tok]);
    let cur = tok;
    for (let i = 0; i < 2; i++) {
      if (/^[وفبكل]/.test(cur) && cur.length > 3) { cur = cur.slice(1); base.add(cur); } else break;
    }
    if (tok.startsWith('لل')) { base.add('ل' + tok.slice(2)); base.add(tok.slice(2)); }
    const all = new Set(base);
    for (const c of base) if (c.startsWith('ال') && c.length > 4) all.add(c.slice(2));
    return { base, all };
  }
  /* words: plain = stem match (clitics and "al-" ignored); "=word" = whole word only (clitics ignored) */
  function prepWords(list) {
    const stem = new Set(), exact = new Set();
    for (const k of list) (k[0] === '=' ? exact.add(norm(k.slice(1))) : stem.add(norm(k)));
    return { stem, exact };
  }

  /* ordered: first match wins (specific before generic). 'w' = words, 'p' = phrases */
  const RULES = [
    ['elephant', { w: ['فيل'] }],
    ['pearls', { w: ['لؤلؤ', 'مرجان', 'لؤلؤا', 'اللؤلؤ'] }],
    ['scale', { w: ['ميزان', 'موازين'] }],
    ['lantern', { w: ['مصباح', 'مشكوه', 'زجاجه', 'نور', 'نورا', 'نورهم', 'نوره'] }],
    ['cave', { w: ['كهف'] }],
    ['spider', { w: ['عنكبوت'] }],
    ['ant', { w: ['نمل', 'نمله'] }],
    ['bee', { w: ['نحل'] }],
    ['fish', { w: ['حوت'] }],
    ['ship', { w: ['=الفلك', 'سفينه', '=فلك'].filter((x) => x !== '=فلك') }],
    ['kaaba', { p: ['المسجد الحرام', 'البيت العتيق', 'البيت الحرام', 'هذا البيت', 'ببكه', 'الكعبه', 'مقام ابراهيم', 'مقام ابرهيم', 'بيتي للطايفين'], w: ['=مكه', 'حج', 'الصفا', 'المروه', 'معتمر', 'عمره', 'عرفت', 'المشعر'] }],
    ['coins', { w: ['اموال', 'اموالهم', 'اموالكم', 'زكوه', 'ينفقون', 'انفقوا', 'ذهب', 'فضه', 'دينار', 'درهم', 'صدقت', 'صدقه', 'الصدقت'] }],
    ['quake', { w: ['زلزال', 'زلزلت', 'زلزالها', 'رجفه', 'الراجفه'] }],
    ['horse', { w: ['العديت', 'الخيل', 'ضبحا', 'الصفنت', 'الجياد'] }],
    ['camel', { w: ['=الابل', 'ناقه', 'ناقت'] }],
    ['cow', { w: ['بقره', 'بقرت', '=الانعم', 'بهيمه'] }],
    ['birds', { w: ['طير', 'طيرا', 'ابابيل', 'غرابا', 'هدهد', 'طيرا'] }],
    ['fig', { w: ['تين', 'زيتون', 'زيتونه'] }],
    ['palm', { w: ['نخل', 'نخله', 'رطبا', 'نخيل', 'طلعها'] }],
    ['fruit', { w: ['اعنب', 'رمان', 'فكهه', 'ثمرت'], p: ['جنت من اعناب'] }],
    ['wheat', { w: ['سنبله', 'سنابل', 'زرع', 'حصاده', 'حصيد', 'سنبلت'] }],
    ['thunder', { w: ['رعد', 'برق', 'صوعق', 'صيب'] }],
    ['wind', { w: ['ريح', 'رياح', 'ريحا', 'الذريت', 'عاصف', 'عاصفه'] }],
    ['rain', { w: ['مطر', 'مطرا', 'غيث', 'سحاب', 'مدرارا', 'ودق', 'وبل', 'ثجاجا', 'المزن'], p: ['من السماء ماء', 'السماء ماء', 'ماء من السماء', 'السماء ماء'] }],
    ['fire', { w: ['نار', 'نارا', 'جهنم', 'سعير', 'لظي', 'جحيم', 'حطمه', 'سقر', 'سعيرا'] }],
    ['garden', { w: ['جنت', 'جنات', 'انهر', 'عدن', 'فردوس'], p: ['اصحب الجنه', 'ادخلوا الجنه', 'ادخل الجنه', 'دخلوا الجنه', 'يدخلون الجنه', 'تدخلوا الجنه', 'تلك الجنه', 'تجري من تحتها الانهر', 'تجري من تحتهم الانهر'] }],
    ['dunes', { w: ['احقاف', 'بالاحقاف'] }],
    ['moon', { w: ['قمر', 'هلال', '=الاهله', 'رمضان', 'الصيام', 'صيام'] }],
    ['sun', { w: ['شمس'] }],
    ['dawn', { w: ['فجر', 'صبح', 'ضحي', 'فلق'] }],
    ['sunset', { w: ['=العصر', 'غروب', 'اصيلا', 'اصال'] }],
    ['stars', { w: ['نجم', 'نجوم', 'كوكب', 'كواكب', 'ثريا', 'طارق', 'ثاقب', 'شعري'] }],
    ['night', { w: ['ليل', 'ليله', 'ليلا', 'عسعس'] }],
    ['day', { w: ['نهار', 'نهارا'] }],
    ['mountain', { w: ['جبل', 'جبال', 'طور', 'رواسي', 'راسي'] }],
    ['sea', { w: ['بحر', 'بحرين', 'يم', 'بحار'] }],
    ['mosque', { w: ['مسجد', 'مساجد', 'صلوه', 'صلوت', 'سجدا', 'ركعا', 'ركعين', 'ركع'] }],
    ['book', { w: ['قلم', 'اقرا', '=الكتب', '=الكتاب', 'سطرون', 'مداد', 'الواح', 'صحف'] }],
    ['heavens', { w: ['سموت', 'سماء', 'سمآء'] }],
    ['earth', { w: ['ارض', 'نبات', 'شجر', 'شجره', 'ثمر'] }],
  ];
  /* prepare */
  const PREP = RULES.map(([id, k]) => ({
    id,
    words: prepWords(k.w || []),
    phrases: (k.p || []).map((p) => norm(p)),
  }));
  /* whole short surahs that are about one subject (used only when no keyword matched) */
  const SURAH_DEFAULT = { 105: 'elephant', 97: 'night', 99: 'quake' };
  /* extra hand-picked verse overrides: "surah:ayah" -> scene */
  const VERSE = {
    '105:3': 'birds', '106:1': 'caravan', '106:2': 'caravan', '106:3': 'kaaba', '105:4': 'birds', '105:5': 'wheat',
    '24:35': 'lantern', '55:19': 'sea', '55:20': 'sea', '55:22': 'pearls', '55:24': 'ship', '55:7': 'scale', '55:8': 'scale', '55:9': 'scale',
    '88:17': 'camel', '88:18': 'heavens', '88:19': 'mountain', '88:20': 'earth', '16:68': 'bee', '16:69': 'bee',
    '29:41': 'spider', '27:18': 'ant', '27:19': 'ant', '2:67': 'cow', '2:68': 'cow', '2:69': 'cow', '2:70': 'cow', '2:71': 'cow', '2:72': 'cow', '2:73': 'cow',
    '2:255': 'heavens', '2:261': 'wheat', '2:164': 'ship', '17:78': 'dawn', '17:79': 'night', '36:37': 'night', '36:38': 'sun', '36:39': 'moon', '36:40': 'moon',
    '99:1': 'quake', '99:2': 'quake', '99:3': 'quake', '101:5': 'mountain', '91:1': 'sun', '91:2': 'moon', '91:3': 'day', '91:4': 'night',
    '12:94': null, '114:6': null, '100:1': 'horse', '100:2': 'horse', '100:3': 'horse', '100:4': 'horse', '100:5': 'horse', '103:1': 'sunset', '85:1': 'stars', '86:1': 'stars', '86:3': 'stars', '112:1': null, '112:2': null, '112:3': null, '112:4': null,
    '67:3': 'heavens', '67:5': 'stars', '78:6': 'earth', '78:7': 'mountain', '78:13': 'sun', '78:14': 'rain', '78:15': 'wheat', '78:16': 'garden',
    '80:24': 'wheat', '80:25': 'rain', '80:26': 'earth', '80:27': 'wheat', '80:28': 'fruit', '80:29': 'fig', '80:30': 'palm', '80:31': 'fruit', '80:32': 'cow',
    '95:1': 'fig', '95:2': 'mountain', '95:3': 'kaaba', '18:9': 'cave', '18:10': 'cave', '18:11': 'cave', '18:16': 'cave', '18:17': 'cave', '18:18': 'cave', '18:19': 'cave', '18:22': 'cave',
    '71:15': 'heavens', '71:16': 'moon', '71:17': 'earth', '71:19': 'earth',
    '36:33': 'wheat', '36:34': 'palm', '36:35': 'fruit', '36:41': 'ship', '36:42': 'ship',
    '30:48': 'rain', '30:24': 'thunder', '13:12': 'thunder', '13:13': 'thunder', '13:17': 'rain',
  };
  let lastHit = '';
  function sceneFor(s, a, text) {
    lastHit = '';
    const key = s + ':' + a;
    if (key in VERSE) return VERSE[key];
    const toks = norm(text).split(/\s+/).filter(Boolean);
    const joined = ' ' + toks.join(' ') + ' ';
    const stemSets = toks.map(stems);
    for (const r of PREP) {
      for (const p of r.phrases) if (joined.includes(' ' + p + ' ') || joined.includes(' ' + p)) { lastHit = p; return r.id; }
      for (const ss of stemSets) {
        for (const w of ss.all) if (r.words.stem.has(w)) { lastHit = w; return r.id; }
        for (const w of ss.base) if (r.words.exact.has(w)) { lastHit = '=' + w; return r.id; }
      }
    }
    return SURAH_DEFAULT[s] || null;
  }
  G.THEMES = { hit: () => lastHit, norm, sceneFor, RULES, SURAH_DEFAULT, VERSE };
})((window.GTV = window.GTV || {}));
