"""Round 3 of the section logos (Kevin, 2026-12-23, "give me some more concepts"): six new styles, C to H,
each drawn for Trivia, Board and Card.  FONT_DIR=... python3 tools/hubs/section_logos2.py <out dir>
Extra fonts (SIL OFL, Fontsource): pacifico, shrikhand, bungee, righteous.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from section_logos import H, L, text, lin, glow, shadow, svg, fmt, GOLD, measure, mid, PAWN, IVORY, INK, SHINE, shine
L.FONTS["paci"] = L.F("pacifico", "pacifico-latin-400-normal.woff")
L.FONTS["shrik"] = L.F("shrikhand", "shrikhand-latin-400-normal.woff")
WORDS = {"trivia": "TRIVIA", "board": "BOARD", "card": "CARD"}

def icon(k, x, y, r, rot=0, extra=""):
    """?, pawn or spade, centred on (x, y), half height r."""
    d = mid("lilita", "?", 128, 0, 0)[0] if k == "trivia" else PAWN if k == "board" else H.spade(0, 0, 48)
    return f'<path d="{d}" transform="translate({fmt(x)} {fmt(y)}) rotate({rot}) scale({r/48:.3f})" {extra}/>'
def word(font, txt, size, cy, maxw, tr=0.0, x=320):
    if measure(font, txt, size, tr) > maxw: size *= maxw / measure(font, txt, size, tr)
    lo, hi = H._bounds(font, txt, size, 0, 0, 0); y = cy - (lo + hi) / 2
    d, w, _ = text(font, txt, size, x, y, track=tr, anchor="middle")
    return d, w, y + lo, y + hi, size, y
def letters(font, txt, size, y, tr):
    x = 320 - measure(font, txt, size, tr) / 2
    for i, ch in enumerate(txt):
        yield i, ch, x, text(font, ch, size, x, y)[0]; x += L.adv(font, ch, size) + tr * size

# C. Neon tubes, sister signs to the Drinking logo.
def neon(k):
    g = "n" + k[0]; W1, G1, I1 = {"trivia": ("#ffc21a", "#ff4fa3", "#4fd8ff"), "board": ("#2ee67a", "#ffb02e", "#ff4fa3"), "card": ("#ff2b45", "#4fd8ff", "#ffc21a")}[k]
    d, w, lo, hi, s, _ = word("unb9", WORDS[k], 128, 140, 540, .02)
    d2, w2, *_ = word("unb9", "GAMES", 84, 256, 370, .08, x=290); ix = 290 + w2 / 2 + 50
    def tube(p, c, f, cls, wd=7): return f'<g class="{cls}"><g filter="url(#{g}-{f})" fill="none" stroke="{c}" stroke-width="{wd}" stroke-linejoin="round">{p}</g><g fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="{wd*.32:.1f}" stroke-linejoin="round">{p}</g></g>'
    P = lambda d: f'<path d="{d}"/>'
    css = """
.a { animation: hum 3s ease-in-out infinite; } @keyframes hum { 0%,100% { opacity: 1; } 50% { opacity: .85; } }
.b { animation: fl 4.4s linear infinite; } @keyframes fl { 0%,18%,22%,24%,62%,64%,100% { opacity: 1; } 20%,23%,63% { opacity: .25; } }
.c { animation: sw 3.4s ease-in-out infinite; } @keyframes sw { 0%,70%,100% { transform: none; } 76% { transform: rotate(-10deg); } 86% { transform: rotate(7deg); } }
"""
    return svg(k, glow(g+"-1", 8, W1, 3) + glow(g+"-2", 8, G1, 3) + glow(g+"-3", 6, I1, 2), css,
               tube(P(d), W1, 1, "a") + tube(P(d2), G1, 2, "b", 6) + tube(icon(k, ix, 256, 38, 0, 'vector-effect="non-scaling-stroke"'), I1, 3, "c", 5))

# D. Roadside sign: coloured panel, gold rim, chasing bulbs, script name, icon in a disc on top.
def roadside(k):
    g = "r" + k[0]; c1, c2 = {"trivia": ("#2a6fe0", "#0c2b78"), "board": ("#1f9a58", "#07452a"), "card": ("#e0233a", "#7d0717")}[k]
    x0, y0, w, h, r = 62, 88, 516, 214, 60
    pts = []
    for cx, cy, a0 in [(x0+w-r, y0+r, -90), (x0+w-r, y0+h-r, 0), (x0+r, y0+h-r, 90), (x0+r, y0+r, 180)]:
        pts += [(cx + (r-13)*math.cos(math.radians(a0+t)), cy + (r-13)*math.sin(math.radians(a0+t))) for t in range(0, 91, 6)]
    bulbs = "".join(f'<circle class="b{i%3}" cx="{fmt(x)}" cy="{fmt(y)}" r="5.2" fill="#ffe08a"/>' for i, (x, y) in enumerate(H._even(pts, 57)))
    d, *_ = word("paci", WORDS[k].title(), 116, 184, 400)
    d2, *_ = word("out8", "GAMES", 34, 262, 400, .5)
    defs = lin(g+"-g", GOLD) + lin(g+"-p", [(0, c1, None), (1, c2, None)]) + glow(g+"-b", 3.5, "#ffb92e", 2) + shadow(g+"-s", 5, 4, .6) + glow(g+"-w", 5, "#fff3c8", 1)
    css = """
.b0,.b1,.b2 { animation: ch .9s steps(1) infinite; } .b1 { animation-delay: .3s; } .b2 { animation-delay: .6s; }
@keyframes ch { 0% { opacity: 1; } 33% { opacity: .3; } }
.i { animation: sp 5s ease-in-out infinite; } @keyframes sp { 0%,20%,100% { transform: scaleX(1); } 10% { transform: scaleX(-1); } }
"""
    return svg(k, defs, css, f'''<g filter="url(#{g}-s)"><rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="{r}" fill="url(#{g}-p)" stroke="url(#{g}-g)" stroke-width="9"/></g><g filter="url(#{g}-b)">{bulbs}</g>
<g filter="url(#{g}-w)"><path d="{d}" fill="#fffaf0"/></g><path d="{d2}" fill="#ffd970"/>
<g filter="url(#{g}-s)"><circle cx="320" cy="76" r="45" fill="{INK}" stroke="url(#{g}-g)" stroke-width="7"/><g class="i">{icon(k, 320, 76, 26, 0, f'fill="url(#{g}-g)"')}</g></g>''')

# E. Seventies stripes: fat italic lettering with rings of colour round it.
def stripes(k):
    g = "s" + k[0]; cols = {"trivia": ["#4b1d73", "#c2307c", "#f2743a", "#ffc53d"], "board": ["#0b4a4f", "#14877a", "#8fbf3f", "#ffd34d"], "card": ["#5a0f22", "#c21f33", "#f0672e", "#ffb93d"]}[k]
    d, *_ = word("shrik", WORDS[k].title(), 190, 142, 470)
    rings = "".join(f'<path class="g{i}" d="{d}" fill="{c}" stroke="{c}" stroke-width="{sw}" stroke-linejoin="round"/>' for i, (c, sw) in enumerate(zip(cols, (68, 50, 32, 14))))
    d2, *_ = word("right", "GAMES", 60, 298, 330, .22)
    css = "".join(f".g{i} {{ animation: gr 3.6s ease-in-out infinite {-.3*(3-i):.1f}s; }}" for i in range(3)) + "@keyframes gr { 0%,100% { transform: none; } 50% { transform: scale(1.018,1.035); } }"
    return svg(k, shadow(g+"-s", 5, 4, .55), css, f'<g filter="url(#{g}-s)">{rings}<path d="{d}" fill="#fff6e0"/><path d="{d2}" fill="{cols[3]}"/></g>')

# F. Big 3D blocks: chunky letters with real depth, icon tumbling beside them.
def blocks(k):
    g = "b" + k[0]; hi, lo_, side = {"trivia": ("#ffe14d", "#ff9a1f", "#8a2be2"), "board": ("#7dffb0", "#12b866", "#0a4fa8"), "card": ("#ff8a8a", "#ee1c36", "#3a0a5e")}[k]
    txt = WORDS[k]; s = 170; tr = .03; s *= min(1, 500 / measure("bungee", txt, s, tr)); y = 146 + s * .36; out = ""
    for i, ch, x, d in letters("bungee", txt, s, y, tr):
        dy = -8 if i % 2 else 6; rot = (-5, 4)[i % 2]; cx = x + L.adv("bungee", ch, s) / 2
        depth = "".join(f'<path d="{d}" transform="translate({n*.8:.1f} {n})"/>' for n in range(20, 0, -2))
        out += (f'<g transform="translate(-8 {dy}) rotate({rot} {fmt(cx)} 146)"><g class="h" style="animation-delay:{i*.14:.2f}s"><g fill="{side}" stroke="{side}" stroke-width="7" stroke-linejoin="round">{depth}</g>'
                f'<path d="{d}" fill="url(#{g}-f)" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/></g></g>')
    d2, w2, *_ = word("bungee", "GAMES", 56, 284, 300, .12)
    dep2 = "".join(f'<path d="{d2}" transform="translate({n*.8:.1f} {n})"/>' for n in range(8, 0, -2))
    ic = "".join(f'<g class="h" style="animation-delay:{t}s">{icon(k, x, 283, 28, r, f"""fill="{hi}" stroke="{side}" stroke-width="8" paint-order="stroke" stroke-linejoin="round" """)}</g>' for x, r, t in [(320 - w2/2 - 48, -14, .9), (320 + w2/2 + 48, 14, 1.1)])
    css = ".h { animation: hp 4s ease-in-out infinite; } @keyframes hp { 0%,20%,100% { transform: none; } 8% { transform: translateY(-14px) scale(1.04); } 14% { transform: translateY(2px); } }"
    return svg(k, lin(g+"-f", [(0, hi, None), (1, lo_, None)]) + shadow(g+"-s", 6, 5, .6), css,
               f'<g filter="url(#{g}-s)">{out}<g fill="{side}">{dep2}</g><path d="{d2}" fill="#fff"/>{ic}</g>')

# G. Chip badge: one big casino chip, the name on a ribbon across it.
def badge(k):
    g = "c" + k[0]; c = {"trivia": "#5b2bb0", "board": "#1a7a45", "card": "#c0142c"}[k]
    cx, cy, R = 320, 178, 156; n = 12; circ = 2 * math.pi * (R - 14)
    d, w, lo, hi, *_ = word("mont9", WORDS[k], 104, 196, 440, .03)
    d2, *_ = word("out8", "GAMES", 24, 267, 132, .24)
    rb = f"M46,146 H594 L570,196 L594,246 H46 L70,196Z"
    sd, sb = shine(g, d)
    defs = lin(g+"-g", GOLD, 0, 140, 0, 250, True) + lin(g+"-w", GOLD, 0, lo, 0, hi, True) + shadow(g+"-s", 5, 5, .65) + sd + \
        f'<radialGradient id="{g}-h" cx=".35" cy=".22" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>'
    css = SHINE + ".e { animation: ro 24s linear infinite; } @keyframes ro { to { transform: rotate(360deg); } }"
    return svg(k, defs, css, f'''<g filter="url(#{g}-s)"><circle cx="{cx}" cy="{cy}" r="{R}" fill="{c}"/>
<g class="e"><circle cx="{cx}" cy="{cy}" r="{R}" fill="{c}"/><circle cx="{cx}" cy="{cy}" r="{R-14}" fill="none" stroke="{IVORY}" stroke-width="28" stroke-dasharray="{fmt(circ/n/2)} {fmt(circ/n/2)}"/></g>
<circle cx="{cx}" cy="{cy}" r="{R-34}" fill="{c}" stroke="#e2c07f" stroke-width="3"/><circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#{g}-h)"/></g>
{icon(k, cx, 101, 34, 0, f'fill="{IVORY}"')}<path d="{d2}" fill="{IVORY}"/>
<g filter="url(#{g}-s)"><path d="{rb}" fill="{INK}" stroke="url(#{g}-g)" stroke-width="6" stroke-linejoin="round"/><path d="{d}" fill="url(#{g}-w)"/></g>{sb}''')

# H. Marker: the Party lettering Kevin picked, with a colour set for each section.
def marker(k, title=None):
    g = "m" + k[0]; stops, gl, cols = {"trivia": (("#8b5cff", "#ff4fd8", "#4fd8ff"), "#b05cff", ("#ff4fd8", "#4fd8ff", "#ffd23d")),
        "board": (("#22e38a", "#2fd0ff", "#4a7bff"), "#22c8b0", ("#ffd23d", "#2fd0ff", "#22e38a")), "card": (("#ff3b5c", "#ff7a2e", "#ffd23d"), "#ff5a3a", ("#ff3b5c", "#ffd23d", "#fff"))}[k]
    s = 168; tr = .02; s *= min(1, 480 / measure("pmarker", WORDS[k], s, tr)); lo, hi = H._bounds("pmarker", WORDS[k], s, 0, 0, 0)
    out = "".join(f'<path class="bob" style="animation-delay:{i*.12:.2f}s" d="{d}"/>' for i, ch, x, d in letters("pmarker", WORDS[k], s, 148 - (lo + hi) / 2, tr))
    ic = "".join(f'<g class="fl" style="animation-delay:{-i*.7:.1f}s">{icon(k, x, y, r, a, f"""fill="none" stroke="{cols[i%3]}" stroke-width="{8 if r > 20 else 10}" stroke-linejoin="round" """)}</g>'
                 for i, (x, y, r, a) in enumerate([(44, 92, 27, -18), (598, 104, 29, 16), (92, 276, 24, 14), (548, 280, 25, -14), (210, 38, 17, -10), (452, 34, 18, 18)]))
    d2, *_ = word("pmarker", "GAMES", 66, 284, 330, .16)
    css = """
.bob { animation: bob 1.4s ease-in-out infinite; } @keyframes bob { 0%,100% { transform: none; } 30% { transform: translateY(-9px) rotate(-3deg); } 60% { transform: translateY(2px) rotate(2deg); } }
.fl { animation: fl 4.5s ease-in-out infinite; } @keyframes fl { 0%,100% { transform: none; } 50% { transform: translateY(-10px) rotate(14deg); } }
"""
    defs = lin(g+"-c", list(zip((0, .5, 1), stops, (None,)*3)), 70, 0, 570, 0, True) + shadow(g+"-s", 7, 6, .7) + glow(g+"-g", 10, gl, 1)
    return svg(title or k, defs, css, f'{ic}<g filter="url(#{g}-s)"><g transform="rotate(-4 320 150)" fill="url(#{g}-c)" stroke="#fff" stroke-width="3" paint-order="stroke" filter="url(#{g}-g)">{out}</g><path d="{d2}" fill="#fff"/></g>')

STYLES = {"C-neon": neon, "D-roadside": roadside, "E-stripes": stripes, "F-blocks": blocks, "G-chip": badge, "H-marker": marker}
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, fn in STYLES.items():
        for i, k in enumerate(WORDS): open(os.path.join(out, f"{n}-{i+1}-{k}.svg"), "w").write(fn(k))
    print("wrote", len(STYLES) * 3)
