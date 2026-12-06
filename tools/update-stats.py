#!/usr/bin/env python3
"""Odświeża liczniki wyświetleń i komentarzy filmów przypisanych do teczek.
Źródło: oficjalne YouTube Data API v3 (videos.list, part=statistics).
Klucz API w sekrecie repozytorium YT_API_KEY. Bez klucza skrypt nic nie zmienia,
a liczniki na stronie pozostają ukryte. Liczby nigdy nie są wpisywane ręcznie."""
import json, os, sys, urllib.request, urllib.parse, datetime, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
key = os.environ.get('YT_API_KEY', '').strip()
if not key:
    print('Brak YT_API_KEY: liczniki pozostają ukryte.'); sys.exit(0)
t = json.loads((ROOT / 'data/teczki.json').read_text(encoding='utf-8'))
ids = sorted({v['id'] for x in t['teczki'] for v in x.get('videos', [])})
out = {}
for i in range(0, len(ids), 50):
    q = urllib.parse.urlencode({'part': 'statistics', 'id': ','.join(ids[i:i + 50]), 'key': key})
    with urllib.request.urlopen('https://www.googleapis.com/youtube/v3/videos?' + q, timeout=30) as r:
        for it in json.load(r).get('items', []):
            s = it.get('statistics', {})
            out[it['id']] = {'views': int(s.get('viewCount', 0)), 'comments': int(s['commentCount']) if 'commentCount' in s else None}
if not out:
    print('API nie zwróciło danych: bez zmian.'); sys.exit(0)
p = ROOT / 'data/stats.json'
old = json.loads(p.read_text(encoding='utf-8')) if p.exists() else {}
if old.get('videos') == out:
    print('Bez zmian.'); sys.exit(0)
p.write_text(json.dumps({'updated': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'source': 'YouTube Data API v3', 'videos': out}, ensure_ascii=False, indent=1), encoding='utf-8')
print('Zapisano liczniki dla', len(out), 'filmów.')
