#!/bin/sh
# Assembles index.src.html from base.css + extra.css + slides.html + widgets.js and the Lesson 09 engine, then builds ../index.html
cd "$(dirname "$0")"
SRC="$HOME/Documents/GitHub/lucas-ise-website/Lesson 09 - Special Events/_build/index.src.html"
{ sed -n 1,10p "$SRC" | sed 's/Lesson 09 — Special Events/Lesson 03 — Getting a Haircut/'; echo "<style>"; cat base.css extra.css; echo "</style>"; echo "</head>"; echo "<body>"; echo '<div class="deck-viewport">'; echo '<div class="deck-stage" id="stage">'; echo; cat slides.html; sed -n 760,786p "$SRC"; sed -n 787,800p "$SRC"; echo "<script>"; echo "var KEY={};"; sed -n 873,895p "$SRC"; cat widgets.js; sed -n 1104,1197p "$SRC"; echo "</body>"; echo "</html>"; } > index.src.html
perl build.pl && cp ../index.html /private/tmp/claude-501/s/297784566556/scratchpad/site/index.html
