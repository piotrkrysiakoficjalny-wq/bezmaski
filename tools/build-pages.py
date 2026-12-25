#!/usr/bin/env python3
"""Buduje osobne strony akt pod zwykłymi adresami (bezmaski.me/teczki/<id>/)
oraz sitemap.xml. Uruchamiane automatycznie przy każdej zmianie data/teczki.json."""
import json, html, os, re, shutil, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://bezmaski.me'
E = lambda s: html.escape(str(s or ''), quote=True)

def short(s, n=158):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0].rstrip(',;:—-') + '…'

src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
# Chrome nie powinien tłumaczyć polskiej strony: html translate=no i meta notranslate z index.html.
if 'translate="no"' not in src.split('>', 1)[0]:
    src = src.replace('<html lang="pl">', '<html lang="pl" translate="no">', 1)
if 'name="google" content="notranslate"' not in src:
    src = src.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="google" content="notranslate">', 1)
# statyczna treść strony głównej (między <div id="app"> a <!--/app-->) nie trafia do stron teczek
src = re.sub(r'<div id="app">.*?<!--/app--></div>', '<div id="app"></div>', src, count=1, flags=re.S)
data = json.load(open(os.path.join(ROOT, 'data', 'teczki.json'), encoding='utf-8'))
teczki = data['teczki']

out = os.path.join(ROOT, 'teczki')
if os.path.isdir(out): shutil.rmtree(out)
os.makedirs(out)

def page(t):
    url = f"{BASE}/teczki/{t['id']}/"
    grp = t.get('group') or ''
    kind = 'książka Piotra Krysiaka' if grp == 'Książki' else 'akta sprawy'
    title = f"{t['title']} — {kind} · Bez Maski"
    desc = short(t.get('lead')) or f"Akta sprawy {t['title']} w serwisie Bez Maski Piotra Krysiaka."
    vids = t.get('videos') or []
    img = f"https://i.ytimg.com/vi/{vids[0]['id']}/hqdefault.jpg" if vids else f"{BASE}/icons/icon-512.png"
    h = src
    h = h.replace('<head>', '<head>\n<base href="/">', 1)
    h = re.sub(r'<title>.*?</title>', f'<title>{E(title)}</title>', h, count=1, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{E(desc)}">', h, count=1)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', h, count=1)
    h = re.sub(r'<meta property="og:type" content="[^"]*">', '<meta property="og:type" content="article">', h, count=1)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{E(t["title"])} — {kind}">', h, count=1)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{E(desc)}">', h, count=1)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">\n<meta property="og:image" content="{img}">', h, count=1)
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": t['title'], "description": desc, "url": url,
          "inLanguage": "pl", "dateModified": t.get('updated'), "isPartOf": {"@type": "WebSite", "name": "Bez Maski", "url": BASE + "/"},
          "author": {"@type": "Person", "name": "Piotr Krysiak"}}
    h = h.replace('</head>', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n</head>', 1)
    # treść widoczna bez JavaScript; aplikacja zastępuje ją pełnym widokiem teczki
    items = [x.get('text') for x in (t.get('sekcje') or {}).get('ustalenia', [])[:8] if x.get('text')]
    body = [f'<main id="main" style="max-width:780px;margin:0 auto;padding:24px 18px">',
            f'<p><a href="/">Bez Maski</a> / <a href="/#/teczki">Akta</a>{(" / " + E(grp)) if grp else ""}</p>',
            f'<h1>{E(t["title"])}</h1>', f'<p>{E(t.get("lead"))}</p>']
    if items: body.append('<h2>Ustalenia</h2><ul>' + ''.join(f'<li>{E(i)}</li>' for i in items) + '</ul>')
    if vids: body.append('<h2>Filmy</h2><ul>' + ''.join(f'<li><a href="https://www.youtube.com/watch?v={E(v["id"])}">{E(v.get("title"))}</a></li>' for v in vids) + '</ul>')
    body.append(f'<p><a href="/#/teczka/{E(t["id"])}">Otwórz pełne akta</a></p></main>')
    h = h.replace('<div id="app"></div>', '<div id="app">' + ''.join(body) + '</div>', 1)
    h = h.replace('<script src="logo.js"></script>', f'<script>window.BM_ROUTE="teczka/{t["id"]}";</script>\n<script src="logo.js"></script>', 1)
    d = os.path.join(out, t['id']); os.makedirs(d)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(h)
    return url, t.get('updated')

urls = [(BASE + '/', datetime.date.today().isoformat()), (BASE + '/2027/', datetime.date.today().isoformat())] + [page(t) for t in teczki]

def index():
    h = src.replace('<head>', '<head>\n<base href="/">', 1)
    h = re.sub(r'<title>.*?</title>', '<title>Akta Bez Maski · Piotr Krysiak</title>', h, count=1, flags=re.S)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{BASE}/teczki/">', h, count=1)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{BASE}/teczki/">', h, count=1)
    opisy_path = os.path.join(ROOT, 'data', 'opisy-akt.json')
    opisy = json.load(open(opisy_path, encoding='utf-8')) if os.path.exists(opisy_path) else None
    titles = {t['id']: t['title'] for t in teczki}
    body = '<main id="main" style="max-width:780px;margin:0 auto;padding:24px 18px"><p><a href="/">Bez Maski</a></p><h1>Akta Bez Maski</h1>'
    if opisy:
        g = opisy.get('glowna') or {}
        gid = g.get('id')
        body += f'<h2>{E(titles.get(gid, gid))}</h2><p>{E(g.get("opis"))}</p><p><strong>{E(g.get("pytanie"))}</strong></p><p>{E(g.get("stanowisko"))}</p><p>{E(g.get("stan"))}</p><p><a href="/teczki/{E(gid)}/">Otwórz akta</a></p>'
        body += '<h2>Ostatnio ujawnione akta</h2>'
        for item in opisy.get('ostatnie') or []:
            body += f'<h3><a href="/teczki/{E(item["id"])}/">{E(titles.get(item["id"], item["id"]))}</a></h3><p>{E(item.get("opis"))}</p>'
        body += '<h2>Pozostałe akta</h2><ul>'
        for item in opisy.get('pozostale') or []:
            body += f'<li><a href="/teczki/{E(item["id"])}/">{E(titles.get(item["id"], item["id"]))}</a> — {E(item.get("opis"))}</li>'
        body += '</ul>'
    else:
        groups = {}
        for t in teczki: groups.setdefault(t.get('group') or 'Inne sprawy', []).append(t)
        for g, ts in groups.items():
            body += f'<h2>{E(g)}</h2><ul>' + ''.join(f'<li><a href="/teczki/{E(t["id"])}/">{E(t["title"])}</a></li>' for t in ts) + '</ul>'
    body += '</main>'
    h = h.replace('<div id="app"></div>', '<div id="app">' + body + '</div>', 1)
    h = h.replace('<script src="logo.js"></script>', '<script>window.BM_ROUTE="teczki";</script>\n<script src="logo.js"></script>', 1)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(h)
    return BASE + '/teczki/', None
urls.insert(1, index())

# strony zbiorcze wątków (data/huby.json): /teczki/<id>/ z treścią widoczną bez JavaScript
hp = os.path.join(ROOT, 'data', 'huby.json')
huby = json.load(open(hp, encoding='utf-8')).get('huby', []) if os.path.exists(hp) else []
TM = {t['id']: t for t in teczki}
def hub(u):
    url = f"{BASE}/teczki/{u['id']}/"
    title = f"{u.get('seoTitle') or u['title']} · Bez Maski"
    desc = short(u.get('lead'))
    h = src.replace('<head>', '<head>\n<base href="/">', 1)
    h = re.sub(r'<title>.*?</title>', f'<title>{E(title)}</title>', h, count=1, flags=re.S)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{E(desc)}">', h, count=1)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', h, count=1)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{E(u["title"])}">', h, count=1)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{E(desc)}">', h, count=1)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', h, count=1)
    os_ = [o for o in u.get('osoby', []) if o.get('teczka') in TM]
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": u['title'], "description": desc, "url": url, "inLanguage": "pl",
          "isPartOf": {"@type": "WebSite", "name": "Bez Maski", "url": BASE + "/"}, "author": {"@type": "Person", "name": "Piotr Krysiak"},
          "hasPart": [{"@type": "WebPage", "name": TM[o['teczka']]['title'], "url": f"{BASE}/teczki/{o['teczka']}/"} for o in os_]}
    h = h.replace('</head>', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n</head>', 1)
    body = ['<main id="main" style="max-width:780px;margin:0 auto;padding:24px 18px">',
            '<p><a href="/">Bez Maski</a> / <a href="/teczki/">Akta</a></p>', f'<h1>{E(u["title"])}</h1>', f'<p>{E(u.get("lead"))}</p>']
    def ak(a):
        z = a.get('zrodla') or []
        return f'<p>{E(a["t"])}</p>' + ('<p><small>Źródła: ' + ' · '.join(f'<a href="{E(x[1])}">{E(x[0])}</a>' for x in z) + '</small></p>' if z else '')
    def sek(s):
        r = f'<h2>{E(s["h2"])}</h2>' + ''.join(ak(a) for a in s.get('akapity', []))
        if s.get('lista'): r += '<ul>' + ''.join(f'<li>{E(l[0])} — <a href="{E(l[2])}">{E(l[1])}</a></li>' for l in s['lista']) + '</ul>'
        return r
    for o in os_:
        paras = ''.join(ak(a) for a in o['akapity']) if o.get('akapity') else f'<p>{E(o.get("text"))}</p>'
        body.append(f'<h2><a href="/teczki/{E(o["teczka"])}/">{E(o.get("h2") or TM[o["teczka"]]["title"])}</a></h2>{paras}' + ''.join(sek(s) for s in u.get('sekcje', []) if s.get('po') == o['teczka']))
    if u.get('materialy'):
        body.append('<h2>Odcinki i materiały</h2><ul>' + ''.join(f'<li>{E(m["date"])} — <a href="https://www.youtube.com/watch?v={E(m["id"])}">{E(m["title"])}</a> ({E(m.get("outlet"))})</li>' for m in u['materialy']) + '</ul>')
    body.append('</main>')
    h = h.replace('<div id="app"></div>', '<div id="app">' + ''.join(body) + '</div>', 1)
    h = h.replace('<script src="logo.js"></script>', f'<script>window.BM_ROUTE="watek/{u["id"]}";</script>\n<script src="logo.js"></script>', 1)
    d = os.path.join(out, u['id']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(h)
    return url, datetime.date.today().isoformat()
for u in huby:
    if u['id'] in TM: continue
    urls.insert(1, hub(u))
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u, d in urls: sm.append(f'  <url><loc>{u}</loc>' + (f'<lastmod>{d}</lastmod>' if d else '') + '</url>')
sm.append('</urlset>')
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')
print(f'Strony teczek: {len(teczki)}')
