#!/usr/bin/env python3
"""Build the deck: one HTML file with every picture and font inside it.

Run:  python3 "Pronunciation - P and B/_build/build.py"
Reads  _build/index.src.html, _build/img/, _build/assets/   Writes ../index.html and the hub copy (slides.html).
"""
import base64, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf'}


def uri(rel):
    with open(os.path.join(HERE, rel), 'rb') as f:
        return 'data:%s;base64,%s' % (MIME[os.path.splitext(rel)[1]], base64.b64encode(f.read()).decode())


html = open(os.path.join(HERE, 'index.src.html'), encoding='utf-8').read()
# pictures that the page script picks by name (slide 6 pairs, slide 10 cards) go in as one map
imgs = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'img')) if n.startswith(('mp-', 'o-')) and n.endswith('.png'))
html = html.replace('/*IMGMAP*/', 'var IMG={%s};' % ','.join('"%s":"%s"' % (n, uri('img/' + n + '.png')) for n in imgs))
html = re.sub(r'(src="|url\()((?:assets|img)/[^")]+)', lambda m: m.group(1) + uri(m.group(2)), html)
DECK = os.path.dirname(HERE)
HUB = os.path.join(os.path.dirname(DECK), 'lesson-toolkit', 'communication', 'elementary',
                   'pronunciation', 'p-and-b')
os.makedirs(HUB, exist_ok=True)
for out in (os.path.join(DECK, 'index.html'), os.path.join(HUB, 'slides.html')):
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
print('Built: %.1f MB' % (len(html) / 1e6))
