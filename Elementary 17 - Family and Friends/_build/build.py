#!/usr/bin/env python3
"""Build the hub copy of the Family & Friends deck: one file with every picture inside it.

Run from anywhere:  python3 "Elementary 17 - Family and Friends/_build/build.py"
Reads  Elementary 17 - Family and Friends/index.html (+ assets/, img/)
Writes lesson-toolkit/communication/elementary/vocabulary-workshop/lesson-17/slides.html
Stickers are shrunk with macOS `sips` (360px) so the file stays small; worksheet pictures are stored as JPEG (quality 82).
"""
import base64, json, os, re, subprocess, tempfile

DECK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(DECK)
OUT = os.path.join(REPO, 'lesson-toolkit', 'communication', 'elementary', 'vocabulary-workshop', 'lesson-17', 'slides.html')

def data_uri(rel, tmp):
    src = os.path.join(DECK, rel)
    if rel.startswith('assets/khang'):
        small = os.path.join(tmp, rel.replace('/', '_'))
        subprocess.run(['sips', '-Z', '360', src, '--out', small], check=True, capture_output=True)
        src = small
        return 'data:image/png;base64,' + base64.b64encode(open(src, 'rb').read()).decode()
    jpg = os.path.join(tmp, rel.replace('/', '_') + '.jpg')
    subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '82', src, '--out', jpg], check=True, capture_output=True)
    if rel.startswith('img/'):
        return 'data:image/jpeg;base64,' + base64.b64encode(open(jpg, 'rb').read()).decode()
    return 'data:image/png;base64,' + base64.b64encode(open(src, 'rb').read()).decode()

html = open(os.path.join(DECK, 'index.html'), encoding='utf-8').read()
with tempfile.TemporaryDirectory() as tmp:
    cache = {}
    def uri(rel):
        if rel not in cache: cache[rel] = data_uri(rel, tmp)
        return cache[rel]
    # Pictures built by the script read from this table (each stored once)
    pics = {'img/' + f: uri('img/' + f) for f in sorted(os.listdir(os.path.join(DECK, 'img'))) if f.endswith('.png')}
    # Static <img src="…"> in the HTML: point duplicates of table pictures at the table to keep the file small
    def repl(m):
        rel = m.group(1)
        if rel in pics:
            return 'src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-embed="%s"' % rel
        return 'src="%s"' % uri(rel)
    html = re.sub(r'src="((?:assets|img)/[^"]+)"', repl, html)
html = html.replace('<script>', '<script>\nvar EMBED = %s;\ndocument.querySelectorAll("img[data-embed]").forEach(function(i){i.src=EMBED[i.dataset.embed]});\n' % json.dumps(pics), 1)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(html)
print('Wrote %s (%.1f MB, %d pictures)' % (os.path.relpath(OUT, REPO), os.path.getsize(OUT) / 1e6, len(pics)))
