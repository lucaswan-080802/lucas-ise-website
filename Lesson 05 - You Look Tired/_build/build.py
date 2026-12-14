#!/usr/bin/env python3
"""Build the deck: one HTML file with the fonts inside it (works offline).
Run from anywhere:  python3 "Lesson 05 - You Look Tired/_build/build.py"
Reads _build/index.src.html and _build/assets/ ; writes ../index.html
"""
import base64, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
def uri(rel):
    with open(os.path.join(HERE, rel), 'rb') as f:
        return 'data:font/ttf;base64,' + base64.b64encode(f.read()).decode()
html = open(os.path.join(HERE, 'index.src.html'), encoding='utf-8').read()
html = re.sub(r'url\((assets/[^)]+)\)', lambda m: 'url(' + uri(m.group(1)) + ')', html)
out = os.path.join(os.path.dirname(HERE), 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('Built %s: %.2f MB' % (out, len(html) / 1e6))
