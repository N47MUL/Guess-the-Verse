#!/usr/bin/env python3
"""Build data/translit.js (English/Latin transliteration) from Al-Quran Cloud edition en.transliteration.
Usage: curl -s https://api.alquran.cloud/v1/quran/en.transliteration -o tr.json; python3 tools/build_translit.py tr.json data/translit.js
Checks 114 Surahs, 6,236 verses and that every Surah's verse count matches data/arabic.js."""
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding='utf8'))['data']
assert d['edition']['identifier'] == 'en.transliteration'
ar = json.loads(re.search(r'GTV\.AR=(\[.*\]);?\s*$', open('data/arabic.js', encoding='utf8').read(), re.S).group(1))
S = d['surahs']
assert len(S) == 114 and all(len(S[i]['ayahs']) == len(ar[i]) for i in range(114))
tr = [[re.sub(r'\s+', ' ', a['text']).strip() for a in s['ayahs']] for s in S]
assert sum(map(len, tr)) == 6236 and all(t for s in tr for t in s)
open(out, 'w', encoding='utf8').write(
  "/* English (Latin) transliteration, edition en.transliteration from Al-Quran Cloud (api.alquran.cloud). TR[surah-1][ayah-1] */\n"
  "window.GTV=window.GTV||{};window.GTV.TR=" + json.dumps(tr, ensure_ascii=False, separators=(',', ':')) + ";\nwindow.GTV.trReady&&window.GTV.trReady();\n")
