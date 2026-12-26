"""The first Shout It Out with its two boxes overlapping and confetti round them (Kevin, 2026-12-26:
"The chat boxes is good... try and overlap them a bit", "Maybe put some confetti around them or something").
FONT_DIR=<node_modules/@fontsource> python3 tools/hubs/trivia-logo/overlap.py <out dir>"""
import os, sys, math, random
from ideas import letters, word, svg, GOLD, INK
from shouts import bub, PURPLE, BAL
COLS = ["#ff5fa2", "#22c3b6", GOLD, "#ff4b4b", "#4aa8ff", "#ffffff", "#7bdc5a"]
CSS = """.q,.r{transform-box:fill-box}.q{transform-origin:12% 100%;animation:q 4s infinite}.r{transform-origin:88% 100%;animation:r 4s infinite}
@keyframes q{0%,4%{transform:none}10%{transform:scale(1.03) rotate(-1.5deg)}18%,100%{transform:none}}@keyframes r{0%,24%{transform:none}27%{transform:scale(.94)}31%{transform:scale(1.06) rotate(1.5deg)}36%{transform:scale(.98)}41%,100%{transform:none}}
.f{animation:f 4s infinite}@keyframes f{0%{transform:none;opacity:1}26%{transform:translateY(7px);opacity:1}28%{transform:var(--in);opacity:0}30%{transform:var(--in);opacity:1}42%{transform:var(--out)}62%,100%{transform:none;opacity:1}}
.s{transform-box:fill-box;transform-origin:50% 50%;animation:s 4s infinite}@keyframes s{0%{transform:none}26%{transform:rotate(14deg)}29%{transform:rotate(-300deg)}60%,100%{transform:none}}"""
def confetti(n, seed, big, small, dy, gap, ribbons=0, size=1.0):
    """n pieces in the space round the boxes. They fly out from behind them on the shout, then settle back."""
    rnd = random.Random(seed); pts = []; out = []
    zones = [(b[0]-5, b[1]-5+dy, b[0]+b[2]+5, b[1]+b[3]+5+dy) for b in (big, small)] + [(min(b[5][0], b[5][2])-4, b[1]+b[3]+dy, max(b[5][1], b[5][2])+4, b[5][3]+4+dy) for b in (big, small)]
    def free(x, y, m): return all(not (a-m < x < c+m and b-m < y < d+m) for a, b, c, d in zones)
    tries = 0
    while len(pts) < n and tries < 60000:
        tries += 1; rib = len(pts) < ribbons; m = 16 if rib else 7
        x, y = rnd.uniform(*((38, 602) if rib else (16, 624))), rnd.uniform(*((26, 332) if rib else (14, 346)))
        if free(x, y, m) and all(math.hypot(x-a, y-b) > gap + (12 if rib or r2 else 0) for a, b, r2 in pts): pts.append((x, y, rib))
    for i, (x, y, rib) in enumerate(pts):
        c = COLS[i % len(COLS)]; a = rnd.randint(0, 179); dx, d = (320-x), (180-y); L = math.hypot(dx, d)
        k = size * rnd.uniform(.85, 1.15)
        if rib: p = f'<path d="M-15 -4C-11 -13 -5 -13 -2 -3S7 7 11 -2 15 -10 18 -6" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'
        elif i % 3 == 0: p = f'<circle r="5.4" fill="{c}"/>'
        elif i % 3 == 1: p = f'<rect x="-9" y="-4.5" width="18" height="9" rx="1.5" fill="{c}"/>'
        else: p = f'<path d="M0 -8L8 6H-8Z" fill="{c}" stroke="{c}" stroke-width="2" stroke-linejoin="round"/>'
        o = (max(-10, min(10, -dx/L*12)), max(-8, min(8, -d/L*12)))
        out.append(f'<g transform="translate({x:.0f} {y:.0f})"><g class="f" style="--in:translate({dx*.75:.0f}px,{d*.75:.0f}px);--out:translate({o[0]:.0f}px,{o[1]:.0f}px)"><g class="s"><g transform="rotate({a}) scale({k:.2f})">{p}</g></g></g></g>')
    return "".join(out)
def pair(big, small, tb, ts, tilt=(0, 0), dy=0, conf=()):
    """big/small = (x, y, w, h, r, tail); tb/ts = (cap height, baseline, tracking, width); tilt in degrees."""
    def one(b, t, txt, fill, ink, extra=""):
        x, y, w, h, r, tail = b
        c = t[0]; l = letters(BAL, txt, c, x + w/2, t[1], t[2])
        c *= t[3] / (l[-1][3] - l[0][2]); l = letters(BAL, txt, c, x + w/2, t[1], t[2])
        return bub(x, y, w, h, r, fill, tail, extra) + word(l, ink)
    out = f'stroke="{INK}" stroke-width="15" paint-order="stroke"'
    turn = lambda a, b: f'rotate({a} {b[0]+b[2]/2} {b[1]+b[3]/2})'
    return svg(CSS, confetti(*conf[:2], big, small, dy, *conf[2:]) + f'<g transform="translate(0 {dy})"><g transform="{turn(tilt[0], big)}"><g class="q">{one(big, tb, "TRIVIA", PURPLE, "#fff")}</g></g><g transform="{turn(tilt[1], small)}"><g class="r">{one(small, ts, "GAMES", GOLD, INK, out)}</g></g></g>')
V = {
 "sprinkle": pair((66, 50, 474, 176, 44, (114, 172, 98, 272)), (308, 204, 268, 86, 30, (516, 556, 592, 312)), (90, 160, .03, 388), (40, 266, .1, 202), (0, 0), 2, (34, 5, 34)),
 "party": pair((66, 48, 474, 186, 44, (114, 172, 98, 282)), (282, 194, 300, 98, 34, (516, 560, 600, 318)), (90, 156, .03, 392), (46, 263, .1, 230), (0, 0), 0, (40, 11, 30, 8, 1.1)),
 "tilted": pair((68, 56, 466, 178, 44, (116, 174, 98, 280)), (292, 196, 288, 94, 32, (516, 558, 598, 316)), (88, 164, .03, 382), (44, 262, .1, 220), (-4, 4), -2, (38, 21, 31, 6, 1.05)),
}
if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for i, (k, s) in enumerate(V.items(), 1): open(f"{sys.argv[1]}/{i}-{k}.svg", "w").write(s)
