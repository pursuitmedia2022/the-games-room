"""Six ideas for a new Trivia Games logo (Kevin, 2026-12-26).
FONT_DIR=<node_modules/@fontsource> python3 tools/hubs/trivia-logo/ideas.py <out dir>
Fonts (SIL OFL, Fontsource): rubik, fredoka, montserrat, alfa-slab-one, titan-one, baloo-2.
Each letter is its own outline, so any of them can move. Every movement loops in 4 seconds."""
import os, sys, io, math, base64
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, "../../../site")
CREAM, RED, GOLD, GREEN, INK = "#f8efdf", "#e2263c", "#f5c542", "#2fcf6b", "#14110f"
_f = {}
def font(n):
    fam, wt = n
    if n not in _f: _f[n] = TTFont(f"{os.environ['FONT_DIR']}/{fam}/files/{fam}-latin-{wt}-normal.woff2")
    return _f[n]
def letters(f, txt, cap, cx, base, track=0.0, width=None, up="H"):
    """[(char, path, x0, x1)] with capitals `cap` tall, centred on cx (by ink), standing on `base`."""
    t = font(f); gs = t.getGlyphSet(); cm = t.getBestCmap()
    b = BoundsPen(gs); gs[cm[ord(up)]].draw(b); s = cap / b.bounds[3]
    def run(s):
        x, out = 0, []
        for ch in txt:
            g = gs[cm[ord(ch)]]; bp = BoundsPen(gs); g.draw(bp)
            if not bp.bounds: x += g.width*s + track*cap; continue  # a space
            out.append((ch, g, x, x + bp.bounds[0]*s, x + bp.bounds[2]*s)); x += g.width*s + track*cap
        return out
    r = run(s)
    if width: s *= width / (r[-1][4] - r[0][3]); cap = cap; r = run(s)
    dx = cx - (r[0][3] + r[-1][4]) / 2; res = []
    for ch, g, x, a, z in r:
        p = SVGPathPen(gs, lambda v: f"{v:.1f}"); g.draw(TransformPen(p, (s, 0, 0, -s, x + dx, base)))
        res.append((ch, p.getCommands(), a + dx, z + dx))
    return res
def word(ls, fill, extra=""): return "".join(f'<path d="{d}" fill="{fill}" {extra}/>' for _, d, _, _ in ls)
def svg(css, body, defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Trivia Games"><title>Trivia Games</title><defs>{defs}</defs><style>.o{{transform-box:fill-box;transform-origin:50% 100%}}{css}</style>{body}</svg>'

def tick():
    """The V is a big green tick."""
    f = ("rubik", 900); L = letters(f, "TRI", 142, 0, 222, .035); R = letters(f, "IA", 142, 0, 222, .035)
    wl, wr = L[-1][3]-L[0][2], R[-1][3]-R[0][2]; tw = 176; gap = 4; tot = wl + wr + tw + 2*gap; x = (640-tot)/2
    a = x - L[0][2]; tx = x + wl + gap; b = tx + tw + gap - R[0][2]
    g = letters(f, "GAMES", 42, 320, 300, .42)
    d = f"M{tx+22} 156 L{tx+66} 202 L{tx+150} 62"
    css = """.t{stroke-dasharray:240;animation:dr 4s ease-out infinite}@keyframes dr{0%,8%{stroke-dashoffset:240}26%,100%{stroke-dashoffset:0}}
.p{transform-origin:320px 190px;animation:po 4s infinite}@keyframes po{0%,24%{transform:none}29%{transform:scale(1.045)}35%,100%{transform:none}}"""
    return svg(css, f'<g transform="translate(320 186) scale(.75) translate(-320 -186)"><g class="p"><g transform="translate({a:.1f} 0)">{word(L, CREAM)}</g><g transform="translate({b:.1f} 0)">{word(R, CREAM)}</g><path class="t" d="{d}" fill="none" stroke="{GREEN}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>{word(g, GREEN)}</g></g>')

def head(who, n, cx, chin, h, cls):
    im = Image.open(f"{SITE}/img/chips/{who}-{n}.webp").convert("RGBA"); im = im.crop(im.getbbox())
    b = io.BytesIO(); im.save(b, "WEBP", quality=92); w = h*im.width/im.height
    return f'<image class="{cls}" href="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" x="{cx-w/2:.1f}" y="{chin-h:.1f}" width="{w:.1f}" height="{h:.1f}"/>'
def eyes():
    """Small letters; the dots on the two i's are players."""
    L = letters(("fredoka", 700), "tr\u0131v\u0131a", 116, 320, 262, .03, 560, up="x")
    ii = [(a+z)/2 for c, _, a, z in L if c == "\u0131"]
    g = letters(("fredoka", 700), "GAMES", 36, 320, 330, .45)
    css = """.h{transform-box:fill-box;transform-origin:50% 100%;animation:ho 4s infinite}.k{animation-delay:-2s}
@keyframes ho{0%{transform:none}5%{transform:scale(1.06,.92)}13%{transform:translateY(-16px) rotate(-7deg)}21%{transform:scale(1.05,.94)}27%,100%{transform:none}}"""
    return svg(css, word(L, GOLD) + word(g, CREAM) + head("nana", 4, ii[0], 139, 102, "h") + head("wizzo", 2, ii[1], 139, 116, "h k"))

def loz(x0, x1, y, h, fill, line, w, cls=""):
    k = h*.52; m = y + h/2
    return f'<path class="{cls}" d="M{x0} {m} L{x0+k} {y} H{x1-k} L{x1} {m} L{x1-k} {y+h} H{x0+k} Z" fill="{fill}" stroke="{line}" stroke-width="{w}" stroke-linejoin="round"/>'
def chipA(cx, cy, r):
    e = "".join(f'<path d="M0 0 L{r*math.cos(math.radians(i*45-11)):.1f} {r*math.sin(math.radians(i*45-11)):.1f} A{r} {r} 0 0 1 {r*math.cos(math.radians(i*45+11)):.1f} {r*math.sin(math.radians(i*45+11)):.1f}Z" fill="#fff"/>' for i in range(8))
    a = letters(("montserrat", 900), "A", r*.86, cx, cy + r*.43)
    return f'<g transform="translate({cx} {cy})"><circle r="{r}" fill="{RED}"/>{e}<circle r="{r*.74:.1f}" fill="{RED}"/></g>{word(a, "#fff")}'
def final():
    """A quiz question and its locked-in answer."""
    f = ("montserrat", 900); L = letters(f, "TRIVIA", 84, 320, 171, .06, 400); g = letters(f, "GAMES", 38, 350, 278, .16)
    css = """.l{animation:lk 4s infinite}@keyframes lk{0%,14%{fill:#1b3fae}20%,26%{fill:#f7a81b}30%,34%{fill:#1b3fae}38%,100%{fill:#f7a81b}}"""
    line = f'<path d="M8 129H632M70 259H570" stroke="{CREAM}" stroke-width="5"/>'
    return svg(css, line + loz(34, 606, 62, 134, "#1b3fae", CREAM, 7) + word(L, "#fff") + loz(118, 522, 218, 82, "#f7a81b", CREAM, 6, "l") + word(g, INK) + chipA(190, 259, 29))

def cap():
    """School letters with a graduation cap on the A."""
    f = ("alfa-slab-one", 400); L = letters(f, "TRIVIA", 128, 300, 240, .03, 520); g = letters(f, "GAMES", 36, 300, 316, .42)
    a = L[-1]; cx = (a[2]+a[3])/2 - 2
    big = "".join(f'<path d="{d}" fill="{RED}" stroke="{CREAM}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"/>' for _, d, _, _ in L)
    c = f'''<g class="c" style="transform-origin:{cx}px 118px"><g transform="translate({cx} 118) rotate(9)"><path d="M-46 -34V4C-28 18 28 18 46 4V-34Z" fill="#274b9c"/><path d="M0 -78L98 -44L0 -10L-98 -44Z" fill="#3d6fd6" stroke="{CREAM}" stroke-width="5" stroke-linejoin="round"/>
<g class="s" style="transform-origin:0px -44px"><path d="M0 -44Q-44 -40 -72 -28V14" fill="none" stroke="{GOLD}" stroke-width="6" stroke-linecap="round"/><path d="M-72 10L-83 42H-61Z" fill="{GOLD}" stroke="{GOLD}" stroke-width="4" stroke-linejoin="round"/></g><circle cy="-44" r="7" fill="{GOLD}"/></g></g>'''
    css = """.c{animation:ca 4s infinite}@keyframes ca{0%,10%{transform:none}22%{transform:translateY(-34px) rotate(-14deg)}34%{transform:none}38%{transform:translateY(-5px)}42%,100%{transform:none}}
.s{animation:sw 4s infinite}@keyframes sw{0%,12%{transform:none}22%{transform:rotate(-8deg)}36%{transform:rotate(7deg)}46%{transform:rotate(-4deg)}56%,100%{transform:none}}"""
    return svg(css, big + word(g, CREAM) + c)

def brain():
    """A brain in a sweatband, in training."""
    f = ("titan-one", 400); L = letters(f, "TRIVIA", 108, 320, 262, .03, 520); g = letters(f, "GAMES", 38, 320, 330, .4)
    P, D = "#ff86b3", "#d94f86"
    lumps = [(-104,-12,40),(-92,-58,40),(-54,-92,42),(-6,-104,44),(46,-94,42),(88,-60,42),(106,-14,40),(60,-20,60),(-50,-20,62),(0,-40,60)]
    out = "".join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in lumps)
    folds = '<path d="M2 -146C-12 -124 14 -112 2 -88M-30 -118C-56 -120 -58 -92 -36 -86M-92 -86C-72 -84 -66 -66 -80 -54M-116 -48C-96 -52 -88 -40 -92 -30M32 -118C60 -122 62 -94 38 -86M96 -90C74 -86 68 -68 82 -56M120 -50C100 -54 92 -42 94 -30M-52 -62C-38 -66 -28 -58 -30 -48M54 -62C40 -66 30 -58 32 -48"/>'
    band = f'<path d="M-146 -32Q0 -58 146 -32L142 8Q0 -18 -142 8Z" fill="{RED}"/><path d="M-145 -19Q0 -45 145 -19L144 -7Q0 -33 -144 -7Z" fill="{CREAM}"/>'
    drops = f'<g fill="#62cbf2"><path class="d" d="M-176 -76q-14 20 0 26q14 -6 0 -26z"/><path class="d e" d="M178 -84q-14 20 0 26q14 -6 0 -26z"/></g>'
    css = """.b{transform-box:fill-box;transform-origin:50% 100%;animation:br 1s ease-in-out infinite}@keyframes br{0%,100%{transform:none}50%{transform:scale(1.035,1.06)}}
.d{animation:dp 2s infinite}.e{animation-delay:-1s}@keyframes dp{0%{transform:translateY(-14px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateY(22px);opacity:0}}"""
    big = "".join(f'<path d="{d}" fill="{CREAM}" stroke="{INK}" stroke-width="16" stroke-linejoin="round" paint-order="stroke"/>' for _, d, _, _ in L)
    return svg(css, f'<g transform="translate(320 164)"><g class="b"><g fill="{P}" clip-path="url(#bc)">{out}</g><g fill="none" stroke="{D}" stroke-width="8" stroke-linecap="round">{folds}</g>{band}</g>{drops}</g>' + big + word(g, "#ff86b3"), '<clipPath id="bc"><path d="M-170 -170H170V-28L142 4Q0 -22 -142 4L-170 -28Z"/></clipPath>')

def shout():
    """Two speech bubbles: the question, and somebody shouting the answer."""
    f = ("baloo-2", 800); L = letters(f, "TRIVIA", 104, 310, 184, .03, 430); g = letters(f, "GAMES", 44, 422, 306, .1)
    css = """.q,.r{transform-box:fill-box}.q{transform-origin:12% 100%;animation:q 4s infinite}.r{transform-origin:88% 100%;animation:r 4s infinite}
@keyframes q{0%,4%{transform:none}10%{transform:scale(1.05) rotate(-2deg)}18%,100%{transform:none}}@keyframes r{0%,24%{transform:none}30%{transform:scale(1.14) rotate(4deg)}35%{transform:scale(.97) rotate(-1deg)}40%,100%{transform:none}}"""
    a = f'<g class="q"><path d="M88 34H532A46 46 0 0 1 578 80V172A46 46 0 0 1 532 218H168L96 276L108 218H88A46 46 0 0 1 42 172V80A46 46 0 0 1 88 34Z" fill="#7a45e6"/>{word(L, "#fff")}</g>'
    b = f'<g class="r"><path d="M302 236H542A32 32 0 0 1 574 268V300A32 32 0 0 1 550 331L584 358L508 332H302A32 32 0 0 1 270 300V268A32 32 0 0 1 302 236Z" fill="{GOLD}" stroke="{INK}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"/>{word(g, INK)}</g>'
    return svg(css, f'<g transform="translate(16 4) scale(.95)">{a}{b}</g>')

if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for i, fn in enumerate([tick, eyes, final, cap, brain, shout], 1):
        open(f"{sys.argv[1]}/{i}-{fn.__name__}.svg", "w").write(fn())
