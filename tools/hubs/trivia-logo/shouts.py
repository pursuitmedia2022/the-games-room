"""Eight versions of "Shout It Out" (Kevin picked it 2026-12-26 and asked for "a bunch of versions").
FONT_DIR=<node_modules/@fontsource> python3 tools/hubs/trivia-logo/shouts.py <out dir>
Extra fonts to ideas.py: bangers, luckiest-guy."""
import os, sys, math
from ideas import letters, word, svg, head, CREAM, RED, GOLD, INK
PURPLE, PINK, TEAL, BLUE = "#7a45e6", "#ff5fa2", "#22c3b6", "#2f7bf0"
POP = """.q,.r{transform-box:fill-box}.q{transform-origin:12% 100%;animation:q 4s infinite}.r{transform-origin:88% 100%;animation:r 4s infinite}
@keyframes q{0%,4%{transform:none}10%{transform:scale(1.04) rotate(-2deg)}18%,100%{transform:none}}@keyframes r{0%,24%{transform:none}30%{transform:scale(1.12) rotate(4deg)}35%{transform:scale(.97) rotate(-1deg)}40%,100%{transform:none}}"""
def bub(x, y, w, h, r, fill, tail="", extra=""):
    """Rounded bubble; tail = (x1, x2, tipx, tipy) on the bottom edge."""
    b = y + h; t = f"H{tail[1]}L{tail[2]} {tail[3]}L{tail[0]} {b}" if tail else ""
    return f'<path d="M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{b-r}A{r} {r} 0 0 1 {x+w-r} {b}{t}H{x+r}A{r} {r} 0 0 1 {x} {b-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z" fill="{fill}" stroke-linejoin="round" {extra}/>'
def burst(cx, cy, rx, ry, n, k, fill, extra="", rot=0):
    p = []
    for i in range(2*n):
        a = math.radians(rot + 180*i/n); s = 1 + (.07 if i % 4 == 0 else 0) if i % 2 == 0 else k
        p.append(f"{cx+rx*s*math.cos(a):.1f} {cy+ry*s*math.sin(a):.1f}")
    return f'<path d="M{"L".join(p)}Z" fill="{fill}" stroke-linejoin="round" {extra}/>'
OUT = f'stroke="{INK}" stroke-width="12" paint-order="stroke"'
BAL = ("baloo-2", 800)

def loud():
    """The answer is a spiky shout."""
    L = letters(BAL, "TRIVIA", 104, 306, 160, .03, 430); g = letters(("luckiest-guy", 400), "GAMES", 46, 424, 293, .06)
    return svg(POP + ".r{transform-origin:50% 50%}", f'<g class="q">{bub(40, 26, 532, 176, 46, PURPLE, (92, 156, 74, 262))}{word(L, "#fff")}</g><g class="r">{burst(424, 270, 172, 80, 15, .78, GOLD, OUT)}{word(g, INK)}</g>')

def players():
    """MC Nana asks, Wizzo shouts back."""
    L = letters(BAL, "TRIVIA", 90, 385, 134, .03, 372); g = letters(BAL, "GAMES", 52, 262, 288, .1)
    css = POP + """.h{transform-box:fill-box;transform-origin:50% 100%;animation:ho 4s infinite}.k{animation-delay:1s}@keyframes ho{0%,2%{transform:none}8%{transform:translateY(-10px) rotate(-5deg)}16%,100%{transform:none}}"""
    a = f'<g class="q"><path d="M190 28H580A40 40 0 0 1 620 68V134A40 40 0 0 1 580 174H190A40 40 0 0 1 150 134V126L112 112L150 94V68A40 40 0 0 1 190 28Z" fill="{PURPLE}"/>{word(L, "#fff")}</g>'
    b = f'<g class="r"><path d="M136 214H392A36 36 0 0 1 428 250V256L468 276L428 288A36 36 0 0 1 392 318H136A36 36 0 0 1 100 282V250A36 36 0 0 1 136 214Z" fill="{GOLD}"/>{word(g, INK)}</g>'
    return svg(css, a + b + head("nana", 4, 72, 180, 122, "h") + head("wizzo", 2, 540, 344, 158, "h k"))

def everyone():
    """Six players, six bubbles, all at once."""
    cols = [RED, "#f58a1f", "#eab308", "#27b35f", BLUE, PURPLE]; ys = [6, -10, 8, -8, 10, -6]; body = []
    for i, ch in enumerate("TRIVIA"):
        cx, cy = 72 + i*99.2, 130 + ys[i]; s = -1 if i < 3 else 1
        l = letters(("titan-one", 400), ch, 66, cx, cy + 33)
        tail = f'M{cx+s*2} {cy+44}L{cx+s*36} {cy+86}L{cx+s*38} {cy+28}Z'
        body.append(f'<g class="e" style="animation-delay:{i*.16:.2f}s"><circle cx="{cx:.1f}" cy="{cy}" r="56" fill="{cols[i]}"/><path d="{tail}" fill="{cols[i]}"/>{word(l, "#fff")}</g>')
    g = letters(("titan-one", 400), "GAMES", 50, 320, 302, .34)
    css = ".e{transform-box:fill-box;transform-origin:50% 100%;animation:e 4s infinite both}@keyframes e{0%,4%{transform:none}8%{transform:translateY(-14px) scale(1.08)}13%{transform:translateY(2px) scale(.98)}17%,100%{transform:none}}"
    return svg(css, "".join(body) + word(g, CREAM))

def typing():
    """Text messages: the dots, then the reply."""
    f = ("fredoka", 700); L = letters(f, "TRIVIA", 90, 282, 146, .04, 420); g = letters(f, "GAMES", 52, 440, 288, .1)
    css = """.g{animation:g 4s infinite}@keyframes g{0%,32%{opacity:0}34%,100%{opacity:1}}.d{animation:h 4s infinite}@keyframes h{0%,32%{opacity:1}34%,100%{opacity:0}}
.b{animation:b .66s infinite}@keyframes b{0%,60%,100%{transform:none}30%{transform:translateY(-10px)}}.w{transform-box:fill-box;transform-origin:100% 100%;animation:w 4s infinite}@keyframes w{0%,31%{transform:none}36%{transform:scale(1.07)}41%,100%{transform:none}}"""
    a = '<path d="M84 30H484A52 52 0 0 1 536 82V138A52 52 0 0 1 484 190H70Q44 208 14 202Q34 188 32 160V82A52 52 0 0 1 84 30Z" fill="#3a3d46"/>'
    b = f'<path d="M322 212H562A48 48 0 0 1 608 260V292Q606 322 628 336Q598 342 572 326H322A48 48 0 0 1 274 278V260A48 48 0 0 1 322 212Z" fill="#2fb8ff"/>'
    dots = "".join(f'<circle class="b" style="animation-delay:{i*.12:.2f}s" cx="{404+i*36}" cy="266" r="11" fill="#fff"/>' for i in range(3))
    return svg(css, a + word(L, "#fff") + f'<g class="w">{b}<g class="g">{word(g, "#fff")}</g><g class="d" opacity="0">{dots}</g></g>')

def megaphone():
    """A megaphone shouting the name."""
    f = ("luckiest-guy", 400); L = letters(f, "TRIVIA", 98, 404, 156, .02, 372); g = letters(f, "GAMES", 50, 408, 262, .16)
    css = """.m{transform-origin:90px 230px;animation:m 4s infinite}@keyframes m{0%,4%{transform:none}7%{transform:rotate(-5deg)}10%{transform:rotate(3deg)}13%{transform:rotate(-4deg)}16%{transform:rotate(2deg)}20%,100%{transform:none}}
.q{transform-box:fill-box;transform-origin:0% 60%;animation:q 4s infinite}@keyframes q{0%,4%{transform:none}8%{transform:scale(1.025)}12%{transform:scale(.985)}16%{transform:scale(1.02)}21%,100%{transform:none}}"""
    a = f'<g class="q"><path d="M232 34H580A44 44 0 0 1 624 78V244A44 44 0 0 1 580 288H232A44 44 0 0 1 188 244V212L146 190L188 164V78A44 44 0 0 1 232 34Z" fill="{RED}"/>{word(L, "#fff")}{word(g, GOLD)}</g>'
    m = f'<g class="m"><g transform="translate(84 226) rotate(-24)"><path d="M-30 24L-20 78H8L4 24Z" fill="#c98f1d"/><path d="M-56 -22H-14V26H-56A12 12 0 0 1 -68 14V-10A12 12 0 0 1 -56 -22Z" fill="{CREAM}"/><path d="M-14 -26L54 -62V66L-14 30Z" fill="{GOLD}"/><rect x="48" y="-70" width="16" height="144" rx="8" fill="{CREAM}"/></g></g>'
    return svg(css, a + m)

def popart():
    """Comic book POW."""
    f = ("bangers", 400); L = letters(f, "TRIVIA", 128, 318, 206, .05, 420); g = letters(f, "GAMES", 50, 330, 288, .14)
    def tilt(l, fill, w): return f'<g stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" paint-order="stroke">{word(l, fill)}</g>'
    dots = '<pattern id="ht" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6.5" cy="6.5" r="3.4" fill="#ff9f1c"/></pattern>'
    css = """.x{transform-origin:320px 180px;animation:x 4s infinite}@keyframes x{0%,5%{transform:none}9%{transform:scale(1.05) rotate(2deg)}14%{transform:scale(.99)}19%,100%{transform:none}}.y{transform-origin:320px 180px;animation:y 4s infinite}@keyframes y{0%,5%{transform:none}10%{transform:scale(1.07)}17%,100%{transform:none}}"""
    ex = f'stroke="{INK}" stroke-width="9"'
    body = f'<g transform="translate(320 176) scale(.95) translate(-320 -180)"><g class="x">{burst(320, 180, 296, 166, 17, .8, RED, "", 4)}{burst(320, 180, 262, 142, 17, .8, "#ffd93b", ex, 4)}{burst(320, 180, 262, 142, 17, .8, "url(#ht)", "", 4)}</g><g class="y" ><g transform="rotate(-5 320 180)">{tilt(L, "#fff", 18)}{tilt(g, "#38c6ff", 14)}</g></g></g>'
    return svg(css, body, dots)

def golden():
    """Gold outlines, in keeping with the card."""
    f = ("montserrat", 800) ; L = letters(f, "TRIVIA", 78, 304, 154, .08, 400); g = letters(f, "GAMES", 38, 426, 284, .16)
    grad = '<linearGradient id="gg" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f8e3a0"/><stop offset=".5" stop-color="#d9a842"/><stop offset="1" stop-color="#f3d683"/></linearGradient>'
    st = 'stroke="url(#gg)" stroke-width="8"'
    return svg(POP, f'<g class="q">{bub(44, 34, 520, 166, 44, INK, (92, 154, 82, 254), st)}{word(L, CREAM)}</g><g class="r">{bub(272, 222, 308, 88, 32, "url(#gg)", (500, 548, 590, 348), OUT)}{word(g, INK)}</g>', grad)

def onebreath():
    """One round bubble, name stacked, question mark for a tail."""
    f = ("titan-one", 400); L = letters(f, "TRIVIA", 96, 320, 164, .02, 446); g = letters(f, "GAMES", 56, 320, 246, .16)
    css = """.q{transform-origin:240px 330px;animation:q 4s infinite}@keyframes q{0%,4%{transform:none}10%{transform:scale(1.03) rotate(-2deg)}15%{transform:rotate(1deg)}20%,100%{transform:none}}
.a{animation:a 4s infinite}.b{animation:a 4s .16s infinite}@keyframes a{0%,8%{transform:none}14%{transform:translateY(-8px)}20%,100%{transform:none}}"""
    return svg(css, f'<g class="q"><path d="M320 18C500 18 614 74 614 158C614 242 500 296 320 296C296 296 273 295 251 293C226 320 190 340 148 346C164 326 172 304 172 280C82 256 26 214 26 158C26 74 140 18 320 18Z" fill="{TEAL}"/><g class="a">{word(L, "#fff")}</g><g class="b">{word(g, "#0b3b3a")}</g></g>')

if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for i, fn in enumerate([loud, players, everyone, typing, megaphone, popart, golden, onebreath], 1):
        open(f"{sys.argv[1]}/{i}-{fn.__name__}.svg", "w").write(fn())
