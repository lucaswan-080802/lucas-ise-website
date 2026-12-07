#!/usr/bin/env python3
"""Build the hub copy of the Lesson 16 deck: one file with every picture inside it.

Run from anywhere:  python3 "Lesson 16 - Neighbours/_build/build.py"
Reads  Lesson 16 - Neighbours/index.html (+ assets/, img/)
Writes lesson-toolkit/ielts/build/speaking/lesson-16/slides.html
Pictures are shrunk with macOS `sips` (photos 1000px, stickers 360px) so the file stays small.
"""
import base64, os, re, subprocess, tempfile

DECK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(DECK)
OUT = os.path.join(REPO, 'lesson-toolkit', 'ielts', 'build', 'speaking', 'lesson-16', 'slides.html')

def data_uri(rel, tmp):
    src = os.path.join(DECK, rel)
    small = os.path.join(tmp, rel.replace('/', '_'))
    if rel.endswith('.jpg'):
        subprocess.run(['sips', '-Z', '1000', '-s', 'format', 'jpeg', '-s', 'formatOptions', '70', src, '--out', small], check=True, capture_output=True)
        mime = 'image/jpeg'
    else:
        subprocess.run(['sips', '-Z', '360', src, '--out', small], check=True, capture_output=True)
        mime = 'image/png'
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(small, 'rb').read()).decode())

html = open(os.path.join(DECK, 'index.html'), encoding='utf-8').read()
with tempfile.TemporaryDirectory() as tmp:
    html = re.sub(r'src="((?:assets|img)/[^"]+)"', lambda m: 'src="%s"' % data_uri(m.group(1), tmp), html)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(html)
print('Wrote %s (%.1f MB)' % (os.path.relpath(OUT, REPO), os.path.getsize(OUT) / 1e6))
