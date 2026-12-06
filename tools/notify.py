#!/usr/bin/env python3
"""Wysyła powiadomienia push (OneSignal) o nowościach: BREAKING NEWS, TYLKO U NAS, NA ŻYWO,
Temat dnia w Radarze i nowe filmy. Porównuje stan sprzed zmiany (BEFORE) z bieżącym.
Bez klucza ONESIGNAL_KEY nic nie wysyła. Bez zależności zewnętrznych."""
import json, os, re, subprocess, sys, urllib.request, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
KEY = os.environ.get('ONESIGNAL_KEY', '').strip()
m = re.search(r"window\.PUSH\s*=\s*\{[^}]*appId:\s*'([^']+)'", (ROOT / 'data.js').read_text(encoding='utf-8'))
APP = m.group(1) if m else ''
BEFORE = os.environ.get('BEFORE', '').strip() or 'HEAD~1'

def old(path):
    try: return subprocess.run(['git', 'show', f'{BEFORE}:{path}'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    except Exception: return None
def js(text, fallback):
    try: return json.loads(text) if text else fallback
    except Exception: return fallback
def vids(text):
    if not text: return []
    try: return json.loads(text.split('=', 1)[1].strip().rstrip(';'))
    except Exception: return []

msgs = []
n_new, n_old = js((ROOT / 'data/news.json').read_text(encoding='utf-8'), {}), js(old('data/news.json'), {})
for kind, label, tag in (('breaking', 'BREAKING NEWS', 'breaking'), ('tylko', 'TYLKO U NAS', 'tylko')):
    seen = {x.get('id') for x in n_old.get(kind, [])}
    for x in n_new.get(kind, []):
        if x.get('id') not in seen and not x.get('cicho'):
            msgs.append((tag, label, x['title'], f"https://bezmaski.me/#/{'breaking' if kind == 'breaking' else 'tylko-u-nas'}/{x['id']}"))
L, Lo = n_new.get('live') or {}, n_old.get('live') or {}
if L.get('on') and not (Lo.get('on') and Lo.get('since') == L.get('since')):
    msgs.append(('live', 'NA ŻYWO', L.get('title') or 'Transmisja Bez Maski', 'https://bezmaski.me/#/na-zywo'))
r_new, r_old = js((ROOT / 'data/radar.json').read_text(encoding='utf-8'), {}), js(old('data/radar.json'), {})
t, to = r_new.get('temat') or {}, r_old.get('temat') or {}
if t.get('title') and (t.get('title'), t.get('date')) != (to.get('title'), to.get('date')):
    msgs.append(('serwis', 'Radar · Temat dnia', t['title'], 'https://bezmaski.me/#/radar'))
v_new, v_old = vids((ROOT / 'videos.js').read_text(encoding='utf-8')), vids(old('videos.js'))
if v_old:
    seen = {v['id'] for v in v_old}
    for v in v_new[:3]:
        if v['id'] not in seen:
            msgs.append(('wideo', 'Nowy materiał', v['title'], f"https://bezmaski.me/#/film/{v['id']}"))

if not msgs: print('Brak nowości do powiadomienia.'); sys.exit(0)
if not (KEY and APP): print('Powiadomienia nieaktywne (brak appId w data.js lub sekretu ONESIGNAL_KEY). Wykryto:', [m[1] + ': ' + m[2] for m in msgs]); sys.exit(0)
for tag, head, body, url in msgs[:5]:
    req = urllib.request.Request('https://api.onesignal.com/notifications?c=push', method='POST',
        headers={'Authorization': 'Key ' + KEY, 'Content-Type': 'application/json'},
        data=json.dumps({'app_id': APP, 'target_channel': 'push', 'filters': [{'field': 'tag', 'key': tag, 'relation': '=', 'value': '1'}],
                         'headings': {'en': head, 'pl': head}, 'contents': {'en': body, 'pl': body}, 'url': url,
                         'chrome_web_icon': 'https://bezmaski.me/icons/icon-192.png'}).encode())
    try:
        with urllib.request.urlopen(req, timeout=30) as r: print(head, '·', body, '→', r.status, r.read()[:200])
    except urllib.error.HTTPError as e: print('Błąd OneSignal', e.code, e.read()[:300]); sys.exit(1)
