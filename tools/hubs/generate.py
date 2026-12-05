"""The Games Room hub logos (Party Games, Classic Games, Drinking Games) as self-contained animated SVGs.

Same approach and helpers as tools/logos/generate.py (text turned into paths, CSS animation inside the SVG).
Extra fonts (SIL Open Font Licence) from Fontsource 5.3.0: limelight, monoton, yellowtail.
  FONT_DIR=fonts/x python3 tools/hubs/generate.py site/brand/hubs
"""
import os, sys, random, math
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "logos"))
import generate as L
from generate import text, lin, glow, shadow, svg, star, fmt, GOLD, measure

L.FONTS["lime"] = L.F("limelight", "limelight-latin-400-normal.woff")
L.FONTS["mono"] = L.F("monoton", "monoton-latin-400-normal.woff")
L.FONTS["tail"] = L.F("yellowtail", "yellowtail-latin-400-normal.woff")
L.FONTS["cinzel"] = L.F("cinzel", "cinzel-latin-700-normal.woff")
L.FONTS["bodoni"] = L.F("bodoni-moda", "bodoni-moda-latin-700-normal.woff")
L.FONTS["italiana"] = L.F("italiana", "italiana-latin-400-normal.woff")
L.FONTS["marcellus"] = L.F("marcellus", "marcellus-latin-400-normal.woff")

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
@hub
def party_games():
    g = "pg"; size = 116; font = "unb9"
    word = "PARTY"; tr = .02
    total = measure(font, word, size, tr); x = 320 - total / 2; letters = []
    for i, ch in enumerate(word):
        d, w, _ = text(font, ch, size, x, 196)
        letters.append(f'<path class="bob" style="animation-delay:{i*.12:.2f}s" d="{d}"/>'); x += L.adv(font, ch, size) + tr * size
    d2, _, _ = text("out8", "GAMES", 62, 320, 284, track=.42, anchor="middle")
    defs = lin(f"{g}-candy", [(0, "#ff4fa3", None), (.5, "#ff7a3d", None), (1, "#ffd23d", None)], 60, 0, 580, 0, True) + \
        lin(f"{g}-gold", GOLD, 0, 236, 0, 286, True) + shadow(f"{g}-sh", 7, 6, .75) + glow(f"{g}-gl", 10, "#ff5a8a", 1)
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
    body = f'''<g opacity=".95">{"".join(conf[:23])}</g>
<g filter="url(#{g}-sh)"><g fill="url(#{g}-candy)" stroke="#fff" stroke-width="3" paint-order="stroke" filter="url(#{g}-gl)">{"".join(letters)}</g>
<path d="{d2}" fill="url(#{g}-gold)"/></g>
<g>{"".join(conf[23:])}</g>'''
    return svg("Party Games", defs, css, body)

# 2. Classic Games: classy gold serif capitals, GAMES flanked by the four suits, a slow shine.
def classic_logo(font="marcellus", size=126, track=.05):
    g = "cg"
    d1, w1, _ = text(font, "CLASSIC", size, 320, 196, track=track, anchor="middle", maxw=560)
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
    return svg("Classic Games", defs, css, body)

@hub
def classic_games(): return classic_logo()

# 3. Drinking Games: neon tube capitals in the Picture This style (amber and teal), cocktail glass beside the S.
@hub
def drinking_games():
    g = "dg"
    d1, w1, _ = text("unb9", "DRINKING", 84, 320, 182, anchor="middle", maxw=560)
    d2, w2, _ = text("unb9", "GAMES", 104, 300, 280, track=.1, anchor="middle", maxw=420)
    defs = glow(f"{g}-am", 8, "#b45cff", 3) + glow(f"{g}-tl", 8, "#3de3d0", 3) + glow(f"{g}-pk", 6, "#ff4fa3", 2)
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
{neon(d2, "#e6fffb", "#3de3d0", "tl", "t1")}
<g class="glass">{neon(glass + " " + olive, "#ffe3f1", "#ff4fa3", "pk", "")}<circle cx="{fmt(gx+19*k)}" cy="{fmt(gy+10*k)}" r="3.6" fill="none" stroke="#8dff7a" stroke-width="2.2"/>{bubbles}</g>'''
    return svg("Drinking Games", defs, css, body)

# 4. Casino Games: chrome-gold CASINO with a spinning roulette wheel for the O, chasing bulbs underline.
@hub
def casino_games():
    g = "cs"; font = "anton"; size = 128
    word = "CASIN"; tr = .03
    wO = size * 1760 / 2048
    total = measure(font, word, size, tr) + tr * size + wO
    x0 = 320 - total / 2
    d1, w1, _ = text(font, word, size, x0, 196, track=tr)
    cap = size * 1760 / 2048; ox = x0 + w1 + tr * size + wO / 2; oy = 196 - cap / 2; R = cap / 2
    d2, _, _ = text("unb9", "GAMES", 44, 320, 272, track=.32, anchor="middle")
    reds = "".join(f'<path d="M{fmt(ox)},{fmt(oy)} L{fmt(ox+R*.86*math.cos(math.radians(a)))},{fmt(oy+R*.86*math.sin(math.radians(a)))} A{fmt(R*.86)},{fmt(R*.86)} 0 0,1 {fmt(ox+R*.86*math.cos(math.radians(a+20)))},{fmt(oy+R*.86*math.sin(math.radians(a+20)))}Z" fill="{"#c8102e" if i%2 else "#111"}"/>' for i, a in enumerate(range(0, 360, 20)))
    wheel = f'<circle cx="{fmt(ox)}" cy="{fmt(oy)}" r="{fmt(R)}" fill="url(#{g}-gold)"/><g class="wheel">{reds}<circle cx="{fmt(ox)}" cy="{fmt(oy)}" r="{fmt(R*.5)}" fill="#1f6b3a"/><circle cx="{fmt(ox)}" cy="{fmt(oy)}" r="{fmt(R*.2)}" fill="url(#{g}-gold)"/></g><circle class="ball" cx="{fmt(ox)}" cy="{fmt(oy-R*.7)}" r="5" fill="#fff"/>'
    bulbs = "".join(f'<circle class="bulb" style="animation-delay:{(i%3)*.25:.2f}s" cx="{fmt(120+i*20)}" cy="300" r="4.5" fill="#fff4d0"/>' for i in range(21))
    defs = lin(f"{g}-gold", GOLD, 0, 100, 0, 200, True) + shadow(f"{g}-sh", 7, 6, .8) + glow(f"{g}-b", 4, "#ffd27a", 2) + \
        lin(f"{g}-red", [(0, "#ff5a6e", None), (1, "#a00c22", None)], 0, 0, 0, 1)
    css = """
.wheel { animation: spin 6s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.ball { animation: ball 1.5s linear infinite; transform-origin: %spx %spx; transform-box: view-box; }
@keyframes ball { to { transform: rotate(-360deg); } }
.bulb { animation: chase .75s steps(1) infinite; }
@keyframes chase { 0%% { opacity: 1; } 33%% { opacity: .25; } 66%% { opacity: .25; } }
""" % (fmt(ox), fmt(oy))
    body = f'''<g filter="url(#{g}-sh)"><path d="{d1}" fill="url(#{g}-gold)" stroke="#5a3d10" stroke-width="1.2"/>{wheel}<path d="{d2}" fill="url(#{g}-red)" stroke="#fff" stroke-width="1.2" paint-order="stroke"/></g>
<g filter="url(#{g}-b)">{bulbs}</g>'''
    return svg("Casino Games", defs, css, body)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name, fn in HUBS.items():
        with open(os.path.join(out, f"{name}.svg"), "w") as fh: fh.write(fn())
    print("wrote", len(HUBS))
    if len(sys.argv) > 2:  # font options for Classic Games
        for f, sz, tr in [("cinzel", 120, .04), ("bodoni", 124, .03), ("italiana", 132, .06), ("marcellus", 126, .05)]:
            open(os.path.join(sys.argv[2], f"classic-{f}.svg"), "w").write(classic_logo(f, sz, tr))
