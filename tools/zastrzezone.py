#!/usr/bin/env python3
"""Szyfruje zbiór informacji zastrzeżonych do data/zastrzezone.json.

Treść jawna (plik JSON) NIE trafia do repozytorium. Trzymaj ją prywatnie
(np. w repozytorium bezmaski-redakcja). Format pliku źródłowego:
{ "<id-teczki>": [ {"typ": "dokument", "title": "...", "when": "...", "text": "...", "url": "..."} ] }

Użycie:  python3 tools/zastrzezone.py zrodlo.json KOD1 [KOD2 ...]
Każdy kod VIP (ten sam co do Strefy VIP) otwiera zbiór. Zmiana kodu = ponowne uruchomienie.
"""
import sys, json, os, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = lambda b: base64.b64encode(b).decode()
ITER = 210000

def norm(code): return ('bezmaski:' + re.sub(r'[^A-Z0-9]', '', code.upper())).encode()

def main(src, codes):
    data = json.load(open(src, encoding='utf-8'))
    key = AESGCM.generate_key(256); salt = os.urandom(16)
    keys = []
    for c in codes:
        kek = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(norm(c))
        iv = os.urandom(12); keys.append({'iv': B(iv), 'wk': B(AESGCM(kek).encrypt(iv, key, None))})
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, json.dumps(data, ensure_ascii=False).encode(), None)
    meta = {}
    for tid, items in data.items():
        if items: meta[tid] = {'n': len(items), 'typy': [i.get('typ', 'materiał') for i in items]}
    out = {'v': 1, 'meta': meta, 'salt': B(salt), 'iter': ITER, 'keys': keys, 'iv': B(iv), 'ct': B(ct)}
    json.dump(out, open(os.path.join(ROOT, 'data', 'zastrzezone.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'Zaszyfrowano {sum(len(v) for v in data.values())} materiałów w {len(meta)} teczkach, kodów: {len(codes)}')

if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2:])
