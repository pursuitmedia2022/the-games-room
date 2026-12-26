"""The Take Your Pick logo: TAKE YOUR over a sunset-coloured PICK, whose I is a red festival banner with a guitar pick for its dot.
Fonts as in tools/logos/generate.py (Unbounded from Fontsource): FONT_DIR=fonts/x python3 tools/take-your-pick/logo.py"""
import os
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F = TTFont(f"{os.environ['FONT_DIR']}/fontsource-unbounded-5.3.0/package/files/unbounded-latin-900-normal.woff"); CM = F.getBestCmap(); GS = F.getGlyphSet()
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
adv = lambda ch, size: F["hmtx"][CM[ord(ch)]][0] * size / F["head"].unitsPerEm
def glyph(ch, size, x, y):  # left edge x, baseline y
    s = size / F["head"].unitsPerEm; p = SVGPathPen(GS, ntos=fmt); GS[CM[ord(ch)]].draw(TransformPen(p, (s, 0, 0, -s, x, y))); return p.getCommands()
def word(t, size, cx, y, gap):
    ws = [adv(c, size) for c in t]; x = cx - (sum(ws) + gap * (len(t) - 1)) / 2; o = []
    for c, w in zip(t, ws): o.append(glyph(c, size, x, y)); x += w + gap
    return " ".join(o)
S, Y, G, B = 176, 298, 12, 74  # PICK: size, baseline, gap, banner width
P, C, K = (adv(c, S) for c in "PCK"); k = min(1, 604 / (P + C + K + B + G * 3)); S *= k; P, C, K, B = P * k, C * k, K * k, B * k
x0 = 320 - (P + B + C + K + G * 3) / 2; xi = x0 + P + G; xc = xi + B + G; top = Y - S * .7
letters = " ".join((glyph("P", S, x0, Y), glyph("C", S, xc, Y), glyph("K", S, xc + C + G, Y)))
m = xi + B / 2; bt = top - 2; bb = Y + 4; r = B * .4; py = bt + B * .56
flag = f"M{fmt(xi)} {fmt(bt)}H{fmt(xi + B)}V{fmt(bb)}L{fmt(m)} {fmt(bb - 24)}L{fmt(xi)} {fmt(bb)}Z"
pick = f"M{fmt(m)} {fmt(py + r * 1.12)}C{fmt(m - r * .42)} {fmt(py + r * .8)} {fmt(m - r * 1.12)} {fmt(py - r * .1)} {fmt(m - r * .98)} {fmt(py - r * .58)}C{fmt(m - r * .86)} {fmt(py - r)} {fmt(m + r * .86)} {fmt(py - r)} {fmt(m + r * .98)} {fmt(py - r * .58)}C{fmt(m + r * 1.12)} {fmt(py - r * .1)} {fmt(m + r * .42)} {fmt(py + r * .8)} {fmt(m)} {fmt(py + r * 1.12)}Z"
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Take Your Pick"><title>Take Your Pick</title>
<defs><linearGradient id="typs" x1="0" y1="{fmt(top)}" x2="0" y2="{Y}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe38a"/><stop offset=".48" stop-color="#ff9a4d"/><stop offset="1" stop-color="#ee4f8b"/></linearGradient>
<linearGradient id="typf" x1="{fmt(xi)}" x2="{fmt(xi + B)}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a3131d"/><stop offset=".3" stop-color="#e8353f"/><stop offset=".55" stop-color="#c01c27"/><stop offset=".8" stop-color="#ec3d47"/><stop offset="1" stop-color="#a3131d"/></linearGradient>
<linearGradient id="typp" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1d7a8"/></linearGradient>
<filter id="typd" x="-10%" y="-15%" width="120%" height="140%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#000" flood-opacity=".5"/></filter></defs>
<style>.f{{transform-origin:{fmt(m)}px {fmt(bt)}px;animation:typ-s 4s ease-in-out infinite}}.p{{transform-box:fill-box;transform-origin:50% 0;animation:typ-p 5s ease-in-out infinite}}@keyframes typ-s{{0%,100%{{transform:rotate(-2.2deg)}}50%{{transform:rotate(2.2deg)}}}}@keyframes typ-p{{0%,60%,100%{{transform:none}}68%{{transform:rotate(-18deg)}}76%{{transform:rotate(14deg)}}84%{{transform:rotate(-7deg)}}92%{{transform:rotate(3deg)}}}}</style>
<path d="{word("TAKE YOUR", 62, 320, 122, 3)}" fill="#fff" filter="url(#typd)"/><path d="{letters}" fill="url(#typs)" filter="url(#typd)"/>
<g class="f" filter="url(#typd)"><path d="{flag}" fill="url(#typf)"/><rect x="{fmt(xi - 7)}" y="{fmt(bt - 5)}" width="{fmt(B + 14)}" height="10" rx="5" fill="#ffe2a0"/><path class="p" d="{pick}" fill="url(#typp)"/></g></svg>'''
out = Path(__file__).resolve().parents[2] / "site/brand/games/take-your-pick.svg"; out.write_text(svg); print(len(svg))
