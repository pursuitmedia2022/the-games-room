"""LAST CARD! logo (Kevin 2026-12-12 picked the name): Bangers comic lettering, LAST in SPLASH blue over CARD! in ZAP
yellow, black outline and a hard navy 3D shadow, on a red/yellow starburst. Text is paths so it works as an <img>.
npm pack @fontsource/bangers@5 into $FONT_DIR/bg. python3 tools/last-card/logo-svg.py site/brand/games/last-card.svg"""
import os, sys, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD = os.environ.get("FONT_DIR", "/tmp/fonts")
f = TTFont(f"{FD}/bg/package/files/bangers-latin-400-normal.woff")
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
adv = lambda ch, size: f["hmtx"][cmap[ord(ch)]][0] * size / upm
def text(txt, size, cx, y, track=0.02):
    w = sum(adv(c, size) for c in txt) + track * size * (len(txt) - 1); x = cx - w / 2; out = []
    for c in txt:
        pen = SVGPathPen(gs, ntos=fmt); s = size / upm
        gs[cmap[ord(c)]].draw(TransformPen(pen, (s, 0, 0, -s, x, y))); out.append(pen.getCommands()); x += adv(c, size) + track * size
    return " ".join(out)
def burst(n, ro, ri, seed):
    s = seed; pts = []
    for i in range(n * 2):
        s = (s * 9301 + 49297) % 233280; r = s / 233280
        a = i / (n * 2) * math.pi * 2 - math.pi / 2; rr = (ri if i % 2 else ro) * (0.91 + r * 0.18)
        pts.append(f"{320 + math.cos(a) * rr * 1.45:.1f},{180 + math.sin(a) * rr:.1f}")
    return " ".join(pts)
l1 = text("LAST", 118, 312, 168); l2 = text("CARD!", 132, 330, 286)
def word(d, fill):
    sh = "".join(f'<path d="{d}" transform="translate({i} {i})" fill="#0c3a66"/>' for i in range(1, 10))
    return f'{sh}<path d="{d}" fill="{fill}" stroke="#111" stroke-width="9" stroke-linejoin="round" paint-order="stroke fill"/>'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="88 16 468 332" role="img" aria-label="Last Card!">
<title>Last Card!</title>
<style>.lc-b{{transform-box:fill-box;transform-origin:center;animation:lc-p 2.6s ease-in-out infinite}}@keyframes lc-p{{0%,70%,100%{{transform:none}}80%{{transform:scale(1.06) rotate(-2deg)}}}}</style>
<defs><pattern id="lc-d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2" fill="rgba(0,0,0,.16)"/></pattern>
<filter id="lc-s" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".6"/></filter></defs>
<g filter="url(#lc-s)"><g class="lc-b"><polygon points="{burst(16,150,104,7)}" fill="#111"/><polygon points="{burst(16,140,96,11)}" fill="#ff4a2e"/><polygon points="{burst(14,116,82,13)}" fill="#ffd21f"/><polygon points="{burst(14,116,82,13)}" fill="url(#lc-d)"/></g>
<g transform="rotate(-6 320 180) skewX(-6)">{word(l1, "#1fa8ff")}{word(l2, "#ffd21f")}</g></g>
</svg>'''
open(sys.argv[1], "w").write(svg)
