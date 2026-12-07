#!/usr/bin/env python3
"""Build the Newspaper & Television deck: one HTML file with every picture and font inside it.

Run from anywhere:  python3 "Newspaper and Television/_build/build.py"
Reads  _build/index.src.html, _build/img/, _build/assets/
Writes Newspaper and Television/index.html and the hub copy (slides.html).
"""
import base64, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
DECK = os.path.dirname(HERE)
HUB = os.path.join(os.path.dirname(DECK), 'lesson-toolkit', 'communication', 'pre-intermediate',
                   'vocabulary-workshop', 'newspaper-television')
MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf'}


def uri(rel):
    with open(os.path.join(HERE, rel), 'rb') as f:
        return 'data:%s;base64,%s' % (MIME[os.path.splitext(rel)[1]], base64.b64encode(f.read()).decode())


html = open(os.path.join(HERE, 'index.src.html'), encoding='utf-8').read()
pics = {f: uri('img/' + f) for f in sorted(os.listdir(os.path.join(HERE, 'img'))) if f[-4:] in ('.jpg', '.png')}
html = html.replace('var EMBED={};', 'var EMBED=%s;' % json.dumps(pics), 1)
html = re.sub(r'(src="|url\()(assets/[^")]+)', lambda m: m.group(1) + uri(m.group(2)), html)
os.makedirs(HUB, exist_ok=True)
for out in (os.path.join(DECK, 'index.html'), os.path.join(HUB, 'slides.html')):
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
print('Built: %.1f MB, %d pictures' % (len(html) / 1e6, len(pics)))
