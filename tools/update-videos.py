#!/usr/bin/env python3
"""Pobiera najnowsze filmy z RSS kanału YouTube i zapisuje videos.js. Bez zależności zewnętrznych."""
import json, urllib.request, xml.etree.ElementTree as ET, pathlib
URL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCxvlqDrUSBomr0I5kHe20ug'
ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}
root = ET.fromstring(urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'bezmaski'}), timeout=30).read())
vids = [{'id': e.find('yt:videoId', ns).text, 'title': e.find('a:title', ns).text, 'at': e.find('a:published', ns).text} for e in root.findall('a:entry', ns)]
if not vids: raise SystemExit('Brak filmów w RSS — nie nadpisuję pliku.')
out = pathlib.Path(__file__).resolve().parent.parent / 'videos.js'
out.write_text('// Najnowsze filmy z kanału YouTube (aktualizowane automatycznie skryptem tools/update-videos.py).\nwindow.VIDEOS = ' + json.dumps(vids, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print(len(vids), 'filmów')
