"""Round two of the Card & Casino logo (Kevin, 2026-12-26: "i liked the lights effect and card symbols of my logo more"):
six versions made of light bulbs and neon card suits.
python3 tools/hubs/card-logo/bulbs.py <out dir>
Letters are single strokes, so bulbs sit in neat rows along them like a real marquee sign. Every movement loops in 4 seconds."""
import os, sys, math, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import first as I
from first import svg, lin, drop, GOLDS, CREAM
HOT = "#ff2b3a"

def arc(cx, cy, rx, ry, a, b, n=40): return [(cx+rx*math.cos(math.radians(a+(b-a)*i/n)), cy+ry*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
def bez(p, *cs, n=24):
    out = [p]
    for c1, c2, e in cs:
        p = out[-1]
        out += [tuple((1-t)**3*p[k]+3*(1-t)**2*t*c1[k]+3*(1-t)*t*t*c2[k]+t**3*e[k] for k in (0, 1)) for t in (i/n for i in range(1, n+1))]
    return out
# strokes in a box 100 tall whose centre lines run from y=13 to y=87; (width of the centre lines, strokes)
G = {"C": (62, [arc(37, 50, 37, 37, 312, 48)]), "O": (76, [arc(38, 50, 38, 37, -90, 270)]), "I": (0, [[(0, 13), (0, 87)]]),
     "A": (70, [[(0, 87), (35, 13), (70, 87)], [(23, 62), (47, 62)]]),
     "R": (54, [[(0, 87), (0, 13), (32, 13)] + arc(32, 33, 20, 20, -90, 90) + [(0, 53)], [(28, 53), (54, 87)]]),
     "D": (64, [[(0, 50), (0, 13), (27, 13)] + arc(27, 50, 37, 37, -90, 90) + [(0, 87), (0, 50)]]),
     "E": (46, [[(46, 13), (0, 13), (0, 87), (46, 87)], [(10, 50), (38, 50)]]),
     "N": (58, [[(0, 13), (0, 87)], [(58, 13), (58, 87)], [(9, 26), (49, 74)]]),
     "S": (54, [bez((51, 25), ((43, 8), (3, 8), (3, 31)), ((3, 53), (54, 46), (54, 68)), ((54, 93), (8, 92), (0, 73)))]),
     "&": (66, [bez((66, 87), ((52, 72), (34, 53), (20, 37)), ((8, 22), (18, 12), (31, 12)), ((47, 12), (50, 29), (36, 38)), ((24, 46), (2, 52), (2, 69)), ((2, 84), (14, 88), (26, 88)), ((46, 88), (60, 72), (62, 52)))])}
def lay(txt, cap, cx, top, gap=44, space=20):
    """Strokes of a word with capitals `cap` tall, centred on cx: [(letter number, points)]."""
    x, out, s = 0, [], cap/100
    for i, ch in enumerate(txt):
        if ch == " ": x += space; continue
        w, st = G[ch]; out += [(i, [(x+a, b) for a, b in q]) for q in st]; x += w + gap
    dx = cx - (x-gap)*s/2
    return [(i, [(a*s+dx, b*s+top) for a, b in q]) for i, q in out]
def d(strokes): return "".join("M"+"L".join(f"{a:.1f} {b:.1f}" for a, b in q)+("Z" if math.dist(q[0], q[-1]) < .5 else "") for _, q in strokes)
def along(q, pitch):
    seg = [math.dist(a, b) for a, b in zip(q, q[1:])]; tot = sum(seg); n = max(1, round(tot/pitch)); shut = math.dist(q[0], q[-1]) < .5; out = []
    for k in range(n if shut else n+1):
        s = k*tot/n; i = 0
        while i < len(seg)-1 and s > seg[i]: s -= seg[i]; i += 1
        u = s/seg[i] if seg[i] else 0; (a, b), (c, e) = q[i], q[i+1]; out.append((a+(c-a)*u, b+(e-b)*u))
    return out
def corners(q):
    """Split a stroke at its sharp corners so a bulb always sits on each one."""
    parts, cur = [], [q[0]]
    for i in range(1, len(q)):
        cur.append(q[i])
        if i < len(q)-1:
            a = math.atan2(q[i][1]-q[i-1][1], q[i][0]-q[i-1][0]); b = math.atan2(q[i+1][1]-q[i][1], q[i+1][0]-q[i][0])
            if abs(math.remainder(a-b, 2*math.pi)) > .5: parts.append(cur); cur = [q[i]]
    return parts+[cur]
def spots(strokes, pitch):
    out = []
    for i, q in strokes:
        for part in corners(q):
            for x, y in along(part, pitch):
                if all(math.hypot(x-a, y-b) > pitch*.72 for _, a, b in out): out.append((i, x, y))
    return out
def lamps(sp, r, group, cls, n, hot="#fff6cf", halo="#ffb52e"):
    """All bulbs dim, with n groups of lit ones on top; group(k, letter, x, y) says which group a bulb is in."""
    dim = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}"/>' for _, x, y in sp); sets = [[] for _ in range(n)]
    for k, (i, x, y) in enumerate(sp): sets[group(k, i, x, y) % n].append((x, y))
    lit = "".join(f'<g class="{cls}" style="animation-delay:{j*DUR[cls]/n-DUR[cls]:.3f}s"><g fill="{halo}" opacity=".34">' + "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*1.95:.1f}"/>' for x, y in s) + f'</g><g fill="{hot}">' + "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}"/>' for x, y in s) + '</g></g>' for j, s in enumerate(sets) if s)
    return f'<g fill="#a8752a">{dim}</g>{lit}'
DUR = {"fl": 1, "wv": 4, "ch": 1, "ltr": 4, "tw": 2}
CSS = {"fl": ".fl{animation:fl 1s steps(1) infinite}@keyframes fl{0%{opacity:1}50%{opacity:.25}}",
       "ch": ".ch{animation:ch 1s steps(1) infinite}@keyframes ch{0%{opacity:1}67%{opacity:.12}}",
       "tw": ".tw{animation:tw 2s ease-in-out infinite}@keyframes tw{0%,100%{opacity:1}50%{opacity:.2}}",
       "wv": ".wv{animation:wv 4s linear infinite}@keyframes wv{0%{opacity:1}30%{opacity:1}42%{opacity:.2}58%{opacity:.2}66%,100%{opacity:1}}",
       "ltr": ".ltr{animation:ltr 4s linear infinite}@keyframes ltr{0%{opacity:.12}4%,62%{opacity:1}68%{opacity:.12}74%{opacity:1}80%{opacity:.12}86%,94%{opacity:1}99%,100%{opacity:.12}}"}
def channel(st, w, rim, tray, edge=5, side="#4a2c08"):
    p = d(st); a = 'fill="none" stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="2.2"'
    return f'<g filter="url(#sh)"><path d="{p}" {a} stroke="{side}" stroke-width="{w+edge*2}" transform="translate(0 5)"/><path d="{p}" {a} stroke="{rim}" stroke-width="{w+edge*2}"/></g><path d="{p}" {a} stroke="{tray}" stroke-width="{w}"/>'
def suit_d(k, x, y, r):
    raw = re.search(r' d="([^"]+)"', I.suit(k, 0, 0, 1))[1]; out, up = "", [0]
    def pair(m): return f"{float(m[1])*r+x:.1f} {float(m[2])*r+y:.1f}"
    raw = re.sub(r"H(-?[\d.]+)C", r"L\1 1C", raw)
    return re.sub(r"(-?[\d.]*\d) (-?[\d.]*\d)", pair, re.sub(r"(?<=\d)-", " -", raw))
def neon(p, tube, core, w, cls="", delay=0):
    return f'<g class="{cls}" style="animation-delay:{delay}s"><path d="{p}" fill="none" stroke="{tube}" stroke-width="{w*2.2:.1f}" stroke-linejoin="round" stroke-linecap="round" filter="url(#gl)" opacity=".85"/><path d="{p}" fill="none" stroke="{tube}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/><path d="{p}" fill="none" stroke="{core}" stroke-width="{w*.42:.1f}" stroke-linejoin="round" stroke-linecap="round"/></g>'
BUZZ = ".bz{animation:bz 4s steps(1) infinite}@keyframes bz{0%{opacity:1}40%{opacity:.25}43%{opacity:1}45%{opacity:.25}48%{opacity:1}}"
STEP = ".sp{animation:sp 4s linear infinite}@keyframes sp{0%,20%{opacity:1}28%,92%{opacity:.3}100%{opacity:1}}"
RED = lambda p, w, c="", t=0: neon(p, HOT, "#ffe0e3", w, c, t)
WHITE = lambda p, w, c="", t=0: neon(p, "#ffd9a0", "#fffdf5", w, c, t)
def defs(*more): return drop("sh", 5, 5, .7) + '<filter id="gl" filterUnits="userSpaceOnUse" x="0" y="0" width="640" height="360"><feGaussianBlur stdDeviation="6"/></filter>' + lin("go", GOLDS, 0, 20, 0, 340, True) + "".join(more)
ORDER = ["club", "spade", "heart", "diamond"]
def wrap(css, body, *more, k=1, cy=180, name="Card &amp; Casino"): return svg(css, f'<g transform="translate(320 180) scale({k}) translate(-320 {-cy})">{body}</g>', defs(*more)).replace("Card &amp; Casino", name)

def polished():
    """His logo rebuilt: gold letters with a neat row of big bulbs, neon suits above."""
    st = lay("CARD &", 108, 320, 98) + [(i+10, q) for i, q in lay("CASINO", 108, 320, 222)]
    s = "".join(RED(suit_d(k, 206+i*76, 50, 26), 5, "bz", -i*1) for i, k in enumerate(ORDER))
    g1, g2 = lin("a", GOLDS, 0, 98, 0, 206, True), lin("b", GOLDS, 0, 222, 0, 330, True)
    a, b = [q for q in st if q[0] < 10], [q for q in st if q[0] >= 10]
    return wrap(CSS["fl"]+BUZZ, s+channel(a, 18, "url(#a)", "#2a1705")+channel(b, 18, "url(#b)", "#2a1705")+lamps(spots(st, 14.5), 5.4, lambda k, i, x, y: k, "fl", 2), g1, g2, k=.87)

def between():
    """The suits glow either side of a neon & between the two words."""
    a, b = lay("CARD", 104, 320, 22), lay("CASINO", 104, 320, 234)
    s = "".join(RED(suit_d(k, x, 180, 24), 5, "sp", t) for k, x, t in (("club", 142, 0), ("spade", 212, -3), ("heart", 428, -2), ("diamond", 498, -1)))
    amp = WHITE(d(lay("&", 74, 320, 143)), 6.5)
    return wrap(CSS["wv"]+STEP, s+amp+channel(a, 18, "url(#a)", "#2a1705")+channel(b, 18, "url(#b)", "#2a1705")+lamps(spots(a+b, 14.5), 5.4, lambda k, i, x, y: int(x/27), "wv", 24), lin("a", GOLDS, 0, 22, 0, 126, True), lin("b", GOLDS, 0, 234, 0, 338, True), k=.89)

def marquee():
    """A red theatre sign with bulbs running round it."""
    x0, y0, x1, y1, r = 62, 76, 578, 334, 34
    ring = lambda m: [(x0+r, y0+m), (x1-r, y0+m)] + arc(x1-r, y0+r, r-m, r-m, -90, 0) + arc(x1-r, y1-r, r-m, r-m, 0, 90) + arc(x0+r, y1-r, r-m, r-m, 90, 180) + arc(x0+r, y0+r, r-m, r-m, 180, 270)
    sh = lambda m: f'<rect x="{x0+m}" y="{y0+m}" width="{x1-x0-2*m}" height="{y1-y0-2*m}" rx="{r-m if r>m else 6}"'
    a, b = lay("CARD &", 76, 320, 116), lay("CASINO", 76, 320, 214); rp = along(ring(13), 17.5); n = len(rp)//3*3; rp = along(ring(13), sum(math.dist(p, q) for p, q in zip(ring(13), ring(13)[1:]))/n)
    sign = f'<g filter="url(#sh)">{sh(-5)} fill="url(#go)"/>{sh(0)} fill="#5c0712"/></g>{sh(27)} fill="url(#rd)" stroke="url(#go)" stroke-width="3"/>'
    tag = f'<g filter="url(#sh)"><path d="M188 96Q180 96 180 88V36Q180 18 198 18H442Q460 18 460 36V88Q460 96 452 96Z" fill="#14100e" stroke="url(#go)" stroke-width="5"/></g>'
    s = "".join(RED(suit_d(k, 224+i*64, 57, 22), 4.6, "bz", -i*1) for i, k in enumerate(ORDER))
    return wrap(CSS["ch"]+CSS["tw"]+BUZZ, sign+lamps([(0, x, y) for x, y in rp], 5, lambda k, i, x, y: k, "ch", 3)+tag+s+channel(a, 12, "url(#go)", "#2a0508", 4)+channel(b, 12, "url(#go)", "#2a0508", 4)+lamps(spots(a+b, 11.6), 4.3, lambda k, i, x, y: k*3, "tw", 4), lin("rd", [(0, "#d81f36"), (1, "#8d0f20")]), k=.94, cy=176)

def giant():
    """One huge neon suit behind the name, changing from club to spade to heart to diamond.
    LIVE: Kevin's pick 2026-12-26. Card & Dice, the whole suit showing behind the words, never cut away. The & went red,
    gold, then his idea: the word "and" squeezed between CARD and DICE in the Greedwich lettering (Mr Dafoe), in gold."""
    a, b = lay("CARD", 92, 320, 70, 42), lay("DICE", 92, 320, 199, 42)
    css = ".g{animation:g 4s steps(1) infinite;opacity:0}.g0{opacity:1}@keyframes g{0%{opacity:1}2%{opacity:.3}4%{opacity:1}25%{opacity:0}}"
    s = "".join(f'<g class="g g{(i-1)%4}" style="animation-delay:{((i-1)%4)-4}s">{RED(suit_d(k, 320, 180, 158), 8)}</g>' for i, k in enumerate(ORDER))
    script = I.joined(" ".join(p for _, p, _, _ in I.letters(("mr-dafoe", 400), "and", AND[0], 320, AND[1], up="d")))
    word = (f'<g transform="rotate(-5 320 182)" stroke-linejoin="round"><path d="{script}" fill="#150b03" stroke="#150b03" stroke-width="11" filter="url(#sh)"/>'
            f'<path d="{script}" transform="translate(0 2.2)" fill="#7a4705" stroke="#7a4705" stroke-width="1.8"/><path d="{script}" fill="url(#an)" stroke="url(#an)" stroke-width="1.8"/></g>')
    return wrap(CSS["fl"]+css, s+channel(a, 16, "url(#a)", "#2a1705", 4.6)+channel(b, 16, "url(#b)", "#2a1705", 4.6)+lamps(spots(a+b, 13), 4.9, lambda k, i, x, y: k, "fl", 2)+word,
                lin("a", GOLDS, 0, 70, 0, 162, True), lin("b", GOLDS, 0, 199, 0, 291, True), lin("an", [(0, "#ffd34f"), (.4, "#f5b91e"), (.62, "#d8930c"), (1, "#f7bf2a")], 0, 150, 0, 200, True), k=.97, name="Card &amp; Dice")
AND = (59, 196)  # how tall the d of "and" is, and the line it stands on

def swapped():
    """The other way round: the suits are made of bulbs and the name is neon."""
    from fontTools.svgLib.path import parse_path
    from fontTools.pens.recordingPen import RecordingPen
    a, b = lay("CARD &", 92, 320, 134, 40), lay("CASINO", 92, 320, 238, 40); out = ""; sp = []; trays = ""
    for i, k in enumerate(ORDER):
        p = suit_d(k, 164+i*104, 66, 42); pen = RecordingPen(); parse_path(p, pen); q = []
        for op, c in pen.value:
            if op == "moveTo": q = [c[0]]
            elif op == "lineTo": q.append(c[0])
            elif op == "curveTo": q += bez(q[-1], c)[1:]
        if math.dist(q[0], q[-1]) > .5: q.append(q[0])
        col = "#c4142a" if i > 1 else "#241d1a"
        trays += f'<path d="{p}" fill="{col}" stroke="url(#go)" stroke-width="15" stroke-linejoin="round" filter="url(#sh)"/><path d="{p}" fill="{col}" stroke="{col}" stroke-width="8" stroke-linejoin="round"/>'
        for part in [q]:
            for x, y in along(part, 12.5):
                if all(math.hypot(x-m, y-n) > 9.5 for _, m, n in sp): sp.append((i, x, y))
    return wrap(CSS["ch"]+BUZZ, trays+lamps(sp, 4.2, lambda k, i, x, y: k, "ch", 3)+neon(d(a), "#ffb52e", "#fff8df", 8)+RED(d([q for q in b if q[0] != 4]), 8)+RED(d([q for q in b if q[0] == 4]), 8, "bz"), k=.95)

def dealt():
    """Four neon cards, lit one after another as they're dealt, over the name in bulbs."""
    a, b = lay("CARD &", 84, 320, 154), lay("CASINO", 84, 320, 250); c = ""
    for i, k in enumerate(ORDER):
        x = 161+i*106; w, h = 78, 108; y = 20
        card = f"M{x-w/2+10} {y}H{x+w/2-10}Q{x+w/2} {y} {x+w/2} {y+10}V{y+h-10}Q{x+w/2} {y+h} {x+w/2-10} {y+h}H{x-w/2+10}Q{x-w/2} {y+h} {x-w/2} {y+h-10}V{y+10}Q{x-w/2} {y} {x-w/2+10} {y}Z"
        c += f'<g transform="rotate({[-7, -2.5, 2.5, 7][i]} {x} {y+h}) translate(0 {[6, 0, 0, 6][i]})"><g class="sp" style="animation-delay:{i-4}s">{WHITE(card, 4.6)}{RED(suit_d(k, x, y+h/2, 27), 5)}</g></g>'
    return wrap(CSS["ltr"]+STEP, c+channel(a, 14, "url(#a)", "#2a1705", 4.5)+channel(b, 14, "url(#b)", "#2a1705", 4.5)+lamps(spots(a+b, 12), 4.5, lambda k, i, x, y: int((x-80)/40)*1, "ltr", 24), lin("a", GOLDS, 0, 154, 0, 238, True), lin("b", GOLDS, 0, 250, 0, 334, True), k=.96)

if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for i, fn in enumerate([polished, between, marquee, giant, swapped, dealt], 1):
        open(f"{sys.argv[1]}/{i}-{fn.__name__}.svg", "w").write(fn())
