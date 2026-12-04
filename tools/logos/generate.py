"""Generate The Games Room game title-card logos as self-contained SVGs (text converted to paths,
so they render the same everywhere with no web fonts).

Fonts (all SIL Open Font Licence) come from Fontsource:
  mkdir -p fonts && cd fonts && for f in anton unbounded outfit bebas-neue syne big-shoulders-display; do
    npm pack @fontsource/$f@5.3.0 && mkdir -p x/fontsource-$f-5.3.0 && tar xzf fontsource-$f-5.3.0.tgz -C x/fontsource-$f-5.3.0; done
Then: pip install fonttools brotli && FONT_DIR=fonts/x python3 tools/logos/generate.py site/brand/games
"""
import math, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FD = os.environ.get("FONT_DIR", os.path.join(os.path.dirname(__file__), "fonts/x"))
def F(pkg, file):
    return TTFont(f"{FD}/fontsource-{pkg}-5.3.0/package/files/{file}")

FONTS = {
    "anton": F("anton", "anton-latin-400-normal.woff"),
    "bebas": F("bebas-neue", "bebas-neue-latin-400-normal.woff"),
    "unb9": F("unbounded", "unbounded-latin-900-normal.woff"),
    "unb7": F("unbounded", "unbounded-latin-700-normal.woff"),
    "unb4": F("unbounded", "unbounded-latin-400-normal.woff"),
    "out8": F("outfit", "outfit-latin-800-normal.woff"),
    "out7": F("outfit", "outfit-latin-700-normal.woff"),
    "out4": F("outfit", "outfit-latin-400-normal.woff"),
    "syne8": F("syne", "syne-latin-800-normal.woff"),
    "bs9": F("big-shoulders-display", "big-shoulders-display-latin-900-normal.woff"),
    "bs8": F("big-shoulders-display", "big-shoulders-display-latin-800-normal.woff"),
}

def measure(font, text, size, track=0.0):
    f = FONTS[font]; cmap = f.getBestCmap(); hm = f["hmtx"]; upm = f["head"].unitsPerEm
    s = size / upm; w = 0
    for i, ch in enumerate(text):
        w += hm[cmap[ord(ch)]][0] * s
        if i < len(text) - 1: w += track * size
    return w

def text(font, txt, size, x=0, y=0, track=0.0, anchor="start", skew=0.0, maxw=None):
    """Return SVG path 'd' for txt with baseline at y. anchor start|middle|end."""
    if maxw:
        w = measure(font, txt, size, track)
        if w > maxw: size *= maxw / w
    f = FONTS[font]; gs = f.getGlyphSet(); cmap = f.getBestCmap(); hm = f["hmtx"]; upm = f["head"].unitsPerEm
    s = size / upm
    w = measure(font, txt, size, track)
    cx = x - (w / 2 if anchor == "middle" else w if anchor == "end" else 0)
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    k = math.tan(math.radians(-skew))
    for ch in txt:
        g = cmap[ord(ch)]
        tp = TransformPen(pen, (s, 0, k * s, -s, cx, y))
        gs[g].draw(tp)
        cx += hm[g][0] * s + track * size
    return pen.getCommands(), w, size

def P(d, **attrs):
    a = " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in attrs.items())
    return f'<path d="{d}" {a}/>'

W, H = 640, 360

def card(gid, title, accent, defs, body, bg=("#16121a", "#0b090d")):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">
<title>{title}</title>
<defs>
<linearGradient id="{gid}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bg[0]}"/><stop offset="1" stop-color="{bg[1]}"/></linearGradient>
<radialGradient id="{gid}-glow" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="{accent}" stop-opacity=".32"/><stop offset="1" stop-color="{accent}" stop-opacity="0"/></radialGradient>
<clipPath id="{gid}-clip"><rect width="{W}" height="{H}" rx="28"/></clipPath>
{defs}
</defs>
<g clip-path="url(#{gid}-clip)">
<rect width="{W}" height="{H}" fill="url(#{gid}-bg)"/>
<rect width="{W}" height="{H}" fill="url(#{gid}-glow)"/>
{body}
</g>
<rect x=".75" y=".75" width="{W-1.5}" height="{H-1.5}" rx="27.25" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="1.5"/>
</svg>
'''

def gold(gid, name, a, b, c=None):
    stops = f'<stop offset="0" stop-color="{a}"/><stop offset=".55" stop-color="{b}"/>' + (f'<stop offset="1" stop-color="{c}"/>' if c else f'<stop offset="1" stop-color="{b}"/>')
    return f'<linearGradient id="{gid}-{name}" x1="0" y1="0" x2="0" y2="1">{stops}</linearGradient>'

LOGOS = {}
def logo(fn): LOGOS[fn.__name__.replace("_", "-")] = fn; return fn

# 1. Final Reel: board-game reel with six category wedges, gold marquee type on a film strip
@logo
def final_reel():
    g = "final-reel"; acc = "#f0c75e"
    defs = gold(g, "gold", "#fff3c4", "#f0c75e", "#b8862b")
    body = []
    # film strip band
    body.append(f'<rect x="0" y="252" width="{W}" height="54" fill="#000" opacity=".55"/>')
    for i in range(0, W, 28):
        body.append(f'<rect x="{i+8}" y="258" width="14" height="9" rx="2.5" fill="#fff" opacity=".18"/><rect x="{i+8}" y="291" width="14" height="9" rx="2.5" fill="#fff" opacity=".18"/>')
    # reel with six coloured wedges (the six categories)
    cx, cy, r = 320, 112, 70
    cols = ["#e8a33d", "#3fb6a8", "#d9644f", "#8f7ae6", "#5aa6e8", "#6cc070"]
    for i, col in enumerate(cols):
        a0 = math.radians(-90 + i * 60 + 3); a1 = math.radians(-90 + (i + 1) * 60 - 3)
        x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0); x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
        body.append(f'<path d="M{cx},{cy} L{x0:.1f},{y0:.1f} A{r},{r} 0 0 1 {x1:.1f},{y1:.1f} Z" fill="{col}"/>')
    body.append(f'<circle cx="{cx}" cy="{cy}" r="{r+6}" fill="none" stroke="url(#{g}-gold)" stroke-width="8"/>')
    for i in range(6):
        a = math.radians(-60 + i * 60)
        body.append(f'<circle cx="{cx + 40*math.cos(a):.1f}" cy="{cy + 40*math.sin(a):.1f}" r="13" fill="#0b090d"/>')
    body.append(f'<circle cx="{cx}" cy="{cy}" r="17" fill="url(#{g}-gold)"/><circle cx="{cx}" cy="{cy}" r="6" fill="#0b090d"/>')
    d, _, _ = text("anton", "FINAL REEL", 92, 320, 312, track=0.04, anchor="middle")
    body.append(P(d, fill="#000", opacity=".5", transform="translate(0 5)"))
    body.append(P(d, fill=f"url(#{g}-gold)"))
    return card(g, "Final Reel", acc, defs, "\n".join(body))

# 2. One Take: clapperboard bar over heavy wide type
@logo
def one_take():
    g = "one-take"; acc = "#e8a33d"
    body = []
    # clapper arm (striped), tilted
    stripes = "".join(f'<path d="M{x},0 h34 l-24,40 h-34 z" fill="{"#f5ede3" if i%2==0 else "#1b1207"}"/>' for i, x in enumerate(range(0, 460, 34)))
    body.append(f'<g transform="translate(96 112) rotate(-8)"><clipPath id="{g}-arm"><rect width="448" height="40" rx="6"/></clipPath><g clip-path="url(#{g}-arm)">{stripes}</g></g>')
    body.append(f'<g transform="translate(96 126)"><clipPath id="{g}-base"><rect width="448" height="40" rx="6"/></clipPath><g clip-path="url(#{g}-base)">{stripes.replace("#f5ede3", acc)}</g></g>')
    body.append('<circle cx="104" cy="124" r="9" fill="#2a2420" stroke="#f5ede3" stroke-width="3"/>')
    d, _, _ = text("unb9", "ONE TAKE", 74, 320, 262, track=-0.02, anchor="middle", maxw=560)
    body.append(P(d, fill="#f5ede3"))
    d2, _, _ = text("out7", "TAKE 1  ·  NO RETAKES", 18, 320, 306, track=0.32, anchor="middle")
    body.append(P(d2, fill=acc))
    return card(g, "One Take", acc, "", "\n".join(body))

# 3. Picture This: neon script-free sign inside camera viewfinder brackets
@logo
def picture_this():
    g = "picture-this"; acc = "#3fb6a8"; neon = "#5ff5e0"
    defs = f'<filter id="{g}-neon" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
    body = []
    br = 'fill="none" stroke="#f5ede3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".9"'
    for x, y, sx, sy in [(78, 70, 1, 1), (562, 70, -1, 1), (78, 290, 1, -1), (562, 290, -1, -1)]:
        body.append(f'<path d="M{x},{y+sy*40} V{y} H{x+sx*40}" {br}/>')
    body.append('<circle cx="536" cy="96" r="7" fill="#ff4d5e"/>')
    d1, _, _ = text("out7", "picture", 96, 320, 178, track=-0.02, anchor="middle")
    d2, _, _ = text("out8", "THIS", 74, 320, 262, track=0.3, anchor="middle")
    for d in (d1, d2):
        body.append(P(d, fill="none", stroke=neon, stroke_width="4", filter=f"url(#{g}-neon)"))
        body.append(P(d, fill=neon, opacity=".18"))
    return card(g, "Picture This", acc, defs, "\n".join(body), bg=("#0d1a1c", "#070c0e"))

# 4. Lie Detector: noir stacked type with a polygraph trace that spikes
@logo
def lie_detector():
    g = "lie-detector"; acc = "#e5604d"
    defs = f'<radialGradient id="{g}-spot" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    body = [f'<path d="M250,0 H390 L560,{H} H80 Z" fill="url(#{g}-spot)"/>']
    d, _, _ = text("bs9", "LIE", 168, 320, 214, track=0.02, anchor="middle")
    body.append(P(d, fill="#f5ede3"))
    # polygraph trace across the word
    pts = []; x = 40
    import random; rnd = random.Random(7)
    while x <= 600:
        amp = 4 if abs(x - 330) > 70 else 60
        pts.append(f"{x},{164 + (rnd.uniform(-1, 1) * amp):.1f}"); x += 10 if amp < 10 else 14
    body.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#0b090d" stroke-width="12" stroke-linejoin="round"/>')
    body.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{acc}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>')
    d2, _, _ = text("bs8", "DETECTOR", 52, 320, 292, track=0.38, anchor="middle")
    body.append(P(d2, fill=acc))
    return card(g, "Lie Detector", acc, defs, "\n".join(body), bg=("#1a1112", "#0a0708"))

# 5. Double Bill: marquee sign with bulbs, two-tone split
@logo
def double_bill():
    g = "double-bill"; acc = "#ff7a45"
    defs = f'<filter id="{g}-bulb" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>'
    body = []
    mx, my, mw, mh = 70, 62, 500, 236
    body.append(f'<rect x="{mx}" y="{my}" width="{mw}" height="{mh}" rx="22" fill="#1d1416" stroke="{acc}" stroke-width="5"/>')
    bulbs = []
    step = 25
    for x in range(mx + 16, mx + mw - 8, step):
        bulbs += [(x, my + 16), (x, my + mh - 16)]
    for y in range(my + 16 + step, my + mh - 16, step):
        bulbs += [(mx + 16, y), (mx + mw - 16, y)]
    for i, (x, y) in enumerate(bulbs):
        body.append(f'<circle cx="{x}" cy="{y}" r="7" fill="#ffd27a" filter="url(#{g}-bulb)" opacity=".8"/><circle cx="{x}" cy="{y}" r="4" fill="#fff4d6"/>')
    d1, _, _ = text("bebas", "DOUBLE", 112, 320, 180, track=0.06, anchor="middle")
    d2, _, _ = text("bebas", "BILL", 112, 320, 270, track=0.3, anchor="middle")
    body.append(f'<rect x="100" y="187" width="440" height="4" rx="2" fill="{acc}"/>')
    body.append(P(d1, fill="#f5ede3"))
    body.append(P(d2, fill=acc))
    return card(g, "Double Bill", acc, defs, "\n".join(body))

# 6. Sound Check: vinyl record spinning out of the left edge, bold stacked type, EQ bars
@logo
def sound_check():
    g = "sound-check"; acc = "#e57aa8"
    defs = f'<linearGradient id="{g}-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset="1" stop-color="{acc}"/></linearGradient>'
    body = []
    cx, cy = 128, 180
    body.append(f'<circle cx="{cx}" cy="{cy}" r="150" fill="#0b090d"/>')
    for r in range(62, 150, 9):
        body.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>')
    body.append(f'<path d="M{cx},{cy} m-128,-40 a136,136 0 0 1 60,-80" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="5" stroke-linecap="round"/>')
    body.append(f'<circle cx="{cx}" cy="{cy}" r="54" fill="url(#{g}-sun)"/><circle cx="{cx}" cy="{cy}" r="8" fill="#0b090d"/>')
    hs = [18, 34, 26, 48, 30, 56, 40, 22, 44, 28, 52, 36, 20, 30, 46, 24]
    for i, hh in enumerate(hs):
        x = 316 + i * 16; body.append(f'<rect x="{x}" y="{310-hh*0.6:.0f}" width="8" height="{hh*0.6:.0f}" rx="4" fill="{acc}" opacity=".85"/>')
    d1, _, _ = text("syne8", "SOUND", 100, 312, 152, maxw=290)
    d2, _, _ = text("syne8", "CHECK", 100, 312, 238, maxw=290)
    for d in (d1, d2):
        body.append(P(d, fill="#000", opacity=".45", transform="translate(0 4)"))
    body.append(P(d1, fill="#f5ede3")); body.append(P(d2, fill=f"url(#{g}-sun)"))
    return card(g, "Sound Check", acc, defs, "\n".join(body), bg=("#1c1018", "#0b080b"))

# 7. Timeline: epic tracked type over a horizon line with era markers
@logo
def timeline():
    g = "timeline"; acc = "#8f7ae6"
    defs = f'<linearGradient id="{g}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1530"/><stop offset=".62" stop-color="#3b2a63"/><stop offset=".63" stop-color="#0c0a14"/><stop offset="1" stop-color="#0c0a14"/></linearGradient>' \
           f'<linearGradient id="{g}-line" x1="0" x2="1"><stop offset="0" stop-color="{acc}" stop-opacity="0"/><stop offset=".15" stop-color="{acc}"/><stop offset=".85" stop-color="{acc}"/><stop offset="1" stop-color="{acc}" stop-opacity="0"/></linearGradient>'
    body = [f'<rect width="{W}" height="{H}" fill="url(#{g}-sky)"/>', f'<circle cx="320" cy="226" r="64" fill="#ffcf8a" opacity=".9"/><rect x="0" y="226" width="{W}" height="140" fill="#0c0a14"/>']
    body.append(f'<rect x="40" y="224" width="560" height="4" rx="2" fill="url(#{g}-line)"/>')
    for i, x in enumerate([130, 250, 390, 510]):
        r = 11 if i == 2 else 7
        body.append(f'<circle cx="{x}" cy="226" r="{r}" fill="{"#ffcf8a" if i == 2 else acc}" stroke="#0c0a14" stroke-width="4"/>')
    d, _, _ = text("unb7", "TIMELINE", 62, 320, 150, track=0.22, anchor="middle", maxw=560)
    body.append(P(d, fill="#f5ede3"))
    d2, _, _ = text("out4", "PUT HISTORY IN ORDER", 18, 320, 300, track=0.42, anchor="middle")
    body.append(P(d2, fill=acc))
    return card(g, "Timeline", acc, defs, "\n".join(body))

# 8. Odd One Out: spotlight picks the one odd shape out of four
@logo
def odd_one_out():
    g = "odd-one-out"; acc = "#5aa6e8"
    defs = f'<linearGradient id="{g}-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>'
    body = []
    xs = [200, 280, 360, 440]
    body.append(f'<path d="M412,0 H468 L486,118 H394 Z" fill="url(#{g}-beam)"/>')
    body.append('<ellipse cx="440" cy="120" rx="46" ry="9" fill="#fff" opacity=".18"/>')
    for i, x in enumerate(xs):
        if i == 3:
            body.append(f'<path d="M{x},{76} l26,26 l-26,26 l-26,-26 z" fill="#ffd166" transform="translate(0 -20)"/>')
        else:
            body.append(f'<circle cx="{x}" cy="88" r="24" fill="{acc}" opacity=".9"/>')
    d1, _, _ = text("out8", "ODD ONE", 88, 320, 232, track=-0.01, anchor="middle")
    d2, _, _ = text("out8", "OUT", 88, 320, 314, track=0.12, anchor="middle")
    body.append(P(d1, fill="#f5ede3")); body.append(P(d2, fill="#ffd166"))
    return card(g, "Odd One Out", acc, defs, "\n".join(body), bg=("#0f1622", "#070a10"))

# 9. Close Call: thriller crosshair locked just off-centre
@logo
def close_call():
    g = "close-call"; acc = "#c9a227"
    defs = gold(g, "gold", "#fff0b3", "#e7c24a", "#9c7a14")
    body = []
    cx, cy = 320, 180
    for r, o in [(150, .1), (112, .14), (74, .2)]:
        body.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{acc}" stroke-opacity="{o}" stroke-width="3"/>')
    body.append(f'<path d="M{cx},10 V70 M150,{cy} H210 M430,{cy} H490" stroke="{acc}" stroke-opacity=".5" stroke-width="3"/>')
    d, _, _ = text("anton", "CLOSE CALL", 112, 320, 224, track=0.03, anchor="middle", maxw=540)
    body.append(P(d, fill="#000", opacity=".5", transform="translate(0 5)"))
    body.append(P(d, fill=f"url(#{g}-gold)"))
    # the "near miss" dot
    body.append(f'<circle cx="352" cy="260" r="9" fill="#e5604d"/><circle cx="352" cy="260" r="18" fill="none" stroke="#e5604d" stroke-width="2.5" opacity=".6"/>')
    d2, _, _ = text("out7", "CLOSEST WINS", 17, 320, 312, track=0.45, anchor="middle")
    body.append(P(d2, fill="#f5ede3", opacity=".7"))
    return card(g, "Close Call", acc, defs, "\n".join(body), bg=("#17140b", "#0a0905"))

# 10. The Ladder: action-movie italic with rising rungs, top rung lit
@logo
def the_ladder():
    g = "the-ladder"; acc = "#6cc070"
    body = []
    for i in range(7):
        x = 448 + i * 26; hh = 40 + i * 30; lit = i == 6
        body.append(f'<rect x="{x}" y="{330-hh}" width="18" height="{hh}" rx="4" fill="{"#b8f5a0" if lit else acc}" opacity="{1 if lit else .25 + i*0.09:.2f}"/>')
    body.append('<path d="M601,96 l6,-14 l6,14 l14,6 l-14,6 l-6,14 l-6,-14 l-14,-6 z" fill="#fff"/>')
    d0, _, _ = text("out7", "THE", 34, 66, 126, track=0.5, skew=-10)
    d1, _, _ = text("bs9", "LADDER", 150, 56, 268, track=0.0, skew=-10, maxw=360)
    body.append(P(d0, fill=acc))
    body.append(P(d1, fill="#000", opacity=".45", transform="translate(4 6)"))
    body.append(P(d1, fill="#f5ede3"))
    return card(g, "The Ladder", acc, "", "\n".join(body), bg=("#0f1a10", "#060b07"))

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name, fn in LOGOS.items():
        with open(os.path.join(out, f"{name}.svg"), "w") as fh: fh.write(fn())
    print("wrote", len(LOGOS))
