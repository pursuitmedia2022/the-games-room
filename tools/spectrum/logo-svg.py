"""Spectrum logo (Kevin 2026-12-12 picked the Montserrat 900 gradient wordmark: gold > pink > indigo > teal) with a row of
board swatches under it that ripple. Text is paths. npm pack @fontsource/montserrat@5 into $FONT_DIR/ms.
python3 tools/spectrum/logo-svg.py site/brand/games/spectrum.svg"""
import os, sys, colorsys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD = os.environ.get("FONT_DIR", "/tmp/fonts/x")
f = TTFont(f"{FD}/ms/package/files/montserrat-latin-900-normal.woff")
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
adv = lambda ch, size: f["hmtx"][cmap[ord(ch)]][0] * size / upm
def glyph(ch, size, x, y):
    pen = SVGPathPen(gs, ntos=fmt); s = size / upm
    gs[cmap[ord(ch)]].draw(TransformPen(pen, (s, 0, 0, -s, x, y))); return pen.getCommands()
def text(txt, size, cx, y, track=0.0):
    w = sum(adv(c, size) for c in txt) + track * size * (len(txt) - 1); x = cx - w / 2; out = []
    for c in txt:
        out.append(glyph(c, size, x, y)); x += adv(c, size) + track * size
    return " ".join(out), w, cx - w / 2
d, w, x0 = text("SPECTRUM", 92, 320, 200, 0.04)
sw = []
for i in range(12):
    h = i / 12
    r, g, b = colorsys.hls_to_rgb(h, 0.58, 0.78)
    c = "#%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))
    x = 320 + (i - 5.5) * 40 - 15
    sw.append(f'<rect class="sp-s" style="animation-delay:{i*0.12:.2f}s" x="{x:.0f}" y="244" width="30" height="30" rx="6" fill="{c}"/>')
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Spectrum">
<title>Spectrum</title>
<style>.sp-s{{transform-box:fill-box;transform-origin:center;animation:sp-pop 3.4s ease-in-out infinite}}
@keyframes sp-pop{{0%,60%,100%{{transform:none}}70%{{transform:translateY(-10px) scale(1.15)}}80%{{transform:none}}}}</style>
<defs><linearGradient id="sp-g" x1="{x0:.0f}" x2="{x0+w:.0f}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".4" stop-color="#ff5d73"/><stop offset=".75" stop-color="#5b46c4"/><stop offset="1" stop-color="#3fd0c9"/></linearGradient>
<filter id="sp-sh" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".7"/></filter></defs>
<g filter="url(#sp-sh)"><path d="{d}" fill="url(#sp-g)"/>{"".join(sw)}</g>
</svg>'''
open(sys.argv[1], "w").write(svg)
print(w)
