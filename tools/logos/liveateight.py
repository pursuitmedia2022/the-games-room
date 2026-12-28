"""Four logos for Live at Eight (Kevin 2026-12-25: "Lets design some logos for live at eight"), 640 x 360 like the others and moving the same way.
FONT_DIR=fonts/x python3 tools/logos/liveateight.py <out dir>   -> a-sign, b-telly, c-clock, d-trapdoor .svg (fonts: see generate.py)"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generate import *
GOLDY = [(0, "#fff6d2", None), (.45, "#ffd061", None), (.55, "#ffb83d", None), (1, "#ff8f2b", None)]
T = "Live at Eight"
def rr(x, y, w, h, r, **a): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" ' + " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items()) + "/>"
def big(d, fill, edge="#160a44", w=16, dy=6):
    """fat outlined letters with a drop under them"""
    return f'<path d="{d}" transform="translate(0 {dy})" fill="{edge}" stroke="{edge}" stroke-width="{w}" stroke-linejoin="round"/><path d="{d}" fill="{edge}" stroke="{edge}" stroke-width="{w}" stroke-linejoin="round"/><path d="{d}" fill="{fill}"/>'
def bulbs(pts, r=6.5):
    return "".join(f'<circle class="b b{i % 3}" cx="{fmt(x)}" cy="{fmt(y)}" r="{r}"/>' for i, (x, y) in enumerate(pts))
BULB = ".b { fill: #fff3c4; filter: drop-shadow(0 0 4px #ffc65c); animation: b 1.2s steps(1) infinite; } .b1 { animation-delay: -.4s; } .b2 { animation-delay: -.8s; } @keyframes b { 0%, 66% { fill: #fff3c4; } 67%, 100% { fill: #b8426f; } }\n"
def around(x, y, w, h, r, n):
    """n points evenly round a rounded rectangle"""
    c = math.pi * r / 2; per = 2 * (w + h - 4 * r) + 4 * c; out = []
    for i in range(n):
        s = i / n * per
        for kind, L, ox, oy, a in (("l", w - 2 * r, x + r, y, 0), ("c", c, x + w - r, y + r, -90), ("l", h - 2 * r, x + w, y + r, 90), ("c", c, x + w - r, y + h - r, 0), ("l", w - 2 * r, x + w - r, y + h, 180), ("c", c, x + r, y + h - r, 90), ("l", h - 2 * r, x, y + h - r, 270), ("c", c, x + r, y + r, 180)):
            if s < L or kind == "c" and ox == x + r and oy == y + r: break
            s -= L
        if kind == "l": out.append((ox + s * math.cos(math.radians(a)), oy + s * math.sin(math.radians(a))))
        else: t = math.radians(a + s / c * 90); out.append((ox + r * math.cos(t), oy + r * math.sin(t)))
    return out
def sign():
    a, _, _ = text("right", "LIVE AT", 78, 320, 144, .05, "middle"); e, _, _ = text("right", "EIGHT", 168, 320, 272, .02, "middle", maxw=402)
    defs = lin("la-g", GOLDY, 0, 150, 0, 280, True) + lin("la-p", [(0, "#ff6ab4", None), (1, "#c1125f", None)]) + lin("la-v", [(0, "#4a2cb0", None), (1, "#1a0f5c", None)]) + shadow("la-s", 9, 8, .55)
    css = BULB + ".on { animation: on 5s infinite; } @keyframes on { 0%, 91%, 94%, 97%, 100% { opacity: 1; } 92.5%, 95.5% { opacity: .55; } }"
    return svg(T, defs, css, f'<g filter="url(#la-s)">{rr(62, 28, 516, 296, 44, fill="url(#la-p)")}{rr(90, 56, 460, 240, 22, fill="url(#la-v)", stroke="#7a1048", stroke_width=3)}</g>{bulbs(around(76, 42, 488, 268, 31, 36))}<g class="on">{big(a, "#fff", w=9, dy=4)}{big(e, "url(#la-g)", w=13)}</g>')
def telly():
    a, _, _ = text("shrik", "Live at", 74, 282, 152, 0, "middle"); e, _, _ = text("shrik", "Eight", 132, 276, 262, 0, "middle", maxw=300); L, _, _ = text("out8", "LIVE", 19, 502, 266, .1, "middle")
    defs = lin("lb-g", GOLDY, 0, 160, 0, 275, True) + lin("lb-c", [(0, "#ff8050", None), (1, "#c8391f", None)]) + lin("lb-k", [(0, "#ffe3a0", None), (1, "#c98a2a", None)]) + '<radialGradient id="lb-s" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#7a4ff0"/><stop offset="1" stop-color="#1c0f5e"/></radialGradient><clipPath id="lb-m"><rect x="114" y="86" width="334" height="206" rx="30"/></clipPath>' + shadow("lb-s2", 8, 8, .55)
    css = ".scan { animation: sc 4s linear infinite; } @keyframes sc { 0% { transform: translateY(-70px); } 100% { transform: translateY(260px); } }\n.rec { animation: rec 1.4s steps(1) infinite; } @keyframes rec { 0%, 60% { opacity: 1; } 61%, 100% { opacity: .35; } }\n.an { animation: an 3s ease-in-out infinite; } @keyframes an { 50% { transform: rotate(2.5deg); } }"
    rays = "".join(f'<path d="M282 190 L{fmt(282 + 420 * math.cos(t - .09))} {fmt(190 + 420 * math.sin(t - .09))} L{fmt(282 + 420 * math.cos(t + .09))} {fmt(190 + 420 * math.sin(t + .09))}Z" fill="#fff" opacity=".09"/>' for t in (i * math.pi / 8 for i in range(16)))
    return svg(T, defs, css, f'''<g class="an" stroke="url(#lb-k)" stroke-width="6" stroke-linecap="round"><path d="M300 62 L232 14 M340 62 L420 10" stroke="#e9b85a"/><circle cx="232" cy="14" r="8" fill="#ffe3a0" stroke="none"/><circle cx="420" cy="10" r="8" fill="#ffe3a0" stroke="none"/></g>
<path d="M150 318 l-14 30 M490 318 l14 30" stroke="#c98a2a" stroke-width="12" stroke-linecap="round"/><g filter="url(#lb-s2)">{rr(78, 54, 484, 270, 46, fill="url(#lb-c)")}</g>{rr(94, 68, 452, 242, 36, fill="#fff0d8")}{rr(106, 78, 350, 222, 36, fill="#1b1430")}
<g clip-path="url(#lb-m)"><rect x="106" y="78" width="350" height="222" fill="url(#lb-s)"/>{rays}<rect class="scan" x="106" y="78" width="350" height="26" fill="#fff" opacity=".08"/></g>
<circle cx="502" cy="118" r="24" fill="url(#lb-k)" stroke="#8a5a14" stroke-width="3"/><path d="M502 102 v16" stroke="#5a3608" stroke-width="5" stroke-linecap="round"/><circle cx="502" cy="180" r="24" fill="url(#lb-k)" stroke="#8a5a14" stroke-width="3"/><path d="M502 180 l12 -10" stroke="#5a3608" stroke-width="5" stroke-linecap="round"/>
<g class="rec">{rr(472, 242, 60, 34, 17, fill="#e8193c")}<path d="{L}" fill="#fff"/></g><g transform="rotate(-4 281 190)">{big(a, "#fff", w=11, dy=4)}{big(e, "url(#lb-g)", w=15)}</g>''')
def bounds(d):
    """left, top, right, bottom of a path"""
    from fontTools.pens.boundsPen import BoundsPen
    from fontTools.svgLib.path import parse_path
    b = BoundsPen(None); parse_path(d, b); return b.bounds
def clock(font="right"):
    """Kevin's pick (2026-12-25): "move the 8 closer to the writing on the left. Maybe get a better font and remove the shadow from the writing and 8 as well.", then "change the logo back to the font it was" (Righteous). """
    top, bot, rows = 22, 338, []  # the 8 is this tall, and the two words fill the same height less a little
    for word, y in (("LIVE", 166), ("AT", 306)):
        d, w, z = text(font, word, 160, 0, 0, .01); l, t, r, b = bounds(d); k = 112 / (b - t); rows.append((d, k, l, r, b, y))
    wide = max((r - l) * k for _, k, l, r, _, _ in rows); gap, eight = 11, 202
    left = (W - wide - gap - eight) / 2; right = left + wide; x, y1, y2 = right + gap + eight / 2, top + 84, bot - 101
    words = "".join(f'<path d="{d}" transform="translate({fmt(right - r * k)} {fmt(y - b * k)}) scale({k:.4f})"/>' for d, k, l, r, b, y in rows)
    dots = lambda r, n, c, w: "".join(f'<circle cx="{fmt(x + r * math.sin(i * 2 * math.pi / n))}" cy="{fmt(y1 - r * math.cos(i * 2 * math.pi / n))}" r="{w}" fill="{c}"/>' for i in range(n))
    defs = lin("lc-g", GOLDY, 0, 20, 0, 340, True) + '<radialGradient id="lc-l" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#8fb4ff"/><stop offset=".4" stop-color="#3b3fd0"/><stop offset="1" stop-color="#120a3c"/></radialGradient>'
    css = BULB.replace(" filter: drop-shadow(0 0 4px #ffc65c);", "") + ".min { transform-box: view-box; transform-origin: %spx %spx; animation: mn 6s cubic-bezier(.5,0,.3,1) infinite; } @keyframes mn { 0%% { transform: rotate(-360deg); } 30%%, 100%% { transform: rotate(0deg); } }\n.air { animation: air 1.4s steps(1) infinite; } @keyframes air { 0%%, 60%% { opacity: 1; } 61%%, 100%% { opacity: .4; } }" % (fmt(x), fmt(y1))
    ring = [(x + 71 * math.cos(t), y1 + 71 * math.sin(t)) for t in (math.radians(140 + i * 26) for i in range(11))] + [(x + 84 * math.cos(t), y2 + 84 * math.sin(t)) for t in (math.radians(-40 + i * 21.7) for i in range(13))]
    h = math.radians(240); X = fmt(x)
    return svg(T, defs, css, f'''<g fill="#fff">{words}</g><g fill="url(#lc-g)"><circle cx="{X}" cy="{y1}" r="84"/><circle cx="{X}" cy="{y2}" r="101"/></g>
<circle cx="{X}" cy="{y1}" r="56" fill="#fff8ea" stroke="#160a44" stroke-width="6"/>{dots(43, 12, "#4a2cb0", 3.4)}<path d="M{X} {y1} L{fmt(x + 27 * math.sin(h))} {fmt(y1 - 27 * math.cos(h))}" stroke="#e8193c" stroke-width="9" stroke-linecap="round"/><g class="min"><path d="M{X} {y1} V{y1 - 40}" stroke="#160a44" stroke-width="7" stroke-linecap="round"/></g><circle cx="{X}" cy="{y1}" r="7" fill="#160a44"/>
<circle cx="{X}" cy="{y2}" r="65" fill="url(#lc-l)" stroke="#160a44" stroke-width="6"/><circle cx="{X}" cy="{y2}" r="40" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5"/><circle class="air" cx="{X}" cy="{y2}" r="21" fill="#ff2f4f" stroke="#fff" stroke-width="4"/><ellipse cx="{fmt(x - 26)}" cy="{y2 - 32}" rx="15" ry="9" fill="#fff" opacity=".7" transform="rotate(-38 {fmt(x - 26)} {y2 - 32})"/>{bulbs(ring, 5.6)}''')
def trapdoor():
    a, _, _ = text("titan", "LIVE AT", 92, 320, 122, .02, "middle"); size = 138; cx = 320 - measure("titan", "EIGHT", size, .02) / 2; y = 262; cols = ["#ff5a5f", "#ffc233", "#35d07f", "#3f8cff", "#ff5fb0"]; out = ""; tx = 0
    for i, ch in enumerate("EIGHT"):
        w = adv("titan", ch, size); d = glyph("titan", ch, size, cx, y)
        if i < 4: out += f'<g class="h" style="animation-delay:{i * .12}s">{big(d, cols[i], w=13, dy=5)}</g>'
        else: tx = cx + w / 2; fall = f'<g class="fall">{big(d, cols[i], w=13, dy=5)}</g>'
        cx += w + .02 * size
    lx, rx = tx - 60, tx + 60
    defs = lin("ld-f", [(0, "#ffffff", None), (1, "#ffe3f1", None)]) + lin("ld-s", [(0, "#5a3bd0", None), (1, "#24126e", None)]) + lin("ld-o", [(0, "#a3260f", 1), (.35, "#ff7a2e", .95), (1, "#ffb347", 0)]) + f'<clipPath id="ld-c"><path d="M0 -40 H640 V276 H{fmt(rx - 4)} V360 H{fmt(lx + 4)} V276 H0Z"/></clipPath>' + shadow("ld-sh", 6, 6, .5)
    css = ".fall { transform-box: view-box; transform-origin: %spx 250px; animation: fl 5s infinite; } @keyframes fl { 0%%, 34%% { transform: translateY(0) rotate(0); } 38%% { transform: translateY(-8px) rotate(-5deg); } 42%% { transform: translateY(-4px) rotate(5deg); } 50%%, 80%% { transform: translateY(46px) rotate(13deg); } 88%% { transform: translateY(-14px); } 92%%, 100%% { transform: translateY(0) rotate(0); } }\n.dl { transform-box: view-box; transform-origin: %spx 280px; animation: dl 5s infinite; } .dr { transform-box: view-box; transform-origin: %spx 280px; animation: dr 5s infinite; } @keyframes dl { 0%%, 36%%, 92%%, 100%% { transform: rotate(0); } 40%%, 88%% { transform: rotate(78deg); } } @keyframes dr { 0%%, 36%%, 92%%, 100%% { transform: rotate(0); } 40%%, 88%% { transform: rotate(-78deg); } }\n.gw { animation: gw 5s infinite; } @keyframes gw { 0%%, 36%%, 92%%, 100%% { opacity: 0; } 40%%, 88%% { opacity: 1; } }\n.h { animation: h 1s ease-in-out infinite; } @keyframes h { 50%% { transform: translateY(-5px); } }" % (fmt(tx), fmt(lx), fmt(rx))
    door = lambda c, x0: f'<g class="{c}">{rr(fmt(x0), 274, 60, 13, 4, fill="#ffc65c", stroke="#160a44", stroke_width=3)}</g>'
    return svg(T, defs, css, f'''<g class="gw"><path d="M{fmt(lx)} 276 H{fmt(rx)} V350 H{fmt(lx)}Z" fill="url(#ld-o)"/></g><g filter="url(#ld-sh)">{big(a, "url(#ld-f)", w=13, dy=5)}</g>
<g filter="url(#ld-sh)">{rr(34, 272, fmt(lx - 34), 34, 9, fill="url(#ld-s)", stroke="#ff5fb0", stroke_width=4)}{rr(fmt(rx), 272, fmt(606 - rx), 34, 9, fill="url(#ld-s)", stroke="#ff5fb0", stroke_width=4)}</g>
{door("dl", lx)}{door("dr", rx - 60)}<g>{out}</g><g clip-path="url(#ld-c)">{fall}</g>''')
if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    open(f"{sys.argv[1]}/one-take.svg", "w").write(clock())  # the logo until 2026-12-28; now tools/one-take-story/logo.py
    for n, f in (("a-sign", sign), ("b-telly", telly), ("c-clock", clock), ("d-trapdoor", trapdoor)): open(f"{sys.argv[1]}/{n}.svg", "w").write(f())
