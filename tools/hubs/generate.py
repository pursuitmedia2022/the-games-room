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

# 2. Classic Games: art-deco gold lettering on a slow sunburst, with the four card suits.
@hub
def classic_games():
    g = "cg"
    d1, w1, _ = text("lime", "CLASSIC", 104, 320, 184, track=.04, anchor="middle", maxw=540)
    d2, w2, _ = text("bs9", "GAMES", 50, 320, 262, track=.62, anchor="middle")
    rays = "".join(f'<path d="M320,180 L{fmt(320+400*math.cos(math.radians(a-2.2)))},{fmt(180+400*math.sin(math.radians(a-2.2)))} L{fmt(320+400*math.cos(math.radians(a+2.2)))},{fmt(180+400*math.sin(math.radians(a+2.2)))}Z"/>' for a in range(0, 360, 15))
    suits = [(spade, "#f7f3ea"), (heart, "#e0122f"), (club, "#f7f3ea"), (diamond, "#e0122f")]
    sx = [230, 290, 350, 410]
    suit_svg = "".join(f'<g class="suit" style="animation-delay:{i*.35:.2f}s" fill="{c}">' + "".join(f'<path d="M{p}"/>' for p in fn(x, 312, 15).split("M") if p.strip()) + '</g>' for i, ((fn, c), x) in enumerate(zip(suits, sx)))
    lw = 118
    defs = lin(f"{g}-gold", GOLD, 0, 100, 0, 190, True) + lin(f"{g}-gold2", GOLD, 0, 228, 0, 264, True) + shadow(f"{g}-sh", 6, 5, .8) + \
        f'<radialGradient id="{g}-ray" cx="320" cy="180" r="330" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f2c65e" stop-opacity=".38"/><stop offset="1" stop-color="#f2c65e" stop-opacity="0"/></radialGradient>' + \
        lin(f"{g}-shine", [(0, "#fff", 0), (.5, "#fff", .9), (1, "#fff", 0)], 0, 0, 1, 0) + f'<clipPath id="{g}-clip"><path d="{d1}"/></clipPath>'
    css = """
.rays { animation: rot 60s linear infinite; transform-origin: 320px 180px; transform-box: view-box; }
@keyframes rot { to { transform: rotate(360deg); } }
.shine { animation: shine 5s ease-in-out infinite; }
@keyframes shine { 0% { transform: translateX(-200px) skewX(-20deg); } 40%,100% { transform: translateX(760px) skewX(-20deg); } }
.suit { animation: pop 2.8s ease-in-out infinite; }
@keyframes pop { 0%,60%,100% { transform: scale(1); } 70% { transform: scale(1.3) rotate(-8deg); } 80% { transform: scale(1); } }
"""
    deco = lambda x1, x2: f'<path d="M{x1},245 H{x2}" stroke="url(#{g}-gold2)" stroke-width="3"/><path d="M{x1},253 H{x2}" stroke="url(#{g}-gold2)" stroke-width="1.4"/>'
    body = f'''<g class="rays" fill="url(#{g}-ray)">{rays}</g>
<g filter="url(#{g}-sh)"><path d="{d1}" fill="url(#{g}-gold)" stroke="#5a3d10" stroke-width="1.2"/>
<path d="{d2}" fill="#f7f3ea"/>{deco(320-w2/2-lw, 320-w2/2-18)}{deco(320+w2/2+18, 320+w2/2+lw)}{suit_svg}</g>
<g clip-path="url(#{g}-clip)"><rect class="shine" x="0" y="80" width="70" height="140" fill="url(#{g}-shine)" opacity=".75"/></g>'''
    return svg("Classic Games", defs, css, body)

# 3. Drinking Games: a bar's neon sign. Amber script "Drinking", teal GAMES tubes, a coupe glass with rising bubbles.
@hub
def drinking_games():
    g = "dg"
    d1, w1, _ = text("tail", "Drinking", 116, 262, 176, anchor="middle", maxw=380)
    d2, _, _ = text("mono", "GAMES", 66, 262, 290, track=.08, anchor="middle", maxw=380)
    defs = glow(f"{g}-am", 7, "#ffb03d", 3) + glow(f"{g}-tl", 7, "#3de3d0", 3) + glow(f"{g}-pk", 6, "#ff4fa3", 2)
    def neon(d, core, f, cls, wdt=6):
        return f'<g class="{cls}"><path d="{d}" fill="none" stroke="{core}" stroke-opacity=".9" stroke-width="{wdt}" stroke-linejoin="round" filter="url(#{g}-{f})"/><path d="{d}" fill="none" stroke="#fff8e8" stroke-width="1.8" stroke-linejoin="round"/></g>'
    gx, gy = 530, 150  # coupe glass
    glass = f"M{gx-48},{gy} Q{gx},{gy+70} {gx+48},{gy} M{gx-48},{gy} H{gx+48} M{gx},{gy+36} V{gy+108} M{gx-30},{gy+110} H{gx+30}"
    olive = f"M{gx+10},{gy-26} L{gx+30},{gy+16}"
    bubbles = "".join(f'<circle class="bub" style="animation-delay:{i*.55:.2f}s" cx="{gx-20+i*10}" cy="{gy+18}" r="{2.5+(i%2)}" fill="none" stroke="#fff3d6" stroke-width="1.6"/>' for i in range(5))
    css = """
.b1 { animation: hum 3s ease-in-out infinite; }
.t1 { animation: flick 5.2s linear infinite; }
@keyframes hum { 0%,100% { opacity: 1; } 50% { opacity: .85; } }
@keyframes flick { 0%,30%,33%,35%,70%,72%,100% { opacity: 1; } 31%,34%,71% { opacity: .2; } }
.bub { animation: rise 2.6s ease-in infinite; opacity: 0; }
@keyframes rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-46px); opacity: 0; } }
.glass { animation: clink 3.4s ease-in-out infinite; transform-origin: 50% 100%; }
@keyframes clink { 0%,70%,100% { transform: rotate(0); } 76% { transform: rotate(-9deg); } 84% { transform: rotate(5deg); } 90% { transform: rotate(0); } }
"""
    body = f'''<rect x="20" y="40" width="600" height="290" rx="34" fill="none" stroke="#ff4fa3" stroke-opacity=".55" stroke-width="3" filter="url(#{g}-pk)"/>
{neon(d1, "#ffb03d", "am", "b1", 7)}
{neon(d2, "#3de3d0", "tl", "t1", 4)}
<g class="glass">{neon(glass + " " + olive, "#ff4fa3", "pk", "", 5)}<circle cx="{gx+30}" cy="{gy+16}" r="7" fill="none" stroke="#8dff7a" stroke-width="3" filter="url(#{g}-tl)"/>{bubbles}</g>'''
    return svg("Drinking Games", defs, css, body)

# 4. Casino Games: chrome-gold CASINO with a spinning roulette wheel for the O, chasing bulbs underline.
@hub
def casino_games():
    g = "cs"; font = "anton"; size = 128
    word = "CASIN"; tr = .03
    wO = size * .62
    total = measure(font, word, size, tr) + tr * size + wO
    x0 = 320 - total / 2
    d1, w1, _ = text(font, word, size, x0, 196, track=tr)
    ox = x0 + w1 + tr * size + wO / 2; oy = 196 - size * .37; R = size * .37
    d2, _, _ = text("bs9", "GAMES", 50, 320, 270, track=.62, anchor="middle")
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
