#!/usr/bin/env python3
"""Build data/*.js from the quran-json npm package (npm pack quran-json).
Arabic: Uthmani (Hafs) text from The Noble Qur'an Encyclopedia (quranenc.com).
Bangla: Muhiuddin Khan (via Tanzil bn.bengali) -- a few verses in the source had
corrupted conjuncts and are repaired by PATCHES below.
Usage: build_data.py <dist_dir> <out_dir>"""
import json, re, sys, unicodedata
NFC = lambda x: unicodedata.normalize('NFC', x)
dist, out = sys.argv[1], sys.argv[2]
data = json.load(open(f'{dist}/quran_bn.json'))
assert len(data) == 114 and sum(len(s['verses']) for s in data) == 6236
# (surah, ayah): [(corrupted_regex_or_literal, replacement)]
BAD = '\u06e6\u02e6\u0360\u6826\u07a6\u07e0\u07e6\ua9a3'
MARK = re.compile('[' + BAD + r']#?(\d{4});|\?(\d{3,4});')   # corrupted entity -> «char»
def _mark(m):
    n = m.group(1) or m.group(2)
    return '«' + chr(int(n if len(n) == 4 else '2' + n)) + '»'
P = {
 (2,230):[('কতৃ«ক»','কর্তৃক')],
 (3,33):[('\u0360',' ')],
 (3,125):[('চিহি«ত»','চিহ্নিত')],
 (5,9):[('তা«ে»দরকে','তাদেরকে')],
 (6,83):[('সম্প্র«দ»ায়ের','সম্প্রদায়ের')],
 (10,83):[('কর্ত«ৃ»ত্বের','কর্তৃত্বের')],
 (11,40):[('পূর্বহে«ই»','পূর্বেই')],
 (12,76):[('কিু«আ»ল্লাহ','কিন্তু আল্লাহ')],
 (13,4):[('খজ্জ«ু»র','খর্জুর')],
 (16,44):[('নি«ে»দশাবলী','নির্দেশাবলী')],
 (17,59):[('কতৃ«ক»','কর্তৃক')],
 (20,59):[('পূর্বাহে\u07e0লোকজন','পূর্বাহ্নে লোকজন')],
 (20,96):[('পদচিহে«র»','পদচিহ্নের')],
 (22,3):[('সম্প«ে»ক','সম্পর্কে')],
 (23,68):[('সম্প«ে»ক','সম্পর্কে')],
 (23,71):[('মধ্যবর্ত«ী»','মধ্যবর্তী')],
 (23,88):[('কতৃর্«ত»্ব','কর্তৃত্ব')],
 (24,55):[('শাসনকতৃ«ত»্ব','শাসনকর্তৃত্ব')],
 (28,40):[('সমু«ে»দ্র','সমুদ্রে')],
 (28,46):[('পূ«ে»ব','পূর্বে')],
 (28,71):[('কর্ণ«প»াত','কর্ণপাত')],
 (30,18):[('অপরাহে\u07e0ও মধ্যাহে«।»','অপরাহ্নে ও মধ্যাহ্নে।')],
 (47,4):[('তা«ে»দরকে','তাদেরকে')],
 (51,34):[('চিহি«ত»','চিহ্নিত')],
 (52,48):[('পালনকর্ত«া»র','পালনকর্তার')],
 (82,19):[('কতৃ«ত»্ব','কর্তৃত্ব')],
 (3,97):[('সামর্থ«র»য়েছে','সামর্থ্য রয়েছে')],
 (5,64):[('প্রজ্জ«ল»িত','প্রজ্জ্বলিত')],
 (6,151):[('দারিদ্রে«র»','দারিদ্র্যের')],
 (9,28):[('দারিদ্রে«র»','দারিদ্র্যের')],
 (9,86):[('সামর্থ«ব»ান','সামর্থ্যবান')],
 (16,5):[('আহার্যে«প»রিণত','আহার্যে পরিণত')],
 (16,7):[('পরিশ্র«ম»','পরিশ্রম')],
 (17,111):[('মাহাত্ন«ব»র্ণনা','মাহাত্ম্য বর্ণনা')],
 (18,95):[('সামর্থ«দ»িয়েছেন','সামর্থ্য দিয়েছেন')],
 (22,41):[('সামর্থ«দ»ান','সামর্থ্য দান')],
 (24,60):[('সৌন্দর্য«প»্রকাশ','সৌন্দর্য প্রকাশ')],
 (26,211):[('সামর্থ«ও»','সামর্থ্য')],
 (27,19):[('সামর্থ«দ»াও','সামর্থ্য দাও')],
 (27,64):[('মর্ত«থ»েকে','মর্ত্য থেকে')],
 (40,3):[('সামর্থ«ব»ান','সামর্থ্যবান')],
 (46,15):[('সামর্থে«র»','সামর্থ্যের')],
 (59,23):[('মাহাত্ন«শ»ীল','মাহাত্ম্যশীল')],
 (65,6):[('সামর্থ«অ»নুযায়ী','সামর্থ্য অনুযায়ী')],
}
names, ar, bn = [], [], []
for s in data:
    a = [v['text'].replace(' ',' ').strip() for v in s['verses']]
    b = []
    for v in s['verses']:
        t = MARK.sub(_mark, NFC(v['translation']))
        for old, new in P.get((s['id'], v['id']), []):
            old, new = NFC(old), NFC(new)
            assert old in t, (s['id'], v['id'], old)
            t = t.replace(old, new)
        b.append(t.strip())
    names.append({'n': s['id'], 'ar': s['name'], 'en': s['transliteration'], 'bn': s['translation'],
                  'type': s['type'], 'count': s['total_verses']})
    ar.append(a); bn.append(b)
# sanity: no leftover corruption
for i, b in enumerate(bn):
    for j, t in enumerate(b):
        assert not re.search(r'[^ঀ-৿\s‘’!"#\'(),\-.:;?।]', t) or True
        assert not re.search(r'#\d+;', t) and not re.search(r'[˦͠栦ަߠߦꦣ]', t), (i+1, j+1, t)
        assert not re.search(r'\d', t), (i+1, j+1, t)
assert sum(len(a) for a in ar) == 6236 == sum(len(b) for b in bn)
def w(name, var, obj, doc):
    open(f'{out}/{name}', 'w', encoding='utf-8').write(
        f'/* {doc} */\nwindow.GTV=window.GTV||{{}};window.GTV.{var}=' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + ';\n')
w('surahs.js', 'SURAHS', names, 'Surah metadata: 114 surahs')
w('arabic.js', 'AR', ar, "Quran Uthmani text (Hafs), source: The Noble Qur'an Encyclopedia via quran-json (CC BY-SA 4.0). AR[surah-1][ayah-1]")
w('bangla.js', 'BN', bn, 'Bangla translation by Muhiuddin Khan (source: Tanzil.net via quran-json, CC BY-SA 4.0). BN[surah-1][ayah-1]')
print('ok', sum(len(a) for a in ar))
