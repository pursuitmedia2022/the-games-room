"""Four livelier versions of the live Trivia Games logo (Kevin, 2026-12-26: "needs to be more dynamic than that.
Lets get the confetti doing something").  FONT_DIR=... python3 tools/hubs/trivia-logo/action.py <out dir>
Everything loops in 4 seconds. Pieces fade before the edge of the picture, so nothing is cut off."""
import os, sys, math, random
from ideas import letters, word, svg, GOLD, INK, CREAM, RED
from shouts import bub, PURPLE, BAL
from overlap import COLS
SPIN = """.t{animation:t 1s linear infinite}@keyframes t{0%{transform:scaleY(1)}25%{transform:scaleY(.15)}50%{transform:scaleY(-1)}75%{transform:scaleY(-.15)}100%{transform:scaleY(1)}}
.s{animation:s 2s linear infinite}@keyframes s{to{transform:rotate(360deg)}}.s.v{animation-direction:reverse}"""
def piece(i, rnd, k=1.0):
    """One tumbling piece, drawn round 0,0."""
    c = COLS[(i*3 + i//7) % len(COLS)]; k *= rnd.uniform(.9, 1.3); m = i % 7
    if m == 3: p = f'<path d="M-15 -4C-11 -13 -5 -13 -2 -3S7 7 11 -2 15 -10 18 -6" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'
    elif m in (1, 5): p = f'<circle r="6" fill="{c}"/>'
    elif m == 2: p = f'<path d="M0 -8L8 6H-8Z" fill="{c}" stroke="{c}" stroke-width="2" stroke-linejoin="round"/>'
    else: p = f'<rect x="-9.5" y="-5.5" width="19" height="11" rx="1.5" fill="{c}"/>'
    d = rnd.uniform(0, 2)
    return f'<g class="s{" v" if i % 2 else ""}" style="animation-delay:-{d:.2f}s"><g class="t" style="animation-delay:-{d/2:.2f}s"><g transform="scale({k:.2f})">{p}</g></g></g>'
def boxes(scale=1.0, cy=176, ox=0):
    """The live logo's two boxes, as (question, answer)."""
    big, small = (68, 54, 466, 178, 44, (116, 174, 98, 278)), (292, 194, 288, 94, 32, (516, 558, 598, 314))
    def one(b, txt, cap, base, tr, w, fill, ink, ang, cls, extra=""):
        x, y, bw, h, r, tail = b; l = letters(BAL, txt, cap, x+bw/2, base, tr); l = letters(BAL, txt, cap*w/(l[-1][3]-l[0][2]), x+bw/2, base, tr)
        return f'<g transform="translate({320+ox} {cy}) scale({scale}) translate(-326 -180)"><g transform="rotate({ang} {x+bw/2} {y+h/2})"><g class="{cls}">{bub(x, y, bw, h, r, fill, tail, extra)}{word(l, ink)}</g></g></g>'
    return (one(big, "TRIVIA", 88, 162, .03, 382, PURPLE, "#fff", -4, "q"),
            one(small, "GAMES", 44, 260, .1, 220, GOLD, INK, 4, "r", f'stroke="{INK}" stroke-width="15" paint-order="stroke"'))
ORG = ".q,.r{transform-box:fill-box}.q{transform-origin:20% 100%}.r{transform-origin:80% 100%}"

def rain():
    """It never stops raining confetti; the boxes bounce as they chat."""
    rnd = random.Random(4); back, front = [], []
    for i in range(42):
        x = 24 + (i*137.5 % 592); slow = i % 3 != 0
        g = f'<g transform="translate({x:.0f} 0)"><g class="d" style="animation-duration:{4 if slow else 2}s;animation-delay:-{rnd.uniform(0,4):.2f}s"><g class="w" style="animation-delay:-{rnd.uniform(0,2):.2f}s">{piece(i, rnd, .95 if slow else 1.3)}</g></g></g>'
        (front if i % 6 == 0 and i % 7 != 3 else back).append(g)
    q, r = boxes(.93, 180)
    css = SPIN + ORG + """.d{animation:d 4s linear infinite}@keyframes d{0%{transform:translateY(6px);opacity:0}10%{opacity:1}88%{opacity:1}100%{transform:translateY(354px);opacity:0}}
.w{animation:w 2s ease-in-out infinite}@keyframes w{0%,100%{transform:translateX(-13px)}50%{transform:translateX(13px)}}
.q{animation:q 2s infinite}.r{animation:q 2s -1s infinite}@keyframes q{0%,45%,100%{transform:none}8%{transform:scale(1.04,.95)}20%{transform:translateY(-13px) rotate(-2deg) scale(.99,1.03)}34%{transform:scale(1.03,.96)}}"""
    return svg(css, "".join(back) + q + r + "".join(front))

def shot(n, seed, x0, y0, a0, a1, v0, v1, t0, cls, hang=1.0, delay=0, grav=430, front=3):
    """(behind, in front, css): n pieces fired from (x0, y0) between two angles; a real throw with gravity, worked out step by step."""
    rnd = random.Random(seed); body, fore, css = [], [], []
    for i in range(n):
        a = math.radians(rnd.uniform(a0, a1)); v = rnd.uniform(v0, v1); vx, vy = v*math.cos(a), -v*math.sin(a)
        x, y, t, pts = x0, y0, 0.0, []; T = 2.5*hang; steps = 14; dt = T/140
        for s in range(141):
            if s % 10 == 0: pts.append((t, x, y))
            vx *= 1-1.7*dt; vy = vy*(1-1.7*dt) + grav*dt; x += vx*dt; y += vy*dt; t += dt
        name = f"{cls}{i}"; kf = [f"0%{{opacity:0;transform:translate({x0}px,{y0}px)}}", f"{t0/4*100-.1:.1f}%{{opacity:0;transform:translate({x0}px,{y0}px)}}"]
        gone = False
        for j, (t, x, y) in enumerate(pts):
            out = x < 14 or x > 626 or y < 10 or y > 346 or j == len(pts)-1
            kf.append(f"{(t0+t)/4*100:.1f}%{{opacity:{0 if out else 1};transform:translate({x:.0f}px,{y:.0f}px)}}")
            if out and (y > 346 or x < 14 or x > 626 or j == len(pts)-1): last = (x, y); break
        kf.append(f"100%{{opacity:0;transform:translate({last[0]:.0f}px,{last[1]:.0f}px)}}")
        css.append(f"@keyframes {name}{{{''.join(kf)}}}"); (fore if i % front == 0 and (i+seed) % 7 != 3 else body).append(f'<g style="animation:{name} 4s {delay}s linear infinite">{piece(i+seed, rnd, 1.1)}</g>')
    return "".join(body), "".join(fore), "".join(css)

def popper(x, y, ang, cls):
    """A party popper, mouth at 0,0, pointing up before it is turned."""
    return f'<g transform="translate({x} {y}) rotate({ang})"><g class="{cls}"><path d="M-21 0L0 62L21 0Z" fill="{RED}"/><path d="M-16.6 13L16.6 13L12.2 26L-12.2 26ZM-7.8 39H7.8L3.4 52H-3.4Z" fill="{CREAM}"/><ellipse rx="22" ry="7.5" fill="{GOLD}"/></g></g>'
def poppers():
    """Two party poppers take turns; each blast knocks a box."""
    a, a2, ca = shot(30, 3, 66, 282, 22, 80, 420, 1250, .3, "a", 1.4, 0, 330, 2); b, b2, cb = shot(30, 9, 574, 282, 100, 158, 420, 1250, .3, "b", 1.4, -2, 330, 2)
    q, r = boxes(.8, 158, 4)
    css = SPIN + ORG + ca + cb + """.m{animation:m 4s infinite}.n{animation:m 4s -2s infinite}@keyframes m{0%{transform:none}6%{transform:scale(1.14,.82)}9%{transform:translateY(20px) scale(.86,1.12)}15%{transform:translateY(-4px)}21%,100%{transform:none}}
.q{animation:k 4s infinite}@keyframes k{0%,9%{transform:none}13%{transform:translate(8px,-20px) rotate(-6deg) scale(1.05)}19%{transform:translateY(5px) rotate(2deg) scale(1.03,.96)}25%{transform:rotate(-1deg)}30%,59%{transform:none}63%{transform:translateY(-5px) rotate(1.5deg)}69%,100%{transform:none}}
.r{animation:l 4s infinite}@keyframes l{0%,9%{transform:none}13%{transform:translateY(-6px) rotate(-2deg)}19%,59%{transform:none}63%{transform:translate(-8px,-20px) rotate(7deg) scale(1.08)}69%{transform:translateY(5px) rotate(-3deg) scale(1.04,.95)}75%{transform:rotate(1deg)}80%,100%{transform:none}}"""
    return svg(css, a + b + q + r + a2 + b2 + popper(62, 284, 26, "m") + popper(578, 284, -26, "n"))

def slam():
    """GAMES slams down on TRIVIA and the confetti flies out."""
    a, a2, ca = shot(60, 5, 400, 222, 4, 182, 260, 1150, .52, "a", 1.36, 0, 230, 3); q, r = boxes(.93, 180)
    css = SPIN + ORG + ca + """.q{animation:k 4s infinite}@keyframes k{0%,12%{transform:none}14.5%{transform:translateY(10px) rotate(3.5deg) scale(1.05,.9)}19%{transform:translateY(-9px) rotate(-2.5deg) scale(.98,1.04)}24%{transform:rotate(1deg)}29%,60%{transform:none}65%{transform:translateY(-6px)}70%,100%{transform:none}}
.r{transform-origin:50% 50%;animation:l 4s infinite}@keyframes l{0%{transform:translate(30px,-150px) rotate(24deg) scale(1.9);opacity:0;animation-timing-function:ease-in}5%{opacity:1}13%{transform:scale(1.12,.84)}18%{transform:rotate(-4deg) scale(.95,1.08)}23%{transform:rotate(2deg) scale(1.03,.97)}28%,60%{transform:none;opacity:1}65%{transform:translateY(-7px) rotate(2deg)}70%,92%{transform:none;opacity:1}95%{transform:scale(1.1);opacity:1}100%{transform:scale(0) rotate(-30deg);opacity:0}}"""
    return svg(css, a + q + r + a2)

def whirl():
    """A ring of confetti spins round the boxes, behind them and then in front."""
    rnd = random.Random(8); back, front = [], []; n = 40
    for i in range(n):
        ph = (i / n * 4 + rnd.uniform(-.05, .05)) % 4; rx, ry = rnd.uniform(248, 296), rnd.uniform(86, 142); cy = rnd.uniform(170, 192); p = piece(i, rnd, 1.05)
        def layer(cls): return (f'<g transform="translate(320 {cy:.0f}) rotate(-7)"><g class="{cls}" style="animation-delay:-{ph:.2f}s"><g class="x" style="--x:{rx:.0f}px;animation-delay:-{ph:.2f}s"><g class="y" style="--y:{ry:.0f}px;animation-delay:-{(ph+1)%4:.2f}s">{p}</g></g></g></g>')
        back.append(layer("bk")); front.append(layer("fr"))
    q, r = boxes(.8, 178)
    e = "animation-timing-function:cubic-bezier(.364,0,.636,1)"
    # x runs right, left, right; y is a quarter turn behind, so y is over 0 (in front) for the second half of the x loop.
    css = SPIN + ORG + f""".x{{animation:x 4s infinite}}@keyframes x{{0%{{transform:translateX(var(--x));{e}}}50%{{transform:translateX(calc(-1*var(--x)));{e}}}100%{{transform:translateX(var(--x))}}}}
.y{{animation:y 4s infinite}}@keyframes y{{0%{{transform:translateY(var(--y)) scale(1.3);{e}}}50%{{transform:translateY(calc(-1*var(--y))) scale(.75);{e}}}100%{{transform:translateY(var(--y)) scale(1.3)}}}}
.bk{{animation:bk 4s step-end infinite}}@keyframes bk{{0%{{opacity:1}}50%{{opacity:0}}100%{{opacity:1}}}}.fr{{animation:fr 4s step-end infinite}}@keyframes fr{{0%{{opacity:0}}50%{{opacity:1}}100%{{opacity:0}}}}
.q{{transform-origin:50% 50%;animation:q 2s ease-in-out infinite}}@keyframes q{{0%,100%{{transform:rotate(-1.5deg)}}50%{{transform:rotate(1.5deg) scale(1.03)}}}}.r{{transform-origin:50% 50%;animation:r 2s -.4s ease-in-out infinite}}@keyframes r{{0%,100%{{transform:rotate(2.5deg) scale(1.05)}}50%{{transform:rotate(-2.5deg)}}}}"""
    return svg(css, "".join(back) + q + r + "".join(front))
V = {"rain": rain, "poppers": poppers, "slam": slam, "whirl": whirl}
if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for i, (k, f) in enumerate(V.items(), 1): open(f"{sys.argv[1]}/{i}-{k}.svg", "w").write(f())
