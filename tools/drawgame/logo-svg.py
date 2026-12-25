"""Doodle Duel logo (Kevin 2026-12-06: the name from idea 4 in the Scrawl look of idea 3): Permanent Marker white
handwriting with a row of paint swatches under it. Text is paths; the swatches pop in turn (CSS inside the SVG).
pip install fonttools brotli; npm pack @fontsource/permanent-marker@5 into $FONT_DIR/fontsource-permanent-marker-5.3.0
python3 tools/drawgame/logo-svg.py site/brand/games/doodle-duel.svg"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD = os.environ.get("FONT_DIR", "/tmp/fonts/x")
f = TTFont(f"{FD}/fontsource-permanent-marker-5.3.0/package/files/permanent-marker-latin-400-normal.woff")
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
adv = lambda ch, size: f["hmtx"][cmap[ord(ch)]][0] * size / upm
def glyph(ch, size, x, y):
    pen = SVGPathPen(gs, ntos=fmt); s = size / upm
    gs[cmap[ord(ch)]].draw(TransformPen(pen, (s, 0, 0, -s, x, y))); return pen.getCommands()
def text(txt, size, cx, y, track=0.0):
    w = sum(adv(c, size) for c in txt) + track * size * (len(txt) - 1); x = cx - w / 2; out = []
    for c in txt:
        if c != " ": out.append(glyph(c, size, x, y))
        x += adv(c, size) + track * size
    return " ".join(out), w
l1, w1 = text("Doodle", 118, 320, 150)
l2, w2 = text("Duel", 118, 330, 262)
cols = ["#e23b3b", "#f0b429", "#2fa84f", "#2f7de1", "#9b4de0", "#111", "#fff"]
dots = []
for i, c in enumerate(cols):
    x = 320 + (i - 3) * 38
    st = ' stroke="#fff" stroke-width="2.5"' if c == "#111" else ""
    dots.append(f'<circle class="dd-s" style="animation-delay:{i*0.16:.2f}s" cx="{x}" cy="312" r="12" fill="{c}"{st}/>')
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Doodle Duel">
<title>Doodle Duel</title>
<style>.dd-s{{transform-box:fill-box;transform-origin:center;animation:dd-pop 3.2s ease-in-out infinite}}
@keyframes dd-pop{{0%,70%,100%{{transform:none}}78%{{transform:translateY(-9px) scale(1.18)}}86%{{transform:none}}}}</style>
<defs><filter id="dd-sh" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".7"/></filter></defs>
<g transform="rotate(-4 320 200)" filter="url(#dd-sh)" fill="#fff"><path d="{l1}"/><path d="{l2}"/></g>
<g>{"".join(dots)}</g>
</svg>'''
open(sys.argv[1], "w").write(svg)
print(w1, w2)
