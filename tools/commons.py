"""Download portraits from Wikimedia Commons and log their licence.
Usage: py -3 tools/commons.py public/media/photos "putin=Vladimir Putin 2023 cropped" "rubio=Marco Rubio official portrait"
Writes <key>.jpg and updates credits.json (file, page, licence, author). Open each image: search can return the wrong person
or a decades-old photo; retry with a better query (add the year, "official portrait", "cropped")."""
import json
import os
import re
import sys
import urllib.parse
import urllib.request

out = sys.argv[1]
queries = dict(a.split('=', 1) for a in sys.argv[2:])
UA = {'User-Agent': 'NewsGraphicsResearch/0.1 (personal project)'}
strip = lambda s: re.sub('<[^>]+>', '', s or '').strip()
os.makedirs(out, exist_ok=True)
log = {}
for key, q in queries.items():
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': f'filetype:bitmap {q}',
        'gsrnamespace': 6, 'gsrlimit': 5, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': 900})
    try:
        data = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        pages = sorted(data['query']['pages'].values(), key=lambda p: p.get('index', 99))
        pick = next((p for p in pages if p['imageinfo'][0]['height'] >= p['imageinfo'][0]['width'] * 0.9), pages[0])
        ii = pick['imageinfo'][0]
        md = ii.get('extmetadata', {})
        img = urllib.request.urlopen(urllib.request.Request(ii['thumburl'], headers=UA), timeout=60).read()
        open(os.path.join(out, f'{key}.jpg'), 'wb').write(img)
        log[key] = {'file': pick['title'], 'page': ii['descriptionurl'], 'license': strip(md.get('LicenseShortName', {}).get('value')),
                    'artist': strip(md.get('Artist', {}).get('value'))[:120]}
        print(key, '->', pick['title'], '|', log[key]['license'])
    except Exception as e:
        print(key, 'FAILED', e)
path = os.path.join(out, 'credits.json')
old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
old.update(log)
json.dump(old, open(path, 'w', encoding='utf-8'), indent=1)
