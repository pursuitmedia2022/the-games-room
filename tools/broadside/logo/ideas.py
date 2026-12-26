#!/usr/bin/env python3
"""Broadside logo ideas as see-through drawings.  python3 ideas.py <folder with the .ttf fonts> <out.html>
Fonts (Google Fonts): Almendra 700, IMFellDWPicaSC, Skranji 700, TradeWinds."""
import math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
F, OUT = sys.argv[1], sys.argv[2]; W, H = 684, 560
CREAM, RED, INK, SEA = "#f8efe0", "#e0263a", "#14100e", "#58c3d6"
fonts = {}

def text(font, s, cx, base, width=None, size=None, track=0, warp=None, anchor=.5, gaps=None, extra='fill="%s"' % CREAM):
    """Letters as one outline. width = how wide they end up. warp(x, y) moves every point; it gets x -1..1 and y 0 (top) .. 1 (bottom)."""
    f = fonts.setdefault(font, TTFont(f"{F}/{font}.ttf")); gs, cm = f.getGlyphSet(), f.getBestCmap(); x = 0; polys = []
    for i, ch in enumerate(s):
        g = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen); cur = []; last = (0, 0)
        for op, a in pen.value:
            if op == "moveTo": cur = [a[0]]; last = a[0]
            elif op == "lineTo": n = 14; cur += [(last[0] + (a[0][0] - last[0]) * t / n, last[1] + (a[0][1] - last[1]) * t / n) for t in range(1, n + 1)]; last = a[0]
            elif op == "qCurveTo":
                pts = list(a); on = []
                for k in range(len(pts) - 1): on.append((pts[k], pts[-1] if k == len(pts) - 2 else ((pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2)))
                for c, e in on: cur += [((1 - t) ** 2 * last[0] + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * last[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]) for t in [j / 8 for j in range(1, 9)]]; last = e
            elif op == "curveTo": b, c, e = a; cur += [tuple((1 - t) ** 3 * last[q] + 3 * t * (1 - t) ** 2 * b[q] + 3 * t * t * (1 - t) * c[q] + t ** 3 * e[q] for q in (0, 1)) for t in [j / 10 for j in range(1, 11)]]; last = e
            elif op in ("closePath", "endPath"): polys.append([(p[0] + x, p[1]) for p in cur])
        x += gs[g].width + track + (gaps or {}).get(i, 0)
    xs = [p[0] for q in polys for p in q]; ys = [p[1] for q in polys for p in q]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); k = width / (x1 - x0) if width else size / f["head"].unitsPerEm
    if warp: pt = lambda p: warp((p[0] - x0) / (x1 - x0) * 2 - 1, 1 - (p[1] - y0) / (y1 - y0))
    else: pt = lambda p: (cx + (p[0] - x0 - (x1 - x0) * anchor) * k, base - p[1] * k)
    return f'<path {extra} d="' + "".join("M" + "L".join("%.1f %.1f" % pt(p) for p in q) + "Z" for q in polys) + '"/>'

def P(d, fill=CREAM, more=""): return f'<path d="{d}" fill="{fill}" {more}/>'
def L(d, w=6, c=CREAM, more=""): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {more}/>'
def G(x, y, s, inner, r=0, sx=1): return f'<g transform="translate({x} {y}) rotate({r}) scale({s * sx} {s})">{inner}</g>'
def C(x, y, r, fill=CREAM, more=""): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {more}/>'
def sail(cx, y, a, b, h, fill=CREAM, lean=10): # one square sail full of wind, blowing to the right
    return P(f"M{cx-a} {y}Q{cx} {y+7} {cx+a} {y}Q{cx+b+lean*2} {y+h*.5} {cx+b} {y+h}Q{cx+lean*.4} {y+h-h*.24} {cx-b} {y+h}Q{cx-b+lean*1.1} {y+h*.5} {cx-a} {y}Z", fill)
def skull(eye="#0f4a35", teeth=True): # 100 wide, centre 0,0
    s = P("M0-52C-32-52-52-31-52-4C-52 13-45 24-33 30L-31 45Q-30 52-22 52L22 52Q30 52 31 45L33 30C45 24 52 13 52-4C52-31 32-52 0-52Z")
    s += f'<ellipse cx="-21" cy="1" rx="14" ry="15.5" fill="{eye}" transform="rotate(-8 -21 1)"/><ellipse cx="21" cy="1" rx="14" ry="15.5" fill="{eye}" transform="rotate(8 21 1)"/>' + P("M0 13L-7 26Q0 30 7 26Z", eye)
    return s + ("".join(L(f"M{x} 38V52", 3.6, eye) for x in (-15, -5, 5, 15)) if teeth else "")
def waves(x0, x1, y, c=SEA, w=8, a=9, l=46):
    d = f"M{x0} {y}"; x = x0
    while x < x1 - 1: d += f"q{l/4} {-a} {l/2} 0t{l/2} 0"; x += l
    return L(d, w, c)

FELT = "#0f4a35"; ideas = []
# 1 the ship: the name is the hull, sails above, the sea below
def hull(u, v): t = 262 - 30 * abs(min(u, 0)) ** 2.4 - 22 * max(u, 0) ** 2.6; b = 440 - 34 * abs(u) ** 3.2; return (336 + u * (292 - 46 * v) + (18 * (1 - v) if u > 0 else 0) * u, t + (b - t) * v)
masts = L("M156 240V78M316 252V22M470 246V62M590 236L666 188", 9) + P("M536 84L650 190L560 214Q570 150 536 84Z")
sh = masts + sail(156, 86, 34, 43, 52) + sail(156, 146, 47, 57, 74) + sail(316, 38, 43, 54, 62, RED) + sail(316, 108, 60, 74, 116, RED) + sail(470, 72, 32, 40, 54) + sail(470, 134, 42, 50, 80) + G(323, 162, .64, skull(RED))
ideas.append(("The Ship", "The name is the ship, under full sail", sh + text("Skranji", "BROADSIDE", 0, 0, 100, track=8, warp=hull) + waves(46, 640, 482, SEA, 9)))
# 2 pirate skull on a chip with crossed cannons
def cannon(): return P("M-176-26Q-186-26-186-15V15Q-186 26-176 26L150 19V27Q150 32 156 32H168Q175 32 175 25V-25Q175-32 168-32H156Q150-32 150-27V-19Z") + C(-196, 0, 13) + L("M-150-26V26M-118-26V26M30-24V24M62-24V24", 6, FELT)
DOME, BRIM = "M-50-60C-50-104-34-122 0-122C34-122 50-104 50-60Z", "M-112-74C-78-62-42-66 0-92C42-66 78-62 112-74C104-34 62-20 0-24C-62-20-104-34-112-74Z"
hat = P(DOME, RED) + P(BRIM, RED, f'stroke="{FELT}" stroke-width="6" stroke-linejoin="round"') + L("M-100-64C-74-55-40-58 0-80C40-58 74-55 100-64", 6, CREAM)
ideas.append(("Skull and Cannons", "A pirate skull over two crossed cannons", G(342, 206, 1.08, cannon(), -20) + G(342, 206, 1.08, cannon(), 20, -1) + f'<g stroke="{FELT}" stroke-width="16" stroke-linejoin="round">' + G(342, 208, 1.42, P("M0-52C-32-52-52-31-52-4C-52 13-45 24-33 30L-31 45Q-30 52-22 52L22 52Q30 52 31 45L33 30C45 24 52 13 52-4C52-31 32-52 0-52Z") + G(0, -8, .84, P(DOME) + P(BRIM))) + "</g>" + G(342, 208, 1.42, skull() + G(0, -8, .84, hat)) + text("Almendra", "BROADSIDE", 342, 474, 650, track=16)))
# 3 the loose cannon
def burst(cx, cy, r1, r2, n, c): return P("M" + "L".join("%.1f %.1f" % (cx + math.cos(i * math.pi / n) * (r2 if i % 2 else r1) * 1.15, cy + math.sin(i * math.pi / n) * (r2 if i % 2 else r1)) for i in range(2 * n)) + "Z", c)
gun = burst(452, 118, 78, 42, 8, RED) + burst(446, 119, 44, 24, 8, CREAM) + G(270, 158, 1, P("M-128-34Q-140-34-140-18V18Q-140 34-128 34L112 26V32Q112 38 118 38H128Q136 38 136 30V-30Q136-38 128-38H118Q112-38 112-32V-26Z") + C(-152, 0, 14) + L("M-104-34V34M-70-32V32M34-28V28", 6, FELT) + f'<g transform="rotate(12)">' + "</g>", -13) + P("M112 214H196L214 190H284V214H328V252H112Z") + C(152, 256, 31, RED) + C(290, 256, 31, RED) + C(152, 256, 10) + C(290, 256, 10) + C(586, 82, 25) + L("M536 98L510 104M540 76L520 78", 7)
ideas.append(("Loose Cannon", "One cannon, going off", gun + text("TradeWinds", "BROADSIDE", 342, 430, 652, track=10, extra=f'fill="{CREAM}" stroke="{CREAM}" stroke-width="5" stroke-linejoin="round"')))
# 4 the pirate flag, with the name on it
def wave(u, v): x = 342 + u * 262 + 26; return (x, 306 + v * 124 + 16 * math.sin(u * 3.0 + .5))
top = lambda x: 52 + 16 * math.sin(((x - 368) / 262) * 3.0 + .5); bot = lambda x: 472 + 16 * math.sin(((x - 368) / 262) * 3.0 + .5)
xs = [78 + i * 8 for i in range(74)]; fl = "M" + "L".join(f"{x} {top(x):.1f}" for x in xs) + "L" + "L".join(f"{xs[-1] - (0 if i % 2 == 0 else 20)} {top(xs[-1]) + i * (bot(xs[-1]) - top(xs[-1])) / 10:.1f}" for i in range(1, 10)) + "L" + "L".join(f"{x} {bot(x):.1f}" for x in xs[::-1]) + "Z"
bones = lambda c: "".join(G(0, 0, 1, L("M-104 0H104", 17, c) + "".join(C(x, y, 13, c) for x in (-108, 108) for y in (-10, 10)), r) for r in (24, -24))
ideas.append(("Black Flag", "The name on the pirate flag", P(fl, INK) + L("M62 34V548", 15, "#d9a94f") + C(62, 26, 14, "#d9a94f") + G(380, 172, 1.22, bones(CREAM) + f'<g stroke="{INK}" stroke-width="14">' + P("M0-52C-32-52-52-31-52-4C-52 13-45 24-33 30L-31 45Q-30 52-22 52L22 52Q30 52 31 45L33 30C45 24 52 13 52-4C52-31 32-52 0-52Z") + "</g>" + skull(INK)) + text("Almendra", "BROADSIDE", 0, 0, 100, track=30, warp=wave)))
# 5 the captain's hat on a chip that is the O
chip = lambda x, y, r: C(x, y, r) + "".join(f'<path d="M{x + math.cos(a - .2) * r:.1f} {y + math.sin(a - .2) * r:.1f}A{r} {r} 0 0 1 {x + math.cos(a + .2) * r:.1f} {y + math.sin(a + .2) * r:.1f}L{x + math.cos(a + .2) * r * .74:.1f} {y + math.sin(a + .2) * r * .74:.1f}A{r * .74} {r * .74} 0 0 0 {x + math.cos(a - .2) * r * .74:.1f} {y + math.sin(a - .2) * r * .74:.1f}Z" fill="{RED}"/>' for a in [i * math.pi / 4 + math.pi / 8 for i in range(8)]) + C(x - r * .25, y + r * .02, r * .1, INK) + C(x + r * .25, y + r * .02, r * .1, INK) + L(f"M{x - r * .4} {y + r * .24}Q{x - r * .26} {y + r * .5} {x} {y + r * .3}Q{x + r * .26} {y + r * .5} {x + r * .4} {y + r * .24}", r * .14, INK)
cx, cy, r = 340, 232, 78; hat5 = hat.replace(RED, INK).replace(CREAM, "#d9a94f").replace(FELT, INK)
ideas.append(("Captain's Hat", "The O is a captain, hat and all", text("Almendra", "BR", cx - r - 6, 300, size=196, track=10, anchor=1) + text("Almendra", "AD", cx + r + 4, 300, size=196, track=10, anchor=0) + chip(cx, cy, r) + G(cx, cy - 12, .98, hat5, -7) + text("Almendra", "SIDE", 342, 476, size=212, track=50)))
# 6 the duel
def shp(c, s): return P("M-124 34C-110 34-104 40-96 48H96L128 26C124 62 112 86 92 96H-88C-108 84-120 62-124 34Z", c) + L("M-54 44V-98M42 44V-84", 7, c) + L("M112 36L150 12", 6, c) + sail(-54, -86, 25, 31, 46, s, 7) + sail(-54, -34, 34, 41, 64, s, 7) + sail(42, -72, 23, 28, 42, s, 7) + sail(42, -24, 30, 36, 54, s, 7) + "".join(C(x, 68, 7, FELT) for x in (-66, -30, 6, 42, 78))
duel = G(158, 164, 1.1, shp(CREAM, RED)) + G(526, 164, 1.1, shp(CREAM, "#3f8fe0"), 0, -1) + C(342, 60, 17) + L("M262 84Q300 58 316 62M368 62Q386 58 422 84", 6, CREAM, 'stroke-dasharray="1 15"') + waves(40, 644, 294, SEA, 8)
ideas.append(("The Duel", "Two ships and one cannonball", duel + text("IMFellDWPicaSC", "BROADSIDE", 342, 436, 650, track=10, extra=f'fill="{CREAM}" stroke="{CREAM}" stroke-width="5" stroke-linejoin="round"')))
pages = "".join(f'<svg id="i{i+1}" viewBox="0 0 {W} {H}" data-name="{n}" data-line="{l}">{d}</svg>' for i, (n, l, d) in enumerate(ideas))
open(OUT, "w").write(f'''<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:OS;src:local("Open Sans")}}body{{margin:0;background:{FELT};width:1920px;height:1180px;display:grid;grid-template-columns:repeat(3,1fr);gap:0 20px;padding:36px 40px;box-sizing:border-box;font-family:"Open Sans",sans-serif;color:#fff;text-align:center}}svg{{width:100%;height:430px}}b{{display:block;font-size:26px;margin-top:8px}}i{{font-style:normal;font-size:19px;opacity:.85}}</style>''' + "".join(f"<div>{s}<b>{k+1}. {n}</b><i>{l}</i></div>" for k, (s, (n, l, _)) in enumerate(zip(pages.replace("</svg>", "</svg>\n").split("\n"), ideas))))
