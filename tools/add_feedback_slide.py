#!/usr/bin/env python3
"""Add the class feedback slide to the end of a slide deck (or update it).

    python3 tools/add_feedback_slide.py "Unit 8 - What Did You Do Last Night/index.html" ...
    python3 tools/add_feedback_slide.py --all      # every deck in the repo: sources and hub copies

Safe to run again: the slide sits between ise-feedback-slide markers and is replaced, not added twice.
Two kinds of deck are handled:
  * slides written as HTML (<section class="slide">): the slide goes after the last one;
  * slides built in JavaScript (SL.push(...), then box.innerHTML=SL.join('')): it is pushed just before the join.
Decks with a _build step: run this on _build/index.src.html too (--all does), so a rebuild keeps the slide.
To change the form, edit FORM and FORM_LABEL, replace QR_PATH and QR_N with a QR code for the new link, then run --all.
"""
import glob, json, os, re, sys

FORM = 'https://forms.gle/emBwrXCsozvFK2Zi7'
FORM_LABEL = 'forms.gle/emBwrXCsozvFK2Zi7'
QR_N = 33         # modules per side
QR_PATH = 'M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM9 0h1v1h-1zM10 0h1v1h-1zM13 0h1v1h-1zM14 0h1v1h-1zM15 0h1v1h-1zM17 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM23 0h1v1h-1zM24 0h1v1h-1zM26 0h1v1h-1zM27 0h1v1h-1zM28 0h1v1h-1zM29 0h1v1h-1zM30 0h1v1h-1zM31 0h1v1h-1zM32 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM13 1h1v1h-1zM16 1h1v1h-1zM17 1h1v1h-1zM22 1h1v1h-1zM24 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM21 2h1v1h-1zM23 2h1v1h-1zM24 2h1v1h-1zM26 2h1v1h-1zM28 2h1v1h-1zM29 2h1v1h-1zM30 2h1v1h-1zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM9 3h1v1h-1zM10 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM22 3h1v1h-1zM23 3h1v1h-1zM26 3h1v1h-1zM28 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM18 4h1v1h-1zM22 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM16 5h1v1h-1zM17 5h1v1h-1zM18 5h1v1h-1zM22 5h1v1h-1zM24 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM27 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM8 7h1v1h-1zM13 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM19 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM22 7h1v1h-1zM24 7h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1zM10 8h1v1h-1zM11 8h1v1h-1zM12 8h1v1h-1zM13 8h1v1h-1zM19 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM24 8h1v1h-1zM25 8h1v1h-1zM26 8h1v1h-1zM27 8h1v1h-1zM30 8h1v1h-1zM31 8h1v1h-1zM32 8h1v1h-1zM1 9h1v1h-1zM2 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM11 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM22 9h1v1h-1zM23 9h1v1h-1zM24 9h1v1h-1zM25 9h1v1h-1zM26 9h1v1h-1zM30 9h1v1h-1zM31 9h1v1h-1zM32 9h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM14 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM25 10h1v1h-1zM26 10h1v1h-1zM27 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM1 11h1v1h-1zM2 11h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM19 11h1v1h-1zM20 11h1v1h-1zM21 11h1v1h-1zM26 11h1v1h-1zM29 11h1v1h-1zM30 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM0 12h1v1h-1zM2 12h1v1h-1zM3 12h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM15 12h1v1h-1zM16 12h1v1h-1zM19 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM25 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM31 12h1v1h-1zM2 13h1v1h-1zM3 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM12 13h1v1h-1zM14 13h1v1h-1zM16 13h1v1h-1zM18 13h1v1h-1zM19 13h1v1h-1zM20 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM29 13h1v1h-1zM30 13h1v1h-1zM32 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM10 14h1v1h-1zM11 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM22 14h1v1h-1zM28 14h1v1h-1zM29 14h1v1h-1zM30 14h1v1h-1zM31 14h1v1h-1zM1 15h1v1h-1zM2 15h1v1h-1zM3 15h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM13 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM19 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM24 15h1v1h-1zM25 15h1v1h-1zM26 15h1v1h-1zM29 15h1v1h-1zM30 15h1v1h-1zM32 15h1v1h-1zM0 16h1v1h-1zM1 16h1v1h-1zM6 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM12 16h1v1h-1zM13 16h1v1h-1zM15 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM25 16h1v1h-1zM27 16h1v1h-1zM28 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM1 17h1v1h-1zM3 17h1v1h-1zM4 17h1v1h-1zM7 17h1v1h-1zM11 17h1v1h-1zM17 17h1v1h-1zM18 17h1v1h-1zM19 17h1v1h-1zM21 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM26 17h1v1h-1zM31 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM11 18h1v1h-1zM14 18h1v1h-1zM16 18h1v1h-1zM17 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM28 18h1v1h-1zM30 18h1v1h-1zM31 18h1v1h-1zM1 19h1v1h-1zM3 19h1v1h-1zM5 19h1v1h-1zM7 19h1v1h-1zM12 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM21 19h1v1h-1zM23 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1zM26 19h1v1h-1zM28 19h1v1h-1zM29 19h1v1h-1zM30 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM2 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM9 20h1v1h-1zM13 20h1v1h-1zM14 20h1v1h-1zM17 20h1v1h-1zM19 20h1v1h-1zM22 20h1v1h-1zM25 20h1v1h-1zM27 20h1v1h-1zM28 20h1v1h-1zM29 20h1v1h-1zM31 20h1v1h-1zM0 21h1v1h-1zM1 21h1v1h-1zM4 21h1v1h-1zM8 21h1v1h-1zM10 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM14 21h1v1h-1zM15 21h1v1h-1zM16 21h1v1h-1zM20 21h1v1h-1zM21 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM29 21h1v1h-1zM30 21h1v1h-1zM31 21h1v1h-1zM32 21h1v1h-1zM0 22h1v1h-1zM3 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM12 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM17 22h1v1h-1zM18 22h1v1h-1zM19 22h1v1h-1zM28 22h1v1h-1zM29 22h1v1h-1zM31 22h1v1h-1zM0 23h1v1h-1zM2 23h1v1h-1zM5 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM21 23h1v1h-1zM23 23h1v1h-1zM29 23h1v1h-1zM30 23h1v1h-1zM31 23h1v1h-1zM0 24h1v1h-1zM2 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM16 24h1v1h-1zM18 24h1v1h-1zM21 24h1v1h-1zM22 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM29 24h1v1h-1zM8 25h1v1h-1zM9 25h1v1h-1zM12 25h1v1h-1zM13 25h1v1h-1zM18 25h1v1h-1zM20 25h1v1h-1zM21 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM32 25h1v1h-1zM0 26h1v1h-1zM1 26h1v1h-1zM2 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM13 26h1v1h-1zM19 26h1v1h-1zM20 26h1v1h-1zM21 26h1v1h-1zM23 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM31 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h1v1h-1zM15 27h1v1h-1zM17 27h1v1h-1zM18 27h1v1h-1zM21 27h1v1h-1zM22 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM30 27h1v1h-1zM31 27h1v1h-1zM32 27h1v1h-1zM0 28h1v1h-1zM2 28h1v1h-1zM3 28h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM8 28h1v1h-1zM9 28h1v1h-1zM10 28h1v1h-1zM17 28h1v1h-1zM21 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM31 28h1v1h-1zM32 28h1v1h-1zM0 29h1v1h-1zM2 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM8 29h1v1h-1zM15 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM21 29h1v1h-1zM23 29h1v1h-1zM25 29h1v1h-1zM28 29h1v1h-1zM29 29h1v1h-1zM30 29h1v1h-1zM32 29h1v1h-1zM0 30h1v1h-1zM2 30h1v1h-1zM3 30h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM15 30h1v1h-1zM16 30h1v1h-1zM17 30h1v1h-1zM20 30h1v1h-1zM22 30h1v1h-1zM23 30h1v1h-1zM25 30h1v1h-1zM26 30h1v1h-1zM29 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM12 31h1v1h-1zM13 31h1v1h-1zM14 31h1v1h-1zM16 31h1v1h-1zM18 31h1v1h-1zM20 31h1v1h-1zM21 31h1v1h-1zM27 31h1v1h-1zM29 31h1v1h-1zM30 31h1v1h-1zM0 32h1v1h-1zM1 32h1v1h-1zM2 32h1v1h-1zM3 32h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM11 32h1v1h-1zM13 32h1v1h-1zM14 32h1v1h-1zM15 32h1v1h-1zM18 32h1v1h-1zM19 32h1v1h-1zM22 32h1v1h-1zM23 32h1v1h-1zM24 32h1v1h-1zM25 32h1v1h-1zM26 32h1v1h-1zM29 32h1v1h-1zM30 32h1v1h-1zM31 32h1v1h-1z'  # one unit = one module; same code as lesson-toolkit/shared/assets/feedback-qr.svg

BEGIN, END = '<!-- ise-feedback-slide -->', '<!-- /ise-feedback-slide -->'
JS_BEGIN, JS_END = '/*ise-feedback-slide*/', '/*/ise-feedback-slide*/'

CSS = """
.ise-fb{position:absolute;inset:0;container-type:size;background:#FFFBEA;color:#1E201F;font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;z-index:0;overflow:hidden;line-height:1.3}
.ise-fb::before{content:"";position:absolute;right:-14cqw;top:-25cqh;width:60cqw;height:150cqh;background:#F6CC16;border-radius:50%;z-index:-1}
.ise-fb *{margin:0;box-sizing:border-box}
.ise-fb-in{height:100%;display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:5cqw;padding:7cqh 7cqw}
.ise-fb .ise-fb-tag{display:inline-block;background:#1E201F;color:#F6CC16;font:700 2.2cqh/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;padding:1.2cqh 1.6cqh;text-transform:uppercase}
.ise-fb h2{font-size:min(9cqh,5.4cqw);line-height:1.02;font-weight:800;letter-spacing:-.03em;margin:3cqh 0 4cqh;color:#1E201F;text-transform:none}
.ise-fb ol{list-style:none;padding:0;display:grid;gap:2.2cqh}
.ise-fb li{display:flex;align-items:center;gap:2.2cqh;font-size:min(3.9cqh,2.5cqw);font-weight:700;line-height:1.2;color:#1E201F}
.ise-fb li::before{content:none}
.ise-fb li b{flex:none;width:6.4cqh;height:6.4cqh;border-radius:50%;background:#F6CC16;border:.35cqh solid #1E201F;display:grid;place-items:center;font-size:3cqh}
.ise-fb .ise-fb-note{margin-top:4cqh;font-size:min(2.5cqh,1.7cqw);line-height:1.45;color:#454847;max-width:34em;border-left:.6cqh solid #F6CC16;padding-left:2cqh}
.ise-fb .ise-fb-qr{justify-self:center;display:grid;justify-items:center;gap:2.6cqh;text-decoration:none;color:#1E201F}
.ise-fb .ise-fb-qr svg{width:min(56cqh,38cqw);height:auto;display:block;background:#fff;border:.4cqh solid #1E201F;box-shadow:2cqh 2cqh 0 #1E201F}
.ise-fb .ise-fb-qr span{font-size:min(2.5cqh,1.8cqw);font-weight:700;background:#fff;border:.3cqh solid #1E201F;padding:1cqh 2cqh;border-radius:99px;white-space:nowrap}
@container (max-aspect-ratio: 1/1){
 .ise-fb::before{right:-40cqw;top:auto;bottom:-30cqh;width:180cqw;height:75cqh}
 .ise-fb-in{grid-template-columns:1fr;align-content:center;gap:4cqh;padding:5cqh 7cqw}
 .ise-fb h2{font-size:10cqw;margin:2cqh 0 2.5cqh}
 .ise-fb li{font-size:5cqw}.ise-fb li b{width:8cqw;height:8cqw;font-size:4cqw}
 .ise-fb .ise-fb-note{display:none}
 .ise-fb .ise-fb-qr svg{width:min(62cqw,36cqh)}
 .ise-fb .ise-fb-qr span{font-size:3.6cqw}
}
@media print{.ise-fb::before{display:none}}
.ise-fb-slide .ise-fb-hide{display:none!important}
"""

NOTE = 'FINAL STEP: show the QR code. Students scan it, give honest feedback and press SEND. It is optional, but it helps the class.'

def slide_html(prev=''):
    """prev: the opening tag of the deck's last slide. Decks read different things from every slide
    (a stage number, minutes, a title...), so the feedback slide copies or fills in the same ones."""
    attrs = ''
    for name in ('data-stage', 'data-sec'):
        m = re.search(r'\s' + name + r'="([^"]*)"', prev)
        if m:
            attrs += ' %s="%s"' % (name, m.group(1))
    for name, value in (('data-min', '2'), ('data-time', 'Feedback · 2 min'), ('data-title', 'Feedback'),
                        ('data-do', 'Scan the QR code and give feedback.')):
        if re.search(r'\s' + name + '=', prev):
            attrs += ' %s="%s"' % (name, value)
    return (BEGIN +
        '<section class="slide ise-fb-slide" data-label="Feedback" aria-label="Feedback" data-notes="' + NOTE + '"' + attrs + '>'
        '<style>' + CSS + '</style>'
        # teacher notes in the other forms decks read them from (hidden on the slide)
        '<div class="n nt tnotes ise-fb-hide">' + NOTE + '</div><template class="notes"><p>' + NOTE + '</p></template>'
        '<div class="ise-fb"><div class="ise-fb-in">'
        '<div>'
        '<p class="ise-fb-tag">Final step</p>'
        '<h2>One more step to go!</h2>'
        '<ol><li><b>1</b>Scan the QR code</li><li><b>2</b>Give feedback. Be honest!</li><li><b>3</b>Press SEND</li></ol>'
        '<p class="ise-fb-note">Việc đánh giá là không bắt buộc. Tuy nhiên, nếu bạn có thể đánh giá cho thầy, '
        'điều đó sẽ giúp lớp học cải thiện tốt hơn, phù hợp hơn với tâm tư nguyện vọng của mọi người!</p>'
        '</div>'
        '<a class="ise-fb-qr" href="' + FORM + '" target="_blank" rel="noopener">'
        '<svg viewBox="-2 -2 %d %d" shape-rendering="crispEdges" role="img" aria-label="QR code for the feedback form">'
        '<path fill="#1E201F" d="%s"/></svg>' % (QR_N + 4, QR_N + 4, QR_PATH) +
        '<span>' + FORM_LABEL + ' ↗</span></a>'
        '</div></div></section>' + END)

def strip(s):
    s = re.sub(r'\n?' + re.escape(BEGIN) + '.*?' + re.escape(END), '', s, flags=re.S)
    return re.sub(re.escape(JS_BEGIN) + '.*?' + re.escape(JS_END), '', s, flags=re.S)

def blank_code(s):
    """Same text with <script>, <style> and comment contents blanked out (same length), so slide
    templates inside JavaScript strings are not mistaken for real slides."""
    return re.sub(r'(<script\b[^>]*>|<style\b[^>]*>|<!--)(.*?)(</script>|</style>|-->)',
                  lambda m: m.group(1) + ' ' * len(m.group(2)) + m.group(3), s, flags=re.S | re.I)

def slide_ends(s):
    """End offsets of the top-level elements whose class list has the word 'slide'."""
    s = blank_code(s)
    starter = re.compile(r'<(section|div|article)\b[^>]*\bclass="(?:[^"]*\s)?slide(?:\s[^"]*)?"[^>]*>', re.I)
    ends, pos = [], 0
    while True:
        m = starter.search(s, pos)
        if not m:
            return ends
        tag, depth, i = m.group(1).lower(), 1, m.end()
        tok = re.compile(r'<(/?)' + tag + r'\b[^>]*>', re.I)
        while depth:
            t = tok.search(s, i)
            if not t:
                raise ValueError('unclosed <%s class="slide"> at %d' % (tag, m.start()))
            depth += -1 if t.group(1) else 1
            i = t.end()
        ends.append(i)
        pos = i

def add(s):
    s = strip(s)
    join = re.search(r'[\w$.\[\]\'"#()]+\.innerHTML\s*=\s*SL\.join\(', s)
    if join and re.search(r'\bvar SL\s*=\s*\[\]', s):
        k = max(s.rfind(c, 0, join.start()) for c in ';{}\n') + 1    # start of that statement
        push = JS_BEGIN + 'SL.push(' + json.dumps(slide_html(), ensure_ascii=False).replace('</', '<\\/') + ');' + JS_END
        return s[:k] + push + s[k:], 'js'
    ends = slide_ends(s)
    if not ends:
        return None, 'no slides found'
    b = blank_code(s)[:ends[-1]]
    start = max(m.start() for m in re.finditer(r'<(?:section|div|article)\b[^>]*\bclass="(?:[^"]*\s)?slide(?:\s[^"]*)?"', b))
    prev = s[start:s.find('>', start) + 1]
    s = s[:ends[-1]] + '\n' + slide_html(prev) + s[ends[-1]:]
    # decks that look up notes with NOTES[+slide.dataset.n]: add an entry and point the slide at it
    if re.search(r'NOTES\[\+[\w.\[\]]*dataset\.n\]', s):
        m = re.search(r'\b(?:const|var|let)\s+NOTES\s*=\s*\[', s)
        end = js_array_end(s, m.end() - 1) if m else -1
        if end < 0:
            return None, 'NOTES list not found'
        semi = s.find(';', end)
        entry = {'t': 'Feedback', 'do': [NOTE], 'ans': '', 'ccq': [], 'tr': ''}
        push = (JS_BEGIN + "(function(){var s=document.querySelector('.ise-fb-slide');if(s)s.dataset.n=NOTES.push("
                + json.dumps(entry, ensure_ascii=False) + ')-1})();' + JS_END)
        s = s[:semi + 1] + push + s[semi + 1:]
    return s, 'html'

def js_array_end(s, i):
    """Offset just after the ] that closes the [ at s[i], skipping JavaScript strings."""
    depth, q = 0, None
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\':
                i += 1
            elif c == q:
                q = None
        elif c in '"\'`':
            q = c
        elif c in '[{(':
            depth += 1
        elif c in ']})':
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    return -1

def decks(root):
    out = sorted(glob.glob(os.path.join(root, 'lesson-toolkit', '**', 'slides.html'), recursive=True))
    for d in sorted(glob.glob(os.path.join(root, '*', ''))):
        if os.path.basename(d.rstrip('/')) in ('lesson-toolkit', 'tools'):
            continue
        out += [f for f in (d + 'index.html', d + '_build/index.src.html') if os.path.exists(f)]
    return out

if __name__ == '__main__':
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    files = decks(root) if sys.argv[1:] == ['--all'] else sys.argv[1:]
    bad = 0
    for f in files:
        s = open(f, encoding='utf-8').read()
        new, how = add(s)
        if new is None:
            bad += 1
            print('SKIPPED (' + how + ')', os.path.relpath(f, root))
            continue
        if new != s:
            open(f, 'w', encoding='utf-8').write(new)
        print(how.ljust(5), os.path.relpath(f, root))
    sys.exit(1 if bad else 0)
