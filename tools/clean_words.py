"""Merge punctuation tokens into the previous word and fix misheard words.
Usage: py -3 tools/clean_words.py IN.words.json OUT.words.json
Edit FIX for each episode (the transcriber mishears names)."""
import json
import sys

FIX = {
    'Kiev': 'Kyiv', 'Kiev.': 'Kyiv.', 'Zaporizhia,': 'Zaporizhzhia,', 'Zapparizia.': 'Zaporizhzhia.', 'III': 'Three',
    'Serhi': 'Serhii', 'Isincott': 'Eisenkot', 'Army': 'army', 'Chief': 'chief', 'Central': 'central', 'rip': 'ripped',
    'Gaddi': 'Gadi', 'Kinjal': 'Kinzhal', 'kilometers': 'kilometres',
    'claimed': 'claim', 'Maritime': 'maritime', 'Agency': 'agency', 'Navy': 'navy', 'Trump': 'Trump',
    'Base': 'base,', 'Air': 'air', 'Valery': 'Valerii', 'Zaluzny,': 'Zaluzhnyi,',
}

src, out = sys.argv[1], sys.argv[2]
merged = []
for w in json.load(open(src, encoding='utf-8')):
    t = w['text']
    if merged and (t[:1] in '.,-' or t.startswith("'")):
        merged[-1]['text'] += t
        merged[-1]['end'] = w['end']
    else:
        merged.append(dict(w))
for w in merged:
    w['text'] = FIX.get(w['text'], w['text'])
    if w['end'] <= w['start']:
        w['end'] = w['start'] + 0.3
json.dump(merged, open(out, 'w', encoding='utf-8'), indent=0)
print(len(merged), ' '.join(w['text'] for w in merged))
