#!/usr/bin/env python3
"""Builds data/juz.js: the first verse [surah, ayah] of each of the 30 Juz.
Source: Al-Quran Cloud (api.alquran.cloud), edition quran-uthmani, field `juz` of every verse (6,236 verses).
Usage: python3 tools/build_juz.py [path/to/quran-uthmani.json]   (downloads it when no path is given)"""
import json, sys, urllib.request, os
src = sys.argv[1] if len(sys.argv) > 1 else None
if src: d = json.load(open(src))
else: d = json.load(urllib.request.urlopen('https://api.alquran.cloud/v1/quran/quran-uthmani'))
starts = {}; count = 0; prev = 0
for s in d['data']['surahs']:
    for a in s['ayahs']:
        count += 1; j = a['juz']
        assert j in (prev, prev + 1), (s['number'], a['numberInSurah'], j, prev)   # Juz never goes backwards or skips
        if j not in starts: starts[j] = [s['number'], a['numberInSurah']]
        prev = j
assert count == 6236 and sorted(starts) == list(range(1, 31)), (count, sorted(starts))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'juz.js')
with open(out, 'w') as f:
    f.write('/* First verse [surah, ayah] of each of the 30 Juz. Source: Al-Quran Cloud (api.alquran.cloud), edition quran-uthmani, `juz` field of all 6,236 verses. Rebuild: tools/build_juz.py */\n')
    f.write('window.GTV=window.GTV||{};window.GTV.JUZ_START=' + json.dumps([starts[j] for j in range(1, 31)], separators=(',', ':')) + ';\n')
print('ok', [starts[j] for j in range(1, 31)])
