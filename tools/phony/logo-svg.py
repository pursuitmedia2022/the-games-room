"""Animated Phony logo (Kevin picked concept 2, 2026-12-06): PH[phone]NY in Unbounded 900, white letters, the O is a
gold phone outline with a "?" on its screen. Animation: the phone buzzes now and then (shake + buzz lines), its screen
flicks from "?" to a word and back, and a gold shine sweeps the phone.
pip install fonttools brotli; fonts: npm pack @fontsource/unbounded into $FONT_DIR/fontsource-unbounded-*/
python3 tools/phony/logo-svg.py site/brand/games/phony.svg"""
import glob, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
FD = os.environ.get("FONT_DIR", "/tmp/fonts/rg")
f = TTFont(glob.glob(f"{FD}/*unbounded*/package/files/unbounded-latin-900-normal.woff")[0])
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
adv = lambda ch, size: f["hmtx"][cmap[ord(ch)]][0] * size / upm
def glyph(ch, size, x, y):
    pen = SVGPathPen(gs, ntos=fmt); s = size / upm
    gs[cmap[ord(ch)]].draw(TransformPen(pen, (s, 0, 0, -s, x, y))); return pen.getCommands()
def bounds(ch, size):
    bp = BoundsPen(gs); gs[cmap[ord(ch)]].draw(bp); x0, y0, x1, y1 = bp.bounds; s = size / upm; return x0 * s, y0 * s, x1 * s, y1 * s
def text(txt, size, x, y, track=-0.01):
    out = []
    for c in txt: out.append(glyph(c, size, x, y)); x += adv(c, size) + track * size
    return " ".join(out), x
S = 118
cap = bounds("H", S)[3]                       # cap height
PW, PH_, SW = cap * .8, cap * 1.5, cap * .11  # phone width / height / stroke
gap = S * .1
wPH = adv("P", S) + adv("H", S) - .02 * S; wNY = adv("N", S) + adv("Y", S) - .02 * S
tot = wPH + gap + PW + gap + wNY
x0 = 320 - tot / 2; base = 180 + cap / 2
ph, _ = text("PH", S, x0, base)
xp = x0 + wPH + gap; ny, _ = text("NY", S, xp + PW + gap, base)
pcx, pcy = xp + PW / 2, base - cap / 2
QS = cap * .7; qb = bounds("?", QS); qx = pcx - (qb[0] + qb[2]) / 2; qy = pcy + (qb[3] - qb[1]) / 2 - qb[3] + (qb[3]) - (qb[3] + qb[1]) / 2 + (qb[3]-qb[1])/2 - (qb[3]-qb[1])/2
qy = pcy + (qb[1] + qb[3]) / 2
q = glyph("?", QS, qx, qy)
word = "TACO"; WS = (PW - SW * 2.4) / sum(adv(c, 1) for c in word)
ww = sum(adv(c, WS) for c in word); wb = bounds("Z", WS)
wpath, _ = text(word, WS, pcx - ww / 2, pcy + (wb[1] + wb[3]) / 2, 0)
r = PW * .2
px, py = xp, pcy - PH_ / 2
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Phony">
<title>Phony</title>
<defs><linearGradient id="pn-gold" x1="0" y1="{fmt(py)}" x2="0" y2="{fmt(py + PH_)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".3" stop-color="#e2c07f"/><stop offset=".5" stop-color="#a87a35"/><stop offset=".7" stop-color="#f2d58e"/><stop offset="1" stop-color="#c9a35f"/></linearGradient>
<linearGradient id="pn-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="pn-sh" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".7"/></filter>
<clipPath id="pn-clip"><rect x="{fmt(px - SW/2)}" y="{fmt(py - SW/2)}" width="{fmt(PW + SW)}" height="{fmt(PH_ + SW)}" rx="{fmt(r + SW/2)}"/></clipPath></defs>
<style>
.ph {{ transform-box: view-box; transform-origin: {fmt(pcx)}px {fmt(pcy)}px; animation: buzz 6s linear infinite; }}
@keyframes buzz {{ 0%,60%,74%,100% {{ transform: rotate(0deg); }} 61% {{ transform: rotate(-6deg); }} 62.5% {{ transform: rotate(6deg); }} 64% {{ transform: rotate(-6deg); }} 65.5% {{ transform: rotate(5deg); }} 67% {{ transform: rotate(-5deg); }} 68.5% {{ transform: rotate(4deg); }} 70% {{ transform: rotate(-3deg); }} 72% {{ transform: rotate(0deg); }} }}
.bz {{ animation: bz 6s linear infinite; opacity: 0; }}
@keyframes bz {{ 0%,60%,73%,100% {{ opacity: 0; }} 61%,72% {{ opacity: 1; }} }}
.q {{ animation: q 6s ease-in-out infinite; }}
@keyframes q {{ 0%,28%,46%,100% {{ opacity: 1; }} 30%,44% {{ opacity: 0; }} }}
.w {{ animation: w 6s ease-in-out infinite; opacity: 0; }}
@keyframes w {{ 0%,29%,45%,100% {{ opacity: 0; }} 31%,43% {{ opacity: 1; }} }}
.shine {{ animation: shine 6s ease-in-out infinite; }}
@keyframes shine {{ 0%,80% {{ transform: translateX(-120px) skewX(-20deg); }} 100% {{ transform: translateX(260px) skewX(-20deg); }} }}
</style>
<g filter="url(#pn-sh)">
<path d="{ph} {ny}" fill="#fff"/>
<g class="ph">
<rect x="{fmt(px)}" y="{fmt(py)}" width="{fmt(PW)}" height="{fmt(PH_)}" rx="{fmt(r)}" fill="#0b0b0c" fill-opacity=".55" stroke="url(#pn-gold)" stroke-width="{fmt(SW)}"/>
<rect x="{fmt(pcx - PW*.14)}" y="{fmt(py + SW*1.05)}" width="{fmt(PW*.28)}" height="{fmt(SW*.55)}" rx="{fmt(SW*.27)}" fill="url(#pn-gold)"/>
<path class="q" d="{q}" fill="url(#pn-gold)"/>
<path class="w" d="{wpath}" fill="#fff"/>
<g clip-path="url(#pn-clip)"><rect class="shine" x="{fmt(px - 40)}" y="{fmt(py - 20)}" width="34" height="{fmt(PH_ + 40)}" fill="url(#pn-shine)" opacity=".7"/></g>
</g>
<g class="bz" stroke="#f2d58e" stroke-width="4.5" stroke-linecap="round" fill="none">
<path d="M{fmt(px - 8)} {fmt(py + 10)} l-12 -8"/><path d="M{fmt(px + 2)} {fmt(py - 8)} l-7 -12"/>
<path d="M{fmt(px + PW + 8)} {fmt(py + 10)} l12 -8"/><path d="M{fmt(px + PW - 2)} {fmt(py - 8)} l7 -12"/>
</g>
</g>
</svg>
'''
open(sys.argv[1], "w").write(svg)
print("ok", fmt(tot), fmt(cap))
