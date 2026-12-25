"""Generate The Games Room's animated game logos as self-contained SVGs.

Text is converted to paths, so the logos look the same everywhere with no web fonts.
Animations are CSS inside each SVG, so they play even when the logo is shown with <img>.

Fonts (all SIL Open Font Licence) come from Fontsource:
  mkdir -p fonts && cd fonts && for f in anton unbounded outfit bebas-neue syne big-shoulders-display; do
    npm pack @fontsource/$f@5.3.0 && mkdir -p x/fontsource-$f-5.3.0 && tar xzf fontsource-$f-5.3.0.tgz -C x/fontsource-$f-5.3.0; done
Then: pip install fonttools brotli && FONT_DIR=fonts/x python3 tools/logos/generate.py site/brand/games
"""
import math, os, sys, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FD = os.environ.get("FONT_DIR", os.path.join(os.path.dirname(__file__), "fonts/x"))
class Fonts(dict):
    """The lettering by short name, opened when it's first used."""
    def __missing__(self, k):
        pkg, file = FILES[k]; self[k] = TTFont(f"{FD}/fontsource-{pkg}-5.3.0/package/files/{file}"); return self[k]

FILES = {
    "anton": ("anton", "anton-latin-400-normal.woff"),
    "bebas": ("bebas-neue", "bebas-neue-latin-400-normal.woff"),
    "unb9": ("unbounded", "unbounded-latin-900-normal.woff"),
    "unb7": ("unbounded", "unbounded-latin-700-normal.woff"),
    "out8": ("outfit", "outfit-latin-800-normal.woff"),
    "out7": ("outfit", "outfit-latin-700-normal.woff"),
    "syne8": ("syne", "syne-latin-800-normal.woff"),
    "bs9": ("big-shoulders-display", "big-shoulders-display-latin-900-normal.woff"),
    "right": ("righteous", "righteous-latin-400-normal.woff"),
    "titan": ("titan-one", "titan-one-latin-400-normal.woff"),
    "lime": ("limelight", "limelight-latin-400-normal.woff"),
    "shrik": ("shrikhand", "shrikhand-latin-400-normal.woff"),
}
FONTS = Fonts()
W, H = 640, 360
fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")

def adv(font, ch, size):
    f = FONTS[font]; return f["hmtx"][f.getBestCmap()[ord(ch)]][0] * size / f["head"].unitsPerEm

def measure(font, txt, size, track=0.0):
    return sum(adv(font, c, size) for c in txt) + track * size * (len(txt) - 1)

def glyph(font, ch, size, x=0, y=0, skew=0.0, sy=1.0):
    """Path for one character with its baseline-left at (x, y)."""
    f = FONTS[font]; gs = f.getGlyphSet(); s = size / f["head"].unitsPerEm
    pen = SVGPathPen(gs, ntos=fmt); k = math.tan(math.radians(-skew))  # negative skew = forward italic
    gs[f.getBestCmap()[ord(ch)]].draw(TransformPen(pen, (s, 0, k * s * sy, -s * sy, x, y)))
    return pen.getCommands()

def text(font, txt, size, x=0, y=0, track=0.0, anchor="start", skew=0.0, maxw=None, sy=1.0):
    if maxw and measure(font, txt, size, track) > maxw:
        size *= maxw / measure(font, txt, size, track)
    w = measure(font, txt, size, track)
    cx = x - (w / 2 if anchor == "middle" else w if anchor == "end" else 0)
    out = []
    for ch in txt:
        if ch != " ": out.append(glyph(font, ch, size, cx, y, skew, sy))
        cx += adv(font, ch, size) + track * size
    return " ".join(out), w, size

def P(d, **a):
    return '<path d="%s" %s/>' % (d, " ".join(f'{k.rstrip("_").replace("_", "-")}="{v}"' for k, v in a.items()))

def star(x, y, r, cls="", fill="#fff"):
    q = r * 0.16
    d = f"M{fmt(x)},{fmt(y-r)} Q{fmt(x+q)},{fmt(y-q)} {fmt(x+r)},{fmt(y)} Q{fmt(x+q)},{fmt(y+q)} {fmt(x)},{fmt(y+r)} Q{fmt(x-q)},{fmt(y+q)} {fmt(x-r)},{fmt(y)} Q{fmt(x-q)},{fmt(y-q)} {fmt(x)},{fmt(y-r)}Z"
    return f'<path class="{cls}" d="{d}" fill="{fill}"/>'

def lin(id_, stops, x1=0, y1=0, x2=0, y2=1, units=None):
    u = f' gradientUnits="userSpaceOnUse"' if units else ""
    s = "".join(f'<stop offset="{o}" stop-color="{c}"{"" if op is None else f" stop-opacity=\"{op}\""}/>' for o, c, op in stops)
    return f'<linearGradient id="{id_}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"{u}>{s}</linearGradient>'

def glow(id_, sd, color=None, strength=1):
    flood = f'<feFlood flood-color="{color}"/><feComposite in2="b" operator="in" result="b"/>' if color else ""
    merge = "".join('<feMergeNode in="b"/>' for _ in range(strength))
    return f'<filter id="{id_}" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur in="SourceAlpha" stdDeviation="{sd}" result="b"/>{flood}<feMerge>{merge}<feMergeNode in="SourceGraphic"/></feMerge></filter>'

def shadow(id_, dy=6, sd=6, op=.6):
    return f'<filter id="{id_}" x="-20%" y="-40%" width="140%" height="200%"><feDropShadow dx="0" dy="{dy}" stdDeviation="{sd}" flood-color="#000" flood-opacity="{op}"/></filter>'

# Animations always play: they are part of the logo (Kevin wants them moving even when the
# computer's "animation effects" setting is off, as The Collection's logos do).
REDUCE = ""

def svg(title, defs, css, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">
<title>{title}</title>
<defs>{defs}</defs>
<style>
[class] {{ transform-box: fill-box; transform-origin: center; }}
{css}
{REDUCE}
</style>
{body}
</svg>
'''

GOLD = [(0, "#fff7d6", None), (.28, "#f7d77e", None), (.55, "#d9a640", None), (.56, "#b98322", None), (1, "#f2c65e", None)]
LOGOS = {}
def logo(fn): LOGOS[fn.__name__.replace("_", "-")] = fn; return fn

# 1. Final Reel: jaunty hillside-sign letters in polished gold, twinkling sparkles and a shine sweep.
@logo
def final_reel():
    g = "fr"; size = 132; font = "anton"
    letters = "FINAL REEL"
    # per-letter (baseline lift, rotation, height scale): uneven like a sign on a hill
    lay = [(-2, -4, .92), (8, 3, .96), (14, -2, 1.0), (22, 2, 1.06), (16, -3, 1.0), None,
           (24, 3, 1.08), (16, -2, 1.0), (10, 3, .96), (-2, -5, .9)]
    tr = 0.08; gap = 0.30
    total = sum(adv(font, c, size) for c in letters if c != " ") + gap * size + tr * size * (len(letters) - 2)
    x = (W - total) / 2; base = 238; paths = []
    for ch, l in zip(letters, lay):
        if ch == " ": x += gap * size; continue
        lift, rot, sy = l; a = adv(font, ch, size)
        d = glyph(font, ch, size, x, base - lift, 0, sy)
        paths.append((d, x + a / 2, base - lift - size * .35, rot))
        x += a + tr * size
    letters_svg = "".join(f'<path d="{d}" transform="rotate({r} {fmt(cx)} {fmt(cy)})"/>' for d, cx, cy, r in paths)
    defs = lin(f"{g}-gold", GOLD, 0, 96, 0, 250, True) + shadow(f"{g}-sh", 7, 6, .75) + glow(f"{g}-glow", 3, "#fff3c0", 2) + \
        lin(f"{g}-shine", [(0, "#fff", 0), (.5, "#fff", .85), (1, "#fff", 0)], 0, 0, 1, 0) + \
        f'<clipPath id="{g}-clip">{letters_svg}</clipPath>'
    stars = [(108, 150, 20), (178, 205, 11), (262, 96, 22), (330, 168, 9), (378, 104, 18), (452, 136, 12), (520, 214, 16), (560, 150, 9), (226, 232, 8)]
    stars_svg = "".join(f'<g class="tw" style="animation-delay:{i*0.37:.2f}s">{star(x, y, r, fill="#fffbe8")}</g>' for i, (x, y, r) in enumerate(stars))
    css = """
.tw { animation: tw 2.6s ease-in-out infinite; opacity: 0; }
@keyframes tw { 0%,100% { opacity: 0; transform: scale(.2) rotate(0deg); } 45% { opacity: 1; transform: scale(1) rotate(45deg); } 60% { opacity: .9; transform: scale(.85) rotate(60deg); } }
.shine { animation: shine 4.5s ease-in-out infinite; }
@keyframes shine { 0% { transform: translateX(-260px) skewX(-20deg); } 45%,100% { transform: translateX(760px) skewX(-20deg); } }
"""
    body = f'''<g filter="url(#{g}-sh)"><g fill="url(#{g}-gold)">{letters_svg}</g></g>
<g clip-path="url(#{g}-clip)"><rect class="shine" x="0" y="60" width="90" height="220" fill="url(#{g}-shine)" opacity=".7"/></g>
<g filter="url(#{g}-glow)">{stars_svg}</g>'''
    return svg("Final Reel", defs, css, body)

# 2. One Take: chrome action-movie italic with a red swoosh that slashes in, plus a chrome glint.
@logo
def one_take():
    g = "ot"
    d, w, sz = text("anton", "ONE TAKE", 128, 320, 222, track=0.02, anchor="middle", skew=-14, maxw=540)
    chrome = [(0, "#ffffff", None), (.38, "#e4e9f0", None), (.5, "#8a93a3", None), (.52, "#3a3f4a", None), (.7, "#9aa3b2", None), (1, "#f4f6fa", None)]
    defs = lin(f"{g}-chrome", chrome, 0, 120, 0, 226, True) + shadow(f"{g}-sh", 6, 5, .8) + \
        lin(f"{g}-red", [(0, "#ff2d2d", .2), (.1, "#ff2d2d", None), (.75, "#ff5a36", None), (1, "#ffb03d", .3)], 0, 0, 1, 0) + \
        glow(f"{g}-rg", 5, "#ff3b30", 2) + \
        lin(f"{g}-glint", [(0, "#fff", 0), (.5, "#fff", 1), (1, "#fff", 0)], 0, 0, 1, 0) + \
        f'<clipPath id="{g}-clip"><path d="{d}"/></clipPath>'
    x0 = 320 - w / 2
    swoosh = f"M{fmt(x0-10)},258 C{fmt(x0+120)},240 {fmt(x0+w*0.6)},238 {fmt(x0+w+28)},230 L{fmt(x0+w+20)},246 C{fmt(x0+w*0.6)},254 {fmt(x0+140)},262 {fmt(x0-10)},272 Z"
    css = """
.sw { animation: sw 5s cubic-bezier(.2,.9,.2,1) infinite; }
@keyframes sw { 0% { clip-path: inset(0 100% 0 0); opacity: 1; } 14%,88% { clip-path: inset(0 0 0 0); opacity: 1; } 100% { clip-path: inset(0 0 0 0); opacity: 0; } }
.gl { animation: gl 5s ease-in-out infinite; }
@keyframes gl { 0%,18% { transform: translateX(-200px) skewX(-25deg); } 48%,100% { transform: translateX(760px) skewX(-25deg); } }
.spark { animation: sp 5s ease-out infinite; opacity: 0; }
@keyframes sp { 12% { opacity: 0; transform: scale(.2); } 16% { opacity: 1; transform: scale(1.2) rotate(30deg); } 26%,100% { opacity: 0; transform: scale(.4) rotate(60deg); } }
"""
    speed = "".join(f'<rect x="{x}" y="{y}" width="{l}" height="3" rx="1.5" fill="#fff" opacity="{o}"/>' for x, y, l, o in [(40, 150, 70, .25), (24, 176, 90, .18), (52, 202, 56, .22)])
    body = f'''{speed}
<g filter="url(#{g}-sh)"><path d="{d}" fill="url(#{g}-chrome)" stroke="#11141a" stroke-width="2.5" paint-order="stroke"/></g>
<g clip-path="url(#{g}-clip)"><rect class="gl" x="0" y="100" width="60" height="140" fill="url(#{g}-glint)" opacity=".9"/></g>
<g filter="url(#{g}-rg)"><path class="sw" d="{swoosh}" fill="url(#{g}-red)"/></g>
<g class="spark">{star(x0 + w + 20, 240, 16, fill="#fff")}</g>'''
    return svg("One Take", defs, css, body)

# 3. Picture This: neon tube lettering, pink and ice blue, with a buzzing flicker.
@logo
def picture_this():
    g = "pt"
    d1, w1, _ = text("unb9", "PICTURE", 100, 320, 170, track=0.0, anchor="middle", maxw=560)
    d2, _, _ = text("unb9", "THIS", 120, 320, 292, track=0.12, anchor="middle", maxw=420)
    defs = glow(f"{g}-pk", 8, "#ff4fa3", 3) + glow(f"{g}-bl", 8, "#4fd8ff", 3)
    def neon(d, core, tube, cls):
        return f'''<g class="{cls}"><path d="{d}" fill="none" stroke="{tube}" stroke-width="7" stroke-linejoin="round" filter="url(#{g}-{"pk" if cls.startswith("p") else "bl"})"/>
<path d="{d}" fill="none" stroke="{core}" stroke-width="2.2" stroke-linejoin="round"/></g>'''
    css = """
.p1 { animation: hum 3s ease-in-out infinite; }
.b1 { animation: flick 4.2s linear infinite; }
@keyframes hum { 0%,100% { opacity: 1; } 50% { opacity: .86; } }
@keyframes flick { 0%,18%,22%,24%,62%,64%,100% { opacity: 1; } 20%,23%,63% { opacity: .25; } }
"""
    body = f'''{neon(d1, "#ffe3f1", "#ff4fa3", "p1")}
{neon(d2, "#e6fbff", "#4fd8ff", "b1")}'''
    return svg("Picture This", defs, css, body)

# 4. Lie Detector: heavy red LIE, white DETECTOR, live polygraph line that sweeps across.
@logo
def lie_detector():
    g = "ld"
    d1, _, _ = text("unb9", "LIE", 150, 320, 176, track=.04, anchor="middle")
    d2, _, _ = text("unb9", "DETECTOR", 100, 320, 306, track=.04, anchor="middle", maxw=560)
    rnd = random.Random(3); pts = []; x = 40
    while x <= 600:
        spike = 0
        if 300 < x < 372: spike = rnd.choice([-1, 1]) * rnd.uniform(14, 26)
        if 500 < x < 530: spike = rnd.choice([-1, 1]) * rnd.uniform(5, 10)
        pts.append(f"{x},{fmt(212 + spike + rnd.uniform(-1.2, 1.2))}"); x += 8
    line = " ".join(pts)
    defs = glow(f"{g}-r", 4, "#ff2e4d", 1) + shadow(f"{g}-sh", 5, 5, .7) + \
        lin(f"{g}-red", [(0, "#ff5a6e", None), (1, "#e0122f", None)], 0, 0, 0, 1)
    css = """
.trace { stroke-dasharray: 900; stroke-dashoffset: 900; animation: draw 3.2s linear infinite; }
@keyframes draw { 0% { stroke-dashoffset: 900; opacity: 1; } 70% { stroke-dashoffset: 0; opacity: 1; } 92% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
.lie { animation: jolt 3.2s ease-out infinite; }
@keyframes jolt { 0%,8% { transform: none; } 10% { transform: translate(-3px,1px) skewX(-6deg); } 12% { transform: translate(3px,-1px); } 14%,100% { transform: none; } }
.dot { animation: dot 3.2s linear infinite; }
"""
    body = f'''<polyline points="{line}" fill="none" stroke="#ff2e4d" stroke-opacity=".18" stroke-width="2.5"/>
<g filter="url(#{g}-sh)"><path class="lie" d="{d1}" fill="url(#{g}-red)"/><path d="{d2}" fill="#f7f3ea"/></g>
<polyline class="trace" points="{line}" fill="none" stroke="#ff2e4d" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" filter="url(#{g}-r)"/>'''
    return svg("Lie Detector", defs, css, body)

# 5. Double Bill: gold ticket frame with chasing marquee bulbs.
@logo
def double_bill():
    g = "db"
    d1, w1, s = text("anton", "DOUBLE", 104, 0, 0, track=.02)
    d2, w2, _ = text("anton", "BILL", 104, 0, 0, track=.02)
    gapw = 22; tw = w1 + w2 + gapw
    fx, fw = 320 - tw / 2 - 36, tw + 72; fy, fh = 106, 150
    d1, _, _ = text("anton", "DOUBLE", 104, fx + 36, 226, track=.02)
    d2, _, _ = text("anton", "BILL", 104, fx + 36 + w1 + gapw, 226, track=.02)
    defs = lin(f"{g}-gold", GOLD, 0, fy, 0, fy + fh, True) + glow(f"{g}-bulb", 4, "#ffd27a", 2) + shadow(f"{g}-sh", 6, 6, .7)
    bulbs = []; n = 0; step = 22
    xs = [fx + 14 + i * step for i in range(int((fw - 28) / step) + 1)]
    ys = [fy + 14 + i * step for i in range(1, int((fh - 28) / step))]
    ring = [(x, fy + 14) for x in xs] + [(fx + fw - 14, y) for y in ys] + [(x, fy + fh - 14) for x in reversed(xs)] + [(fx + 14, y) for y in reversed(ys)]
    for i, (x, y) in enumerate(ring):
        bulbs.append(f'<circle class="bulb" style="animation-delay:{(i % 3) * 0.25:.2f}s" cx="{fmt(x)}" cy="{fmt(y)}" r="4.2" fill="#fff4d0"/>')
    css = """
.bulb { animation: chase .75s steps(1) infinite; }
@keyframes chase { 0% { opacity: 1; } 33% { opacity: .25; } 66% { opacity: .25; } }
.pulse { animation: pulse 2.4s ease-in-out infinite; }
@keyframes pulse { 0%,100% { opacity: .35; } 50% { opacity: .75; } }
"""
    body = f'''<rect class="pulse" x="{fmt(fx-10)}" y="{fy-10}" width="{fmt(fw+20)}" height="{fh+20}" rx="26" fill="none" stroke="#ffcf6a" stroke-width="10" opacity=".4" filter="url(#{g}-bulb)"/>
<rect x="{fmt(fx)}" y="{fy}" width="{fmt(fw)}" height="{fh}" rx="20" fill="#16110a" stroke="url(#{g}-gold)" stroke-width="6"/>
<g filter="url(#{g}-bulb)">{"".join(bulbs)}</g>
<g filter="url(#{g}-sh)"><path d="{d1}" fill="#f7f3ea"/><path d="{d2}" fill="url(#{g}-gold)"/></g>'''
    return svg("Double Bill", defs, css, body)

# 6. Sound Check: bold sunset-gradient type over a bouncing equaliser.
@logo
def sound_check():
    g = "sc"
    s = 100; w1 = measure("syne8", "SOUND", s); w2 = measure("syne8", "CHECK", s)
    s = s * 560 / max(w1, w2) * .82
    d1, _, _ = text("syne8", "SOUND", s, 320, 168, anchor="middle")
    d2, _, _ = text("syne8", "CHECK", s, 320, 250, anchor="middle")
    defs = lin(f"{g}-sun", [(0, "#ffd36b", None), (.5, "#ff7a8a", None), (1, "#c45cff", None)], 0, 180, 0, 252, True) + \
        lin(f"{g}-eq", [(0, "#ff7a8a", None), (1, "#c45cff", .4)], 0, 0, 0, 1) + shadow(f"{g}-sh", 6, 6, .7) + glow(f"{g}-gl", 8, "#ff5fa2", 1)
    bars = []; n = 30
    for i in range(n):
        x = 50 + i * 18.3; h = 16 + 40 * abs(math.sin(i * 1.7))
        bars.append(f'<rect class="eq" style="animation-delay:-{(i*0.137)%1.1:.2f}s;animation-duration:{0.8 + (i % 5) * 0.12:.2f}s" x="{fmt(x)}" y="{fmt(318-h)}" width="9" height="{fmt(h)}" rx="4.5" fill="url(#{g}-eq)"/>')
    css = """
.eq { transform-origin: 50% 100%; animation: eq 1s ease-in-out infinite alternate; }
@keyframes eq { 0% { transform: scaleY(.25); } 100% { transform: scaleY(1); } }
.note { animation: float 3s ease-in-out infinite; }
@keyframes float { 0%,100% { transform: translateY(0) rotate(-8deg); } 50% { transform: translateY(-10px) rotate(6deg); } }
"""
    note = '<path d="M0,0 V-34 L22,-40 V-8" fill="none" stroke="#ffd36b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="-6" cy="0" rx="9" ry="7" fill="#ffd36b"/><ellipse cx="16" cy="-6" rx="9" ry="7" fill="#ffd36b"/>'
    body = f'''<g opacity=".9">{"".join(bars)}</g>
<g filter="url(#{g}-sh)"><path d="{d1}" fill="#f7f3ea"/><path d="{d2}" fill="url(#{g}-sun)" filter="url(#{g}-gl)"/></g>
<g transform="translate(560 92)"><g class="note">{note}</g></g>'''
    return svg("Sound Check", defs, css, body)

# 7. Timeline: epic tracked type, a lens flare sweeping, era markers lighting in order.
@logo
def timeline():
    g = "tl"
    d, w, s = text("unb7", "TIMELINE", 92, 320, 200, track=.1, anchor="middle", maxw=580)
    defs = lin(f"{g}-steel", [(0, "#ffffff", None), (.55, "#e9e2ff", None), (.56, "#b7a6f2", None), (1, "#f1ecff", None)], 0, 140, 0, 198, True) + \
        lin(f"{g}-line", [(0, "#a58bff", 0), (.12, "#a58bff", None), (.88, "#a58bff", None), (1, "#a58bff", 0)], 0, 0, 1, 0) + \
        f'<radialGradient id="{g}-flare"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".25" stop-color="#ffe2a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>' + \
        shadow(f"{g}-sh", 6, 6, .7) + glow(f"{g}-gl", 5, "#ffcf8a", 2)
    marks = "".join(f'<circle class="mk" style="animation-delay:{i*0.5:.1f}s" cx="{x}" cy="250" r="8" fill="#ffcf8a"/>' for i, x in enumerate([110, 250, 390, 530]))
    css = """
.mk { opacity: .25; animation: mk 4s ease-in-out infinite; }
@keyframes mk { 0%,5% { opacity: .25; transform: scale(.7); } 12%,70% { opacity: 1; transform: scale(1.15); } 85%,100% { opacity: .25; transform: scale(.7); } }
.flare { animation: flare 4s ease-in-out infinite; }
@keyframes flare { 0% { transform: translateX(-260px); opacity: 0; } 15% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translateX(260px); opacity: 0; } }
"""
    body = f'''<rect x="40" y="248" width="560" height="4" rx="2" fill="url(#{g}-line)"/>
<g filter="url(#{g}-gl)">{marks}</g>
<g filter="url(#{g}-sh)"><path d="{d}" fill="url(#{g}-steel)"/></g>
<g class="flare"><ellipse cx="320" cy="132" rx="160" ry="5" fill="url(#{g}-flare)"/><circle cx="320" cy="132" r="26" fill="url(#{g}-flare)"/></g>'''
    return svg("Timeline", defs, css, body)

# 8. Odd One Out: "OUT" jumps out of line under a spotlight.
@logo
def odd_one_out():
    g = "oo"
    d1, w1, s = text("out8", "ODD ONE", 104, 0, 0, track=-.01)
    d2, w2, _ = text("out8", "OUT", 104, 0, 0, track=-.01)
    gapw = 26; tw = w1 + w2 + gapw
    if tw > 570: s = 104 * 570 / tw
    d1, w1, _ = text("out8", "ODD ONE", s, 0, 0, track=-.01); d2, w2, _ = text("out8", "OUT", s, 0, 0, track=-.01)
    d1, _, _ = text("out8", "ODD ONE", 112, 320, 178, track=-.01, anchor="middle", maxw=540)
    d2, _, _ = text("out8", "OUT", 120, 320, 300, track=.04, anchor="middle")
    ox = 320
    defs = lin(f"{g}-y", [(0, "#fff3a8", None), (1, "#ffb020", None)], 0, 0, 0, 1) + \
        lin(f"{g}-beam", [(0, "#fff", 0), (1, "#fff", .28)], 0, 0, 0, 1) + shadow(f"{g}-sh", 6, 6, .7) + glow(f"{g}-gl", 7, "#ffc83d", 1)
    css = """
.out { animation: hop 2.8s cubic-bezier(.3,1.6,.5,1) infinite; }
@keyframes hop { 0%,40%,100% { transform: translateY(0) rotate(0deg); } 55% { transform: translateY(-26px) rotate(8deg); } 70% { transform: translateY(-6px) rotate(6deg); } 85% { transform: translateY(0) rotate(0deg); } }
.beam { animation: beam 2.8s ease-in-out infinite; }
@keyframes beam { 0%,30%,100% { opacity: .35; } 55%,75% { opacity: 1; } }
"""
    body = f'''<path class="beam" d="M{fmt(ox-26)},10 H{fmt(ox+26)} L{fmt(ox+130)},310 H{fmt(ox-130)} Z" fill="url(#{g}-beam)"/>
<ellipse class="beam" cx="{fmt(ox)}" cy="310" rx="130" ry="12" fill="#fff" opacity=".2"/>
<g filter="url(#{g}-sh)"><path d="{d1}" fill="#f7f3ea"/><g class="out"><path d="{d2}" fill="url(#{g}-y)" filter="url(#{g}-gl)"/></g></g>'''
    return svg("Odd One Out", defs, css, body)

# 9. Close Call: gold thriller type, a target reticle that hunts and locks on.
@logo
def close_call():
    g = "cc"
    d, w, s = text("anton", "CLOSE CALL", 132, 320, 236, track=.03, anchor="middle", maxw=560)
    defs = lin(f"{g}-gold", GOLD, 0, 128, 0, 238, True) + shadow(f"{g}-sh", 7, 6, .75) + glow(f"{g}-r", 4, "#ff3b30", 2) + \
        lin(f"{g}-shine", [(0, "#fff", 0), (.5, "#fff", .8), (1, "#fff", 0)], 0, 0, 1, 0) + f'<clipPath id="{g}-clip"><path d="{d}"/></clipPath>'
    css = """
.ret { animation: hunt 4s cubic-bezier(.6,0,.2,1) infinite; }
@keyframes hunt { 0% { transform: translate(-150px,-30px); } 25% { transform: translate(110px,20px); } 45% { transform: translate(-30px,-12px); } 60%,100% { transform: translate(0,0); } }
.lock { animation: lock 4s ease-out infinite; }
@keyframes lock { 0%,58% { opacity: 0; transform: scale(1.8); } 66% { opacity: 1; transform: scale(1); } 90% { opacity: 1; } 100% { opacity: 0; } }
.shine { animation: shine 4s ease-in-out infinite; }
@keyframes shine { 0%,60% { transform: translateX(-200px) skewX(-20deg); } 100% { transform: translateX(760px) skewX(-20deg); } }
"""
    rx, ry = 410, 120
    ret = f'''<g class="ret"><g filter="url(#{g}-r)" fill="none" stroke="#ff3b30" stroke-width="3.5">
<circle cx="{rx}" cy="{ry}" r="30"/><path d="M{rx},{ry-44} V{ry-18} M{rx},{ry+18} V{ry+44} M{rx-44},{ry} H{rx-18} M{rx+18},{ry} H{rx+44}"/></g>
<circle cx="{rx}" cy="{ry}" r="4" fill="#ff3b30"/><circle class="lock" cx="{rx}" cy="{ry}" r="40" fill="none" stroke="#ff8a7a" stroke-width="2"/></g>'''
    body = f'''<g filter="url(#{g}-sh)"><path d="{d}" fill="url(#{g}-gold)"/></g>
<g clip-path="url(#{g}-clip)"><rect class="shine" x="0" y="100" width="80" height="160" fill="url(#{g}-shine)" opacity=".7"/></g>
{ret}'''
    return svg("Close Call", defs, css, body)

# 10. The Ladder: big italic action type, green rungs lighting up to the top and a star burst.
@logo
def the_ladder():
    g = "lad"
    d0, _, _ = text("out7", "THE", 34, 72, 108, track=.5, skew=-10)
    d1, w, s = text("bs9", "LADDER", 178, 64, 270, skew=-10, maxw=390)
    defs = lin(f"{g}-g", [(0, "#d9ffc8", None), (1, "#3fbf5a", None)], 0, 0, 0, 1) + \
        lin(f"{g}-w", [(0, "#ffffff", None), (.6, "#eef6ea", None), (1, "#b9d8b0", None)], 0, 110, 0, 272, True) + shadow(f"{g}-sh", 7, 6, .75) + glow(f"{g}-gl", 6, "#8dff7a", 2)
    rungs = []
    for i in range(6):
        x = 486 + i * 22; h = 52 + i * 34
        rungs.append(f'<rect class="rung" style="animation-delay:{i*0.28:.2f}s" x="{x}" y="{276-h}" width="15" height="{h}" rx="4" fill="url(#{g}-g)"/>')
    css = """
.rung { opacity: .22; animation: climb 3.4s ease-out infinite; }
@keyframes climb { 0% { opacity: .22; } 8%,65% { opacity: 1; } 85%,100% { opacity: .22; } }
.burst { opacity: 0; animation: burst 3.4s ease-out infinite; }
@keyframes burst { 0%,46% { opacity: 0; transform: scale(.2) rotate(0deg); } 54% { opacity: 1; transform: scale(1.25) rotate(40deg); } 75% { opacity: .9; transform: scale(1) rotate(80deg); } 90%,100% { opacity: 0; transform: scale(.5) rotate(110deg); } }
"""
    body = f'''<g filter="url(#{g}-gl)">{"".join(rungs)}</g>
<g class="burst" filter="url(#{g}-gl)">{star(602, 76, 22, fill="#ffffff")}</g>
<path d="{d0}" fill="#8dff7a"/>
<g filter="url(#{g}-sh)"><path d="{d1}" fill="url(#{g}-w)"/></g>'''
    return svg("The Ladder", defs, css, body)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for name, fn in LOGOS.items():
        with open(os.path.join(out, f"{name}.svg"), "w") as fh: fh.write(fn())
    print("wrote", len(LOGOS))
