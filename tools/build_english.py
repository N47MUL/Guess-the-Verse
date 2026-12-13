#!/usr/bin/env python3
"""Build data/english.js (English meanings + English Surah names) from the quran-json npm package.
Usage: npm pack quran-json && tar xzf quran-json-*.tgz; build_english.py package/dist/quran_en.json data/english.js
Checks that the verse count of every Surah matches data/arabic.js."""
import json, re, sys
src, out = sys.argv[1], sys.argv[2]
en = json.load(open(src, encoding='utf8'))
ar = json.loads(re.search(r'GTV\.AR=(\[.*\]);?\s*$', open('data/arabic.js', encoding='utf8').read(), re.S).group(1))
assert len(en) == 114 and all(len(en[i]['verses']) == len(ar[i]) for i in range(114))
txt = [[v['translation'].strip() for v in s['verses']] for s in en]
open(out, 'w', encoding='utf8').write(
  "/* English translation from The Noble Qur'an Encyclopedia via quran-json (CC BY-SA 4.0). EN[surah-1][ayah-1] */\n"
  "window.GTV=window.GTV||{};window.GTV.EN=" + json.dumps(txt, ensure_ascii=False, separators=(',', ':')) + ";\n"
  "/* English meanings of the Surah names */\nwindow.GTV.ENS=" + json.dumps([s['translation'] for s in en], ensure_ascii=False) + ";\n")
