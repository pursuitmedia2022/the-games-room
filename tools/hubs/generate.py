"""The Games Room hub logos (Party Games, Classic Games, Drinking Games) as self-contained animated SVGs.

Same approach and helpers as tools/logos/generate.py (text turned into paths, CSS animation inside the SVG).
Extra fonts (SIL Open Font Licence) from Fontsource 5.3.0: limelight, monoton, yellowtail.
  FONT_DIR=fonts/x python3 tools/hubs/generate.py site/brand/hubs
"""
import os, sys, random, math
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "logos"))
import generate as L
from generate import text, lin, glow, shadow, svg, star, fmt, GOLD, measure

L.FILES["lime"] = ("limelight", "limelight-latin-400-normal.woff")
L.FILES["mono"] = ("monoton", "monoton-latin-400-normal.woff")
L.FILES["tail"] = ("yellowtail", "yellowtail-latin-400-normal.woff")
L.FILES["cinzel"] = ("cinzel", "cinzel-latin-700-normal.woff")
L.FILES["bodoni"] = ("bodoni-moda", "bodoni-moda-latin-700-normal.woff")
L.FILES["italiana"] = ("italiana", "italiana-latin-400-normal.woff")
L.FILES["marcellus"] = ("marcellus", "marcellus-latin-400-normal.woff")
L.FILES["jos7"] = ("josefin-sans", "josefin-sans-latin-700-normal.woff")
L.FILES["mont9"] = ("montserrat", "montserrat-latin-900-normal.woff")
L.FILES["mont8"] = ("montserrat", "montserrat-latin-800-normal.woff")

L.FILES["zilla7"] = ("zilla-slab", "zilla-slab-latin-700-normal.woff")

HUBS = {}
def hub(fn): HUBS[fn.__name__.replace("_", "-")] = fn; return fn

# Suit shapes, centred on (x, y), r = half height.
def heart(x, y, r):
    return (f"M{fmt(x)},{fmt(y+r)} C{fmt(x-r*1.5)},{fmt(y-r*.1)} {fmt(x-r*.9)},{fmt(y-r*1.25)} {fmt(x)},{fmt(y-r*.45)} "
            f"C{fmt(x+r*.9)},{fmt(y-r*1.25)} {fmt(x+r*1.5)},{fmt(y-r*.1)} {fmt(x)},{fmt(y+r)}Z")
def spade(x, y, r):
    top = (f"M{fmt(x)},{fmt(y-r)} C{fmt(x+r*1.5)},{fmt(y)} {fmt(x+r*.9)},{fmt(y+r*.95)} {fmt(x)},{fmt(y+r*.35)} "
           f"C{fmt(x-r*.9)},{fmt(y+r*.95)} {fmt(x-r*1.5)},{fmt(y)} {fmt(x)},{fmt(y-r)}Z")
    stem = f"M{fmt(x)},{fmt(y+r*.2)} L{fmt(x+r*.32)},{fmt(y+r)} L{fmt(x-r*.32)},{fmt(y+r)}Z"
    return top + " " + stem
def diamond(x, y, r):
    return f"M{fmt(x)},{fmt(y-r)} Q{fmt(x+r*.25)},{fmt(y-r*.25)} {fmt(x+r*.72)},{fmt(y)} Q{fmt(x+r*.25)},{fmt(y+r*.25)} {fmt(x)},{fmt(y+r)} Q{fmt(x-r*.25)},{fmt(y+r*.25)} {fmt(x-r*.72)},{fmt(y)} Q{fmt(x-r*.25)},{fmt(y-r*.25)} {fmt(x)},{fmt(y-r)}Z"
def circle(cx, cy, rr):
    return f"M{fmt(cx-rr)},{fmt(cy)} a{fmt(rr)},{fmt(rr)} 0 1,0 {fmt(rr*2)},0 a{fmt(rr)},{fmt(rr)} 0 1,0 {fmt(-rr*2)},0Z"
def club(x, y, r):
    c = r * .42
    return " ".join([circle(x, y - r * .5, c), circle(x - r * .5, y + r * .12, c), circle(x + r * .5, y + r * .12, c),
                     f"M{fmt(x)},{fmt(y-r*.1)} L{fmt(x-r*.32)},{fmt(y+r)} L{fmt(x+r*.32)},{fmt(y+r)}Z"])

# 1. Party Games: bouncing candy-gradient PARTY, gold GAMES, falling confetti.
# party_logo(font, ...) lets the PARTY lettering be swapped (font options for Kevin, 2026-12-08).
def _bounds(font, txt, size, x, y, track):
    from fontTools.pens.boundsPen import BoundsPen
    f = L.FONTS[font]; gs = f.getGlyphSet(); s = size / f["head"].unitsPerEm; cm = f.getBestCmap()
    lo, hi = 1e9, -1e9
    for ch in txt:
        bp = BoundsPen(gs); gs[cm[ord(ch)]].draw(bp)
        if bp.bounds: lo = min(lo, y - bp.bounds[3] * s); hi = max(hi, y - bp.bounds[1] * s)
    return lo, hi

CANDY = [(0, "#ff4fa3", None), (.5, "#ff7a3d", None), (1, "#ffd23d", None)]
def party_logo(font="unb9", size=116, tr=.02, maxw=None, tilt=0, mid=None, title="Party Games",
               fill=CANDY, vertical=False, stroke="#fff", sw=3, glowc="#ff5a8a", gloss=False, letter_fills=None):
    """fill = gradient stops, left to right (or top to bottom of the letters when vertical, for metallic looks).
    gloss = a soft white highlight over the top half of each letter (metal sheen over a colour fill)."""
    g = "pg"
    word = "PARTY"
    if maxw and measure(font, word, size, tr) > maxw: size *= maxw / measure(font, word, size, tr)
    total = measure(font, word, size, tr); x = 320 - total / 2; base = 196
    if mid is not None:  # centre the letters' ink on y=mid (fonts differ a lot in cap height)
        lo, hi = _bounds(font, word, size, x, base, tr); base += mid - (lo + hi) / 2
    lo, hi = _bounds(font, word, size, x, base, tr)
    letters = []
    for i, ch in enumerate(word):
        d, w, _ = text(font, ch, size, x, base)
        sheen = f'<path d="{d}" fill="url(#{g}-gloss)" stroke="none"/>' if gloss else ""
        lf = f' fill="{letter_fills[i % len(letter_fills)]}"' if letter_fills else ""
        letters.append(f'<g class="bob" style="animation-delay:{i*.12:.2f}s"><path d="{d}"{lf}/>{sheen}</g>' if gloss else
                       f'<path class="bob" style="animation-delay:{i*.12:.2f}s" d="{d}"{lf}/>'); x += L.adv(font, ch, size) + tr * size
    d2, _, _ = text("out8", "GAMES", 62, 320, 284, track=.42, anchor="middle")
    defs = (lin(f"{g}-candy", fill, 0, lo, 0, hi, True) if vertical else lin(f"{g}-candy", fill, 60, 0, 580, 0, True)) + \
        lin(f"{g}-gold", GOLD, 0, 236, 0, 286, True) + shadow(f"{g}-sh", 7, 6, .75) + glow(f"{g}-gl", 10, glowc, 1)
    if gloss: defs += lin(f"{g}-gloss", [(0, "#fff", .85), (.42, "#fff", .25), (.5, "#fff", 0), (1, "#fff", 0)], 0, lo, 0, hi, True)
    rnd = random.Random(7); conf = []
    cols = ["#ff4fa3", "#4fd8ff", "#ffd23d", "#8dff7a", "#b98cff", "#ff7a3d", "#fff"]
    for i in range(46):
        cx, cy = rnd.uniform(20, 620), rnd.uniform(-40, 0); c = rnd.choice(cols)
        dur, delay = rnd.uniform(3.2, 5.5), -rnd.uniform(0, 5.5)
        shape = (f'<rect x="{fmt(cx)}" y="{fmt(cy)}" width="{fmt(rnd.uniform(6,11))}" height="{fmt(rnd.uniform(3,6))}" rx="1" fill="{c}"/>'
                 if rnd.random() < .7 else f'<circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(rnd.uniform(2.5,4))}" fill="{c}"/>')
        conf.append(f'<g class="fall" style="animation-duration:{dur:.2f}s;animation-delay:{delay:.2f}s;--sway:{rnd.uniform(-40,40):.0f}px">'
                    f'<g class="spin" style="animation-duration:{rnd.uniform(.8,1.8):.2f}s">{shape}</g></g>')
    css = """
.bob { animation: bob 1.4s ease-in-out infinite; }
@keyframes bob { 0%,100% { transform: translateY(0) rotate(0deg); } 30% { transform: translateY(-10px) rotate(-3deg); } 60% { transform: translateY(2px) rotate(2deg); } }
.fall { animation-name: fall; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes fall { from { transform: translate(0, 0); opacity: 1; } 85% { opacity: 1; } to { transform: translate(var(--sway), 400px); opacity: 0; } }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
"""
    o, c = (f'<g transform="rotate({tilt} 320 160)">', '</g>') if tilt else ("", "")
    body = f'''<g opacity=".95">{"".join(conf[:23])}</g>
<g filter="url(#{g}-sh)">{o}<g fill="url(#{g}-candy)" stroke="{stroke}" stroke-width="{sw}" paint-order="stroke" filter="url(#{g}-gl)">{"".join(letters)}</g>{c}
<path d="{d2}" fill="url(#{g}-gold)"/></g>
<g>{"".join(conf[23:])}</g>'''
    return svg(title, defs, css, body)

# Live since 2026-12-08 (Kevin picked font 1 + colour "Ultraviolet" from tools/hubs/party_fonts.py).
L.FILES["pmarker"] = ("permanent-marker", "permanent-marker-latin-400-normal.woff")
def party_games():  # retired 2026-12-23, see trivia_games()
    lo, hi = _bounds("unb9", "PARTY", 116, 0, 196, .02)
    return party_logo("pmarker", 150, .02, maxw=480, tilt=-4, mid=(lo + hi) / 2 - 8,
                      fill=[(0, "#8b5cff", None), (.5, "#ff4fd8", None), (1, "#4fd8ff", None)], glowc="#b05cff")

# 2. Classic Games: classy gold serif capitals, GAMES flanked by the four suits, a slow shine.
def classic_logo(font="marcellus", size=126, track=.05, word="CLASSIC", title="Classic Games"):
    g = "cg"
    d1, w1, _ = text(font, word, size, 320, 196, track=track, anchor="middle", maxw=560)
    d2, w2, _ = text("out8", "GAMES", 40, 320, 268, track=.5, anchor="middle")
    r = 13; gap = 46
    left = [(spade, "#f7f3ea"), (heart, "#e0122f")]; right = [(club, "#f7f3ea"), (diamond, "#e0122f")]
    xs = [320 - w2 / 2 - gap - 40, 320 - w2 / 2 - gap, 320 + w2 / 2 + gap - 4, 320 + w2 / 2 + gap + 36]
    suits = left + right
    suit_svg = "".join(f'<g class="suit" style="animation-delay:{i*.35:.2f}s" fill="{c}">' + "".join(f'<path d="M{p}"/>' for p in fn(x, 254, r).split("M") if p.strip()) + '</g>' for i, ((fn, c), x) in enumerate(zip(suits, xs)))
    defs = lin(f"{g}-gold", GOLD, 0, 96, 0, 200, True) + shadow(f"{g}-sh", 5, 4, .6) + \
        lin(f"{g}-shine", [(0, "#fff", 0), (.5, "#fff", .9), (1, "#fff", 0)], 0, 0, 1, 0) + f'<clipPath id="{g}-clip"><path d="{d1}"/></clipPath>'
    css = """
.shine { animation: shine 5s ease-in-out infinite; }
@keyframes shine { 0% { transform: translateX(-200px) skewX(-20deg); } 40%,100% { transform: translateX(760px) skewX(-20deg); } }
.suit { animation: pop 2.8s ease-in-out infinite; }
@keyframes pop { 0%,60%,100% { transform: scale(1); } 70% { transform: scale(1.3) rotate(-8deg); } 80% { transform: scale(1); } }
"""
    body = f'''<g filter="url(#{g}-sh)"><path d="{d1}" fill="url(#{g}-gold)"/><path d="{d2}" fill="#f7f3ea"/>{suit_svg}</g>
<g clip-path="url(#{g}-clip)"><rect class="shine" x="0" y="80" width="70" height="140" fill="url(#{g}-shine)" opacity=".75"/></g>'''
    return svg(title, defs, css, body)

@hub
def board_games():
    """Kevin 2026-12-23: BOARD in tossed white letter tiles, GAMES under it in gold Josefin Sans (white-tile concept B)."""
    g, s = "bd", 114
    points = {"B": 4, "O": 1, "A": 1, "R": 2, "D": 3}
    tiles = []
    for i, (ch, dy, rot) in enumerate(zip("BOARD", [8, -6, 10, -8, 6], [-5, 3, -2, 4, -4])):
        letter = text("zilla7", ch, s * .8, s * .46, s * .76, anchor="middle")[0]
        point = text("zilla7", str(points[ch]), s * .2, s * .85, s * .9, anchor="middle")[0]
        tiles.append(f'''<g transform="translate({18 + i * 122} {66 + dy}) rotate({rot} {s / 2} {s / 2})"><g class="tile" style="animation-delay:{i * .14:.2f}s" filter="url(#{g}-sh)">
<rect y="8.5" width="{s}" height="{s}" rx="13.7" fill="#a9a496"/><rect width="{s}" height="{s}" rx="13.7" fill="url(#{g}-face)"/>
<rect x="1.5" y="1.5" width="{s - 3}" height="{s - 3}" rx="12" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/><path d="{letter} {point}" fill="#17130f"/></g></g>''')
    word = text("jos7", "GAMES", 62, 320, 290, track=17 / 62, anchor="middle")[0]
    defs = lin(f"{g}-face", [(0, "#ffffff", None), (1, "#ece8dd", None)], 0, 0, .2, 1) + \
        lin(f"{g}-gold", [(0, "#fff3c8", None), (.35, "#f2cf76", None), (.6, "#d9a640", None), (1, "#efc562", None)]) + shadow(f"{g}-sh", 5, 4, .6)
    css = """
.tile { animation: hop 6s ease-in-out infinite; }
@keyframes hop { 0%,10%,100% { transform: translateY(0); } 5% { transform: translateY(-9px); } }
"""
    body = f'''<g transform="translate(320 180) scale(.94) translate(-320 -180)">{"".join(tiles)}
<path d="{word}" fill="url(#{g}-gold)" filter="url(#{g}-sh)"/></g>'''
    return svg("Board Games", defs, css, body)

@hub
def card_games():  # Kevin 2026-12-26: Card & Dice in light bulbs, over a big neon suit that keeps changing
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "card-logo"))
    import bulbs  # needs FONT_DIR with mr-dafoe (woff2) and pip skia-pathops
    return bulbs.giant()

@hub
def trivia_games():  # Kevin 2026-12-26: two overlapping chat boxes with confetti raining down ("Confetti Rain")
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "trivia-logo"))
    import action  # needs FONT_DIR with baloo-2 (woff2)
    return action.rain()

# 3. Drinking Games: neon tube capitals in the Picture This style (amber and teal), cocktail glass beside the S.
@hub
def drinking_games():
    g = "dg"
    d1, w1, _ = text("unb9", "DRINKING", 84, 320, 182, anchor="middle", maxw=560)
    d2, w2, _ = text("unb9", "GAMES", 104, 300, 280, track=.1, anchor="middle", maxw=420)
    defs = glow(f"{g}-am", 8, "#b45cff", 3) + glow(f"{g}-tl", 8, "#4fd8ff", 3) + glow(f"{g}-pk", 6, "#ff4fa3", 2)
    def neon(d, core, tube, f, cls):
        return f'<g class="{cls}"><path d="{d}" fill="none" stroke="{tube}" stroke-width="7" stroke-linejoin="round" filter="url(#{g}-{f})"/><path d="{d}" fill="none" stroke="{core}" stroke-width="2.2" stroke-linejoin="round"/></g>'
    k = .7  # cocktail scale
    gx = 300 + w2 / 2 + 42; gy = 280 - 72 * k  # coupe glass sits just right of the S, standing on the GAMES baseline
    glass = f"M{fmt(gx-30*k)},{fmt(gy)} Q{fmt(gx)},{fmt(gy+44*k)} {fmt(gx+30*k)},{fmt(gy)} M{fmt(gx-30*k)},{fmt(gy)} H{fmt(gx+30*k)} M{fmt(gx)},{fmt(gy+22*k)} V{fmt(gy+70*k)} M{fmt(gx-18*k)},{fmt(gy+72*k)} H{fmt(gx+18*k)}"
    olive = f"M{fmt(gx+6*k)},{fmt(gy-18*k)} L{fmt(gx+19*k)},{fmt(gy+10*k)}"
    bubbles = "".join(f'<circle class="bub" style="animation-delay:{i*.55:.2f}s" cx="{fmt(gx-9+i*5)}" cy="{fmt(gy+9)}" r="{1.6+(i%2)*.8}" fill="none" stroke="#fff3d6" stroke-width="1.4"/>' for i in range(4))
    css = """
.b1 { animation: hum 3s ease-in-out infinite; }
.t1 { animation: flick 4.2s linear infinite; }
@keyframes hum { 0%,100% { opacity: 1; } 50% { opacity: .86; } }
@keyframes flick { 0%,18%,22%,24%,62%,64%,100% { opacity: 1; } 20%,23%,63% { opacity: .25; } }
.bub { animation: rise 2.6s ease-in infinite; opacity: 0; }
@keyframes rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-34px); opacity: 0; } }
.glass { animation: clink 3.4s ease-in-out infinite; transform-origin: 50% 100%; }
@keyframes clink { 0%,70%,100% { transform: rotate(0); } 76% { transform: rotate(-9deg); } 84% { transform: rotate(5deg); } 90% { transform: rotate(0); } }
"""
    body = f'''{neon(d1, "#f6e9ff", "#b45cff", "am", "b1")}
{neon(d2, "#e6fbff", "#4fd8ff", "tl", "t1")}
<g class="glass">{neon(glass + " " + olive, "#ffe3f1", "#ff4fa3", "pk", "")}<circle cx="{fmt(gx+19*k)}" cy="{fmt(gy+10*k)}" r="3.6" fill="none" stroke="#8dff7a" stroke-width="2.2"/>{bubbles}</g>'''
    return svg("Drinking Games", defs, css, body)

# 4. Casino Games (Kevin 2026-12-05, black and gold): our own take on a desert-town welcome sign. CASINO in round lit discs
# sitting on the sign's top edge, GAMES in gold inside, chasing bulbs round the outline. Earlier roulette-wheel
# version: casino_games_wheel().
def _qpts(p0, c, p1, n):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*c[0] + t*t*p1[0], (1-t)**2*p0[1] + 2*(1-t)*t*c[1] + t*t*p1[1]) for t in [i/n for i in range(n)]]
def _even(pts, n):
    """n points spread evenly along a closed polyline."""
    segs = [(pts[i], pts[(i+1) % len(pts)]) for i in range(len(pts))]
    lens = [math.dist(a, b) for a, b in segs]; total = sum(lens); out = []; k = 0; acc = 0
    for i in range(n):
        d = i * total / n
        while acc + lens[k] < d: acc += lens[k]; k += 1
        (ax, ay), (bx, by) = segs[k]; t = (d - acc) / lens[k] if lens[k] else 0
        out.append((ax + (bx-ax)*t, ay + (by-ay)*t))
    return out

def casino_games_sign():
    g = "cs"
    # A wide diamond like the classic welcome sign: points left and right, a shallow peak top and bottom,
    # gently bowed edges and rounded corners (a thick round-joined gold stroke).
    # Ends are rounded like the real sign: the edges stop short of the side points and a curve joins them.
    Tp, Bp = (320, 96), (320, 304)
    # Ends: a smooth round cap (cubic, tangent to the edges) so the side points read as fully curved.
    Lt, Lb, Rt, Rb = (118, 158), (118, 242), (522, 158), (522, 242)
    cTL, cTR, cBR, cBL = (200, 122), (440, 122), (440, 278), (200, 278)
    def cap(a, ctrl_a, b, ctrl_b, k=88):  # controls continue each edge's direction past its end point
        def ext(p, c):
            dx, dy = p[0]-c[0], p[1]-c[1]; n = math.hypot(dx, dy); return (p[0]+k*dx/n, p[1]+k*dy/n)
        return ext(a, ctrl_a), ext(b, ctrl_b)
    l1, l2 = cap(Lb, cBL, Lt, cTL); r1, r2 = cap(Rt, cTR, Rb, cBR)
    F = lambda p: f"{fmt(p[0])},{fmt(p[1])}"
    body = (f"M{F(Lt)} Q{F(cTL)} {F(Tp)} Q{F(cTR)} {F(Rt)} C{F(r1)} {F(r2)} {F(Rb)} "
            f"Q{F(cBR)} {F(Bp)} Q{F(cBL)} {F(Lb)} C{F(l1)} {F(l2)} {F(Lt)} Z")
    def _cpts(p0, c1, c2, p1, n):
        return [tuple((1-t)**3*p0[j] + 3*(1-t)**2*t*c1[j] + 3*(1-t)*t*t*c2[j] + t**3*p1[j] for j in (0, 1)) for t in [i/n for i in range(n)]]
    pts = _qpts(Lt, cTL, Tp, 50) + _qpts(Tp, cTR, Rt, 50) + _cpts(Rt, r1, r2, Rb, 30) + _qpts(Rb, cBR, Bp, 50) + _qpts(Bp, cBL, Lb, 50) + _cpts(Lb, l1, l2, Lt, 30)
    def out_(x, y, d=15):  # push a point outward from the sign's centre so the lights sit outside the gold rim
        dx, dy = x - 320, (y - 200) * 2.6; n = math.hypot(dx, dy) or 1
        return x + d * dx / n, y + d * dy / n
    COLS = ["#ffd34d", "#ff3b3b"]
    bulbs = "".join(f'<circle class="bl{i%3}" cx="{fmt(x)}" cy="{fmt(y)}" r="5" fill="{COLS[i%2]}"/>' for i, (x, y) in enumerate(out_(*p) for p in _even(pts, 64)))
    discs = ""
    for i, ch in enumerate("CASINO"):
        cx = 320 + (i - 2.5) * 78; cy = 104
        d, w, _ = text("jos7", ch, 44, cx, cy + 15, anchor="middle")
        discs += f'<g class="d{i%3}"><circle cx="{fmt(cx)}" cy="{cy}" r="37" fill="url(#{g}-gold)"/><circle cx="{fmt(cx)}" cy="{cy}" r="30.5" fill="url(#{g}-red)"/><path d="{d}" fill="#f6dc9c"/></g>'
    dg, _, _ = text("mont9", "GAMES", 86, 320, 226, track=.03, anchor="middle", maxw=340)
    dr, _, _ = text("mont8", "THE GAMES ROOM", 14, 320, 254, track=.24, anchor="middle")
    defs = lin(f"{g}-gold", GOLD, 0, 60, 0, 320, True) + lin(f"{g}-gg", GOLD, 0, 162, 0, 228, True) + \
        f'<radialGradient id="{g}-red"><stop offset="0" stop-color="#d11a2a"/><stop offset="1" stop-color="#8a0c18"/></radialGradient>' + \
        glow(f"{g}-bl", 3.5, None, 2) + shadow(f"{g}-sh", 6, 6, .7)
    css = """
.bl0 { animation: chase .9s steps(1) infinite; } .bl1 { animation: chase .9s steps(1) infinite .3s; } .bl2 { animation: chase .9s steps(1) infinite .6s; }
@keyframes chase { 0% { opacity: 1; } 33% { opacity: .25; } }
.d0 { animation: lit 3.6s ease-in-out infinite; } .d1 { animation: lit 3.6s ease-in-out infinite 1.2s; } .d2 { animation: lit 3.6s ease-in-out infinite 2.4s; }
@keyframes lit { 0%,100% { opacity: 1; } 50% { opacity: .82; } }
.gm { animation: flick 5s linear infinite; }
@keyframes flick { 0%,100% { opacity: 1; } 50% { opacity: .9; } }
"""
    out = f'''<path d="{body}" fill="#0d0c0d" stroke="url(#{g}-gold)" stroke-width="16" stroke-linejoin="round" filter="url(#{g}-sh)"/>
<g filter="url(#{g}-bl)">{bulbs}</g>
<path class="gm" d="{dg}" fill="url(#{g}-gg)"/>
<path d="{dr}" fill="#e2c07f"/>
<g filter="url(#{g}-sh)">{discs}</g>'''
    return svg("Casino Games", defs, css, out)


# 4b. Casino Games, neon marquee (Kevin 2026-12-05, after the welcome sign took the diamond look): CASINO in red neon
# inside a teal box and a purple frame, red bulb rows either side, twinkling yellow and red neon stars, GAMES below.
L.FILES["mont4"] = ("montserrat", "montserrat-latin-400-normal.woff")
L.FILES["mont6"] = ("montserrat", "montserrat-latin-600-normal.woff")
def casino_games_neon():
    g = "cn"
    d1, w1, _ = text("mont4", "CASINO", 82, 320, 212, track=.04, anchor="middle", maxw=330)
    d2, w2, _ = text("mont6", "GAMES", 30, 320, 316, track=.34, anchor="middle")
    defs = (glow(f"{g}-rd", 7, "#ff2b3a", 3) + glow(f"{g}-pu", 6, "#a64dff", 3) + glow(f"{g}-tl", 6, "#2ee6d6", 3)
            + glow(f"{g}-ye", 5, "#ffe14d", 2) + glow(f"{g}-dt", 4, "#ff2b3a", 2))
    def neon(d, core, tube, f, cls="", w=6):
        return f'<g class="{cls}"><path d="{d}" fill="none" stroke="{tube}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" filter="url(#{g}-{f})"/><path d="{d}" fill="none" stroke="{core}" stroke-width="{w*.36:.1f}" stroke-linejoin="round" stroke-linecap="round"/></g>'
    def rrect(x, y, w, h, r):
        return f"M{x+r},{y} H{x+w-r} Q{x+w},{y} {x+w},{y+r} V{y+h-r} Q{x+w},{y+h} {x+w-r},{y+h} H{x+r} Q{x},{y+h} {x},{y+h-r} V{y+r} Q{x},{y} {x+r},{y}Z"
    def st(x, y, r):
        pts = []
        for k in range(10):
            a = -math.pi/2 + k*math.pi/5; rr = r if k % 2 == 0 else r*.45
            pts.append(f"{fmt(x+rr*math.cos(a))},{fmt(y+rr*math.sin(a))}")
        return "M" + " L".join(pts) + "Z"
    frame = neon(rrect(96, 126, 448, 140, 16), "#f1dcff", "#a64dff", "pu", "fr", 6)
    box = neon(rrect(116, 144, 408, 104, 10), "#d9fffb", "#2ee6d6", "tl", "bx", 5)
    word = neon(d1, "#ffe1e4", "#ff2b3a", "rd", "cs", 5)
    games = neon(d2, "#fff8cf", "#ffd23f", "ye", "gm", 3.4)
    stars = (neon(st(320, 84, 26), "#ffe1e4", "#ff2b3a", "rd", "s1", 4) + neon(st(268, 96, 19), "#fff8cf", "#ffd23f", "ye", "s2", 3.6)
             + neon(st(372, 96, 19), "#fff8cf", "#ffd23f", "ye", "s2", 3.6))
    dots = []
    for i in range(7):
        x = 64 + i * 26 if i < 4 else 0
    xs_l = [70, 98]; xs = []
    # bulb rows: a ring of dots round the frame, left and right of the stars
    ring = []
    for i in range(6): ring.append((66, 132 + i * 25.6))
    for i in range(6): ring.append((574, 132 + i * 25.6))
    for i in range(6): ring.append((84 + i * 26, 108)); ring.append((556 - i * 26, 108))
    for i in range(6): ring.append((84 + i * 26, 286)); ring.append((556 - i * 26, 286))
    for j, (x, y) in enumerate(ring):
        dots.append(f'<circle class="dt" style="animation-delay:{-(j % 3) * .3:.1f}s" cx="{fmt(x)}" cy="{fmt(y)}" r="5.2" fill="none" stroke="#ff2b3a" stroke-width="3.4" filter="url(#{g}-dt)"/>')
    css = """
.cs { animation: flick 4.6s linear infinite; }
@keyframes flick { 0%,30%,33%,35%,70%,72%,100% { opacity: 1; } 31%,34%,71% { opacity: .25; } }
.fr, .bx { animation: hum 3.2s ease-in-out infinite; }
.bx { animation-delay: -1.6s; }
@keyframes hum { 0%,100% { opacity: 1; } 50% { opacity: .82; } }
.dt { animation: chase .9s steps(1) infinite; }
@keyframes chase { 0% { opacity: 1; } 66% { opacity: .28; } }
.s1, .s2 { animation: twinkle 2.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.s2 { animation-delay: -1.2s; }
@keyframes twinkle { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .55; transform: scale(.9); } }
"""
    body = "".join(dots) + frame + box + word + stars + games
    return svg("Casino Games", defs, css, body)


# 4c. Casino Games, marquee bulbs (Kevin 2026-12-05): CASINO spelled in gold lightbulbs that twinkle, "Games" in a
# gold script swung across the bottom of it. Neon box version: casino_games_neon().
L.FILES["vibes"] = ("great-vibes", "great-vibes-latin-400-normal.woff")
L.FILES["allura"] = ("allura", "allura-latin-400-normal.woff")
L.FILES["paris"] = ("parisienne", "parisienne-latin-400-normal.woff")
def casino_games(script=None, word="CASINO", title="Casino Games", size=150, word2="GAMES"):
    script = script or os.environ.get("CASINO_SCRIPT", "tail")
    g = "cb"
    d1, w1, fs = text("mont9", word, size, 320, 218, track=.02, anchor="middle", maxw=560)
    d2, w2, _ = text("mont9", word2, fs, 320, 322, track=.02, anchor="middle", maxw=560)
    step = 11.5
    def bulbs(id_, r, cells):
        # checkerboard of bulbs: set A and set B flash in turn like marquee lights
        c = "".join(f'<circle cx="{step*(i+.5)}" cy="{step*(j+.5)}" r="{r}" fill="url(#{g}-bulb)"/>' for i, j in cells)
        return f'<pattern id="{g}-{id_}" width="{step*2}" height="{step*2}" patternUnits="userSpaceOnUse">{c}</pattern>' 
    defs = (f'<radialGradient id="{g}-bulb" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffd970"/><stop offset="1" stop-color="#b07a22"/></radialGradient>'
            + bulbs("p1", 4.5, [(0, 0), (1, 1)]) + bulbs("p2", 4.5, [(1, 0), (0, 1)]) + glow(f"{g}-gl", 6, "#ffb92e", 2)
            + lin(f"{g}-scr", [(0, "#fff3c4", None), (.45, "#f2c25a", None), (.7, "#a8742a", None), (1, "#f7d98a", None)], 0, 0, 0, 1)
            + shadow(f"{g}-sh", 4, 4, .7)
            + f'<clipPath id="{g}-clip"><path d="{d1}"/></clipPath><clipPath id="{g}-clip2"><path d="{d2}"/></clipPath>')
    def st(x, y, r):
        pts = []
        for k in range(10):
            a = -math.pi/2 + k*math.pi/5; rr = r if k % 2 == 0 else r*.45
            pts.append(f"{fmt(x+rr*math.cos(a))},{fmt(y+rr*math.sin(a))}")
        return "M" + " L".join(pts) + "Z"
    defs += glow(f"{g}-rd", 6, "#ff2b3a", 3) + glow(f"{g}-ye", 5, "#ffe14d", 2)
    def neon(d, core, tube, f, cls, w):
        return f'<g class="{cls}"><path d="{d}" fill="none" stroke="{tube}" stroke-width="{w}" stroke-linejoin="round" filter="url(#{g}-{f})"/><path d="{d}" fill="none" stroke="{core}" stroke-width="{w*.36:.1f}" stroke-linejoin="round"/></g>'
    SUITP = {"c": "M50,8 C62,8 70,17 70,28 C70,33 68,37 65,40 C68,38 72,37 76,37 C87,37 96,46 96,57 C96,68 87,77 76,77 C68,77 61,72 57,66 L62,92 H38 L43,66 C39,72 32,77 24,77 C13,77 4,68 4,57 C4,46 13,37 24,37 C28,37 32,38 35,40 C32,37 30,33 30,28 C30,17 38,8 50,8Z",
             "s": "M50,6 C90,40 96,62 78,74 C66,82 56,76 53,70 L60,94 H40 L47,70 C44,76 34,82 22,74 C4,62 10,40 50,6Z",
             "h": "M50,92 C10,62 4,36 22,22 C36,12 48,20 50,32 C52,20 64,12 78,22 C96,36 90,62 50,92Z",
             "d": "M50,6 Q66,34 88,50 Q66,66 50,94 Q34,66 12,50 Q34,34 50,6Z"}
    def suit_neon(k, x, cls):
        t = f'translate({x - 31},{30}) scale(.62)'
        return (f'<g transform="{t}"><g class="{cls}"><path d="{SUITP[k]}" fill="none" stroke="#ff2b3a" stroke-width="10" stroke-linejoin="round" filter="url(#{g}-rd)"/>'
                f'<path d="{SUITP[k]}" fill="none" stroke="#ffd6dc" stroke-width="3.6" stroke-linejoin="round"/></g></g>')
    stars = "".join(suit_neon(k, 206 + i * 76, f"s{1 + i % 2}\" style=\"animation-delay:{-i * .9:.1f}s") for i, k in enumerate("cshd"))
    css = """
.s1, .s2 { animation: nflick 3.6s linear infinite; }
@keyframes nflick { 0%,40%,43%,45%,80%,82%,100% { opacity: 1; } 41%,44%,81% { opacity: .2; } }
.fa { animation: flash .7s steps(1) infinite; }
.fb { animation: flash .7s steps(1) infinite; animation-delay: -.35s; }
@keyframes flash { 0% { opacity: 1; } 50% { opacity: .38; } }
.sweep { animation: sweep 3.4s ease-in-out infinite; }
@keyframes sweep { 0% { transform: translateX(-160px); } 60%,100% { transform: translateX(640px); } }
"""
    body = (f'<path d="{d1}" fill="#3a2608" opacity=".55"/>'
            f'<g filter="url(#{g}-gl)"><path class="fa" d="{d1}" fill="url(#{g}-p1)"/><path class="fb" d="{d1}" fill="url(#{g}-p2)"/></g>'
            f'<g clip-path="url(#{g}-clip)"><g class="sweep"><rect x="0" y="40" width="70" height="220" fill="#fff8d8" opacity=".45" transform="skewX(-20)"/></g></g>'
            f'<path d="{d2}" fill="#3a2608" opacity=".55"/><g filter="url(#{g}-gl)"><path class="fa" d="{d2}" fill="url(#{g}-p1)"/><path class="fb" d="{d2}" fill="url(#{g}-p2)"/></g>'
            f'<g clip-path="url(#{g}-clip2)"><g class="sweep" style="animation-delay:-1.7s"><rect x="0" y="180" width="70" height="200" fill="#fff8d8" opacity=".45" transform="skewX(-20)"/></g></g>'
            + stars)
    return svg(title, defs, css, body)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name, fn in HUBS.items():
        with open(os.path.join(out, f"{name}.svg"), "w") as fh: fh.write(fn())
    print("wrote", len(HUBS))
    if len(sys.argv) > 2:  # font options for Classic Games
        for f, sz, tr in [("cinzel", 120, .04), ("bodoni", 124, .03), ("italiana", 132, .06), ("marcellus", 126, .05)]:
            open(os.path.join(sys.argv[2], f"classic-{f}.svg"), "w").write(classic_logo(f, sz, tr))
