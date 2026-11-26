#!/usr/bin/env python3
"""Build ../index.html from index.src.html by embedding fonts and images as base64.

Run:  python3 build.py   (from this _build folder or anywhere)
Placeholders in the source:
  /*@FONTS@*/        -> @font-face rules for Be Vietnam Pro 500/600/700/800
  @IMG:<file>@       -> data: URI for a PNG in ./assets
"""
import base64, pathlib, re

HERE = pathlib.Path(__file__).resolve().parent
ASSETS = HERE / "assets"
src = (HERE / "index.src.html").read_text(encoding="utf-8")

def b64(p):
    return base64.b64encode(p.read_bytes()).decode("ascii")

WEIGHTS = {500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}
faces = "".join(
    '@font-face{font-family:"Be Vietnam Pro";font-weight:%d;font-display:swap;'
    "src:url(data:font/ttf;base64,%s) format(\"truetype\")}\n" % (w, b64(ASSETS / f"BeVietnamPro-{n}.ttf"))
    for w, n in WEIGHTS.items()
)
out = src.replace("/*@FONTS@*/", faces)
out = re.sub(r"@IMG:([\w.-]+)@", lambda m: "data:image/png;base64," + b64(ASSETS / m.group(1)), out)

(HERE.parent / "index.html").write_text(out, encoding="utf-8")
print("wrote", HERE.parent / "index.html", f"{len(out)//1024} KB")
