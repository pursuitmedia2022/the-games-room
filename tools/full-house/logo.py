"""The Full House logo: FULL in big white letters over HOUSE on five bingo balls that hop in turn.
Fonts as in tools/logos/generate.py (Unbounded and Outfit from Fontsource): FONT_DIR=fonts/x python3 tools/full-house/logo.py"""
import os
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD = os.environ["FONT_DIR"]; F = {k: TTFont(f"{FD}/fontsource-{p}-5.3.0/package/files/{f}") for k, p, f in (("u", "unbounded", "unbounded-latin-900-normal.woff"), ("o", "outfit", "outfit-latin-800-normal.woff"))}
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
def glyph(k, ch, size, cx, y):  # centred on cx, baseline y
    f = F[k]; s = size / f["head"].unitsPerEm; n = f.getBestCmap()[ord(ch)]; pen = SVGPathPen(f.getGlyphSet(), ntos=fmt); w = f["hmtx"][n][0] * s
    f.getGlyphSet()[n].draw(TransformPen(pen, (s, 0, 0, -s, cx - w / 2, y))); return pen.getCommands(), w
def word(k, t, size, cx, y, gap):
    ws = [glyph(k, c, size, 0, 0)[1] for c in t]; x = cx - (sum(ws) + gap * (len(t) - 1)) / 2; o = []
    for c, w in zip(t, ws): o.append(glyph(k, c, size, x + w / 2, y)[0]); x += w + gap
    return " ".join(o)
COL = [("#ff5a5f", "#e0262f", "#8c0f18"), ("#5b9bff", "#1f6fe5", "#0b3585"), ("#46cf74", "#18a04a", "#085c26"), ("#ffbb4d", "#e98a15", "#9a5200"), ("#ff5a5f", "#e0262f", "#8c0f18")]
R, X, Y = 56, [92 + i * 114 for i in range(5)], 246
balls = ""
for i, c in enumerate("HOUSE"):
    x, col = X[i], min(i, 4); g, _ = glyph("o", c, 58, x, Y + 20.5)
    balls += f'''<g class="b" style="animation-delay:{i * .14:.2f}s"><circle cx="{x}" cy="{Y}" r="{R}" fill="url(#fh{col})"/><circle cx="{x}" cy="{Y}" r="36" fill="#fff"/><circle cx="{x}" cy="{Y}" r="36" fill="url(#fhw)"/><path d="{g}" fill="#1c1c22"/><circle cx="{x}" cy="{Y}" r="{R}" fill="url(#fhs)"/><ellipse cx="{x - 15}" cy="{Y - 38}" rx="19" ry="9" transform="rotate(-20 {x - 15} {Y - 38})" fill="#fff" opacity=".75"/></g>'''
grads = "".join(f'<radialGradient id="fh{i}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>' for i, (a, b, c) in enumerate(COL))
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Full House"><title>Full House</title>
<defs>{grads}<radialGradient id="fhw" cx=".4" cy=".3" r=".85"><stop offset=".5" stop-color="#c9b9a0" stop-opacity="0"/><stop offset="1" stop-color="#8a7a66" stop-opacity=".5"/></radialGradient><radialGradient id="fhs" cx=".42" cy=".36" r=".66"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
<linearGradient id="fht" x1="0" y1="66" x2="0" y2="166" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe3a6"/></linearGradient><filter id="fhd" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".6"/></filter></defs>
<style>.b{{animation:fh-hop 5s cubic-bezier(.4,0,.4,1) infinite;filter:drop-shadow(0 7px 6px rgba(0,0,0,.5))}}@keyframes fh-hop{{0%,9%,100%{{transform:none}}4%{{transform:translateY(-22px)}}}}</style>
<path d="{word("u", "FULL", 132, 320, 164, 10)}" fill="url(#fht)" filter="url(#fhd)"/>{balls}</svg>'''
out = Path(__file__).resolve().parents[2] / "site/brand/games/full-house.svg"; out.write_text(svg); print(len(svg))
