"""Animated Inside Job logo (Kevin 2026-12-06) in the same style as tools/logos/generate.py: text as paths, CSS
animation inside the SVG (the safe dial turns like someone cracking it, a gold shine sweeps across).
pip install fonttools brotli; fonts: npm pack @fontsource/big-shoulders-display@5.3.0 into $FONT_DIR/fontsource-big-shoulders-display-5.3.0
python3 tools/inside-job/logo-svg.py site/brand/games/inside-job.svg"""
import math, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD = os.environ.get("FONT_DIR", "/tmp/fonts/x")
f = TTFont(f"{FD}/fontsource-big-shoulders-display-5.3.0/package/files/big-shoulders-display-latin-900-normal.woff")
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
adv = lambda ch, size: f["hmtx"][cmap[ord(ch)]][0] * size / upm
def glyph(ch, size, x, y):
    pen = SVGPathPen(gs, ntos=fmt); s = size / upm
    gs[cmap[ord(ch)]].draw(TransformPen(pen, (s, 0, 0, -s, x, y))); return pen.getCommands()
def text(txt, size, cx, y, track=0.0):
    w = sum(adv(c, size) for c in txt) + track * size * (len(txt) - 1); x = cx - w / 2; out = []
    for c in txt: out.append(glyph(c, size, x, y)); x += adv(c, size) + track * size
    return " ".join(out), w
CX = 320
S1, S2, D = 130, 154, 176          # INSIDE size, J/B size, dial diameter (concept: 82 / 96 / 118)
y1 = 132                            # INSIDE baseline
cap2 = S2 * 0.70                    # approx cap height of J/B
yd = y1 + 14 + D / 2                # dial centre
y2 = yd + cap2 / 2                  # J/B baseline, centred on the dial
gap = 3.3
inside, wi = text("INSIDE", S1, CX, y1, 0.06)
jw, bw = adv("J", S2), adv("B", S2)
tot = jw + gap + D + gap + bw
xj = CX - tot / 2; xd = xj + jw + gap + D / 2; xb = xd + D / 2 + gap
J, B = glyph("J", S2, xj, y2), glyph("B", S2, xb, y2)
letters = f"{inside} {J} {B}"
r = D / 2 / 40 * 1.0                 # the concept dial is drawn in a 100 box with outer radius 40
def dial_parts():
    ticks = []
    for i in range(24):
        a = math.radians(i * 15); r1, r2 = 34, (37 if i % 2 else 39)
        ticks.append(f"M{fmt(r1*math.sin(a))} {fmt(-r1*math.cos(a))} L{fmt(r2*math.sin(a))} {fmt(-r2*math.cos(a))}")
    return " ".join(ticks)
sw = 5.6 * 40 / (D / 2)
top, bot = y1 - S1 * 0.72, yd + D / 2
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Inside Job">
<title>Inside Job</title>
<defs><linearGradient id="ij-gold" x1="0" y1="{fmt(top)}" x2="0" y2="{fmt(bot)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".22" stop-color="#e2c07f"/><stop offset=".27" stop-color="#a87a35"/><stop offset=".33" stop-color="#f2d58e"/><stop offset=".62" stop-color="#e2c07f"/><stop offset=".7" stop-color="#a87a35"/><stop offset="1" stop-color="#f2d58e"/></linearGradient>
<linearGradient id="ij-dg" x1="0" y1="-40" x2="0" y2="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".45" stop-color="#e2c07f"/><stop offset=".55" stop-color="#a87a35"/><stop offset="1" stop-color="#f2d58e"/></linearGradient>
<linearGradient id="ij-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="ij-sh" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".7"/></filter>
<clipPath id="ij-clip"><path d="{letters}"/><circle cx="{fmt(xd)}" cy="{fmt(yd)}" r="{fmt(D/2)}"/></clipPath></defs>
<style>
.dial {{ transform-box: view-box; transform-origin: {fmt(xd)}px {fmt(yd)}px; animation: crack 5s cubic-bezier(.5,0,.3,1) infinite; }}
@keyframes crack {{ 0%,8% {{ transform: rotate(0deg); }} 26% {{ transform: rotate(120deg); }} 32% {{ transform: rotate(120deg); }} 52% {{ transform: rotate(-75deg); }} 58% {{ transform: rotate(-75deg); }} 74% {{ transform: rotate(30deg); }} 80%,100% {{ transform: rotate(30deg); }} }}
.click {{ transform-box: view-box; transform-origin: {fmt(xd)}px {fmt(yd)}px; animation: click 5s ease-out infinite; }}
@keyframes click {{ 0%,76% {{ opacity: 0; transform: scale(1); }} 80% {{ opacity: .9; transform: scale(1); }} 100% {{ opacity: 0; transform: scale(1.35); }} }}
.shine {{ animation: shine 5s ease-in-out infinite; }}
@keyframes shine {{ 0%,78% {{ transform: translateX(-160px) skewX(-20deg); }} 100% {{ transform: translateX(720px) skewX(-20deg); }} }}
</style>
<g filter="url(#ij-sh)">
<path d="{letters}" fill="url(#ij-gold)"/>
<g transform="translate({fmt(xd)} {fmt(yd)}) scale({fmt(D/2/40)})" fill="none" stroke="url(#ij-dg)" stroke-width="{fmt(sw)}" stroke-linecap="round"><circle r="40"/></g>
<g class="dial"><g transform="translate({fmt(xd)} {fmt(yd)}) scale({fmt(D/2/40)})" fill="none" stroke="url(#ij-dg)" stroke-width="{fmt(sw)}" stroke-linecap="round"><circle r="26"/><circle r="6"/><path d="{dial_parts()}"/><path d="M0 -6 V-22 M6 0 H22 M0 6 V22 M-6 0 H-22"/></g></g>
</g>
<circle class="click" cx="{fmt(xd)}" cy="{fmt(yd)}" r="{fmt(D/2)}" fill="none" stroke="#fbe7b4" stroke-width="2"/>
<g clip-path="url(#ij-clip)"><rect class="shine" x="0" y="0" width="90" height="360" fill="url(#ij-shine)" opacity=".7"/></g>
</svg>
'''
open(sys.argv[1], "w").write(svg)
print("height", round(bot - top), "width", round(max(wi, tot)), "top", round(top), "bottom", round(bot))
