"""Six ideas for the Card & Casino logo (Kevin, 2026-12-26: Card Games becomes Card & Casino).
FONT_DIR=<node_modules/@fontsource> python3 tools/hubs/card-logo/ideas.py <out dir>
Fonts (SIL OFL, Fontsource): alfa-slab-one, titan-one, montserrat, rubik, bowlby-one, limelight.
Every movement loops in 4 seconds."""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../trivia-logo"))
from ideas import letters, word
CREAM, RED, INK = "#fbf3e2", "#dc1f36", "#15110f"
GOLDS = [(0, "#fff4c9"), (.35, "#f6cf6a"), (.62, "#d79a2e"), (1, "#f3c860")]
P = lambda r, a: (r*math.cos(math.radians(a)), r*math.sin(math.radians(a)))

def lin(i, stops, x1=0, y1=0, x2=0, y2=1, user=False):
    u = ' gradientUnits="userSpaceOnUse"' if user else ""
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"{u}>' + "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops) + "</linearGradient>"
def glow(i, s): return f'<filter id="{i}" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="{s}"/></filter>'
def drop(i, dy=5, s=4, o=.6): return f'<filter id="{i}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="{dy}" stdDeviation="{s}" flood-color="#000" flood-opacity="{o}"/></filter>'
def svg(css, body, defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="Card &amp; Casino"><title>Card &amp; Casino</title><defs>{defs}</defs><style>{css}</style>{body}</svg>'
def solid(ls, face, side, depth=9, edge=None, ew=0):
    """Letters with a thick side, like cut wood."""
    d = " ".join(p for _, p, _, _ in ls)
    s = "".join(f'<path d="{d}" transform="translate(0 {k})"/>' for k in range(depth, 0, -2))
    e = f' stroke="{edge}" stroke-width="{ew}" stroke-linejoin="round" paint-order="stroke"' if edge else ""
    return f'<g fill="{side}" stroke="{side}" stroke-width="{ew}" stroke-linejoin="round">{s}</g><path d="{d}" fill="{face}"{e}/>'

def suit(k, x, y, r):
    """Smooth suit shapes, r = half height."""
    d = {"heart": "M0 1C-.28 .62 -1 .2 -1 -.38C-1 -.78 -.72 -1 -.45 -1C-.22 -1 -.07 -.86 0 -.66C.07 -.86 .22 -1 .45 -1C.72 -1 1 -.78 1 -.38C1 .2 .28 .62 0 1Z",
         "diamond": "M0 -1C.2 -.62 .48 -.28 .78 0C.48 .28 .2 .62 0 1C-.2 .62 -.48 .28 -.78 0C-.48 -.28 -.2 -.62 0 -1Z",
         "spade": "M0 -1C.24 -.6 .98 -.2 .98 .3C.98 .62 .76 .78 .52 .78C.34 .78 .18 .68 .09 .52C.1 .74 .2 .92 .36 1H-.36C-.2 .92 -.1 .74 -.09 .52C-.18 .68 -.34 .78 -.52 .78C-.76 .78 -.98 .62 -.98 .3C-.98 -.2 -.24 -.6 0 -1Z",
         "club": "M0 -1C.28 -1 .48 -.8 .48 -.53C.48 -.36 .4 -.22 .27 -.11C.36 -.17 .46 -.2 .56 -.2C.82 -.2 1 0 1 .25C1 .52 .8 .72 .54 .72C.36 .72 .19 .63 .09 .48C.1 .72 .2 .92 .36 1H-.36C-.2 .92 -.1 .72 -.09 .48C-.19 .63 -.36 .72 -.54 .72C-.8 .72 -1 .52 -1 .25C-1 0 -.82 -.2 -.56 -.2C-.46 -.2 -.36 -.17 -.27 -.11C-.4 -.22 -.48 -.36 -.48 -.53C-.48 -.8 -.28 -1 0 -1Z"}[k]
    return f'<path transform="translate({x} {y}) scale({r})" d="{d}"/>'

def hand():
    """CARD is a hand of four cards; & CASINO on a red ribbon."""
    f = ("alfa-slab-one", 400); W, H, top, R = 122, 170, 22, 500; out = ""
    for i, (ch, s) in enumerate(zip("CARD", ["spade", "heart", "club", "diamond"])):
        a = -19.5 + i*13; col = RED if i % 2 else INK
        L = letters(f, ch, 64, 320-W/2+[48, 50, 49, 61][i], top+118)
        out += f'<g transform="rotate({a} 320 {top+R})"><g class="k" style="animation-delay:{i*.16-4:.2f}s" filter="url(#sh)"><rect x="{320-W/2}" y="{top}" width="{W}" height="{H}" rx="13" fill="url(#pp)" stroke="#cdbf9f" stroke-width="1.5"/>{word(L, col)}<g fill="{col}">{suit(s, 320-W/2+21, top+24, 12)}</g></g></g>'
    t = letters(("alfa-slab-one", 400), "& CASINO", 50, 320, 288, .06)
    rib = f'''<g class="r"><path d="M58 246L16 252L36 284L18 318L84 312V246ZM582 246L624 252L604 284L622 318L556 312V246Z" fill="#8d0f20"/><path d="M58 300L84 312V300ZM582 300L556 312V300Z" fill="#5c0712"/>
<path d="M58 226Q320 206 582 226V300Q320 280 58 300Z" transform="translate(0 6)" fill="url(#rb)" filter="url(#sh)"/><path d="M58 239Q320 219 582 239M58 299Q320 279 582 299" fill="none" stroke="#f3c860" stroke-width="2.5"/></g>'''
    # the lettering follows the ribbon's gentle curve
    tx = ""
    for _, d, x0, x1 in t:
        cx = (x0+x1)/2; u = (cx-58)/524; dy = -20*u*(1-u)*2 + 6; sl = math.degrees(math.atan(-40*(1-2*u)/524))
        tx += f'<path d="{d}" transform="translate(0 {dy:.1f}) rotate({sl:.2f} {cx:.1f} 280)" fill="url(#go)"/>'
    css = """.k{transform-box:fill-box;transform-origin:50% 100%;animation:k 4s ease-in-out infinite}@keyframes k{0%,22%,100%{transform:none}10%{transform:translateY(-20px)}}"""
    return svg(css, f'<g transform="translate(320 178) scale(.9) translate(-320 -162)">{out}<g transform="translate(0 -12)">{rib}{tx}</g></g>', drop("sh", 4, 5, .5)+lin("pp", [(0, "#fffdf7"), (1, "#efe6d2")])+lin("rb", [(0, "#f0374d"), (.5, "#cf1a31"), (1, "#a80f24")])+lin("go", [(0, "#fffbe8"), (1, "#ffdf8a")]))

def wheel():
    """The O of CASINO is a turning roulette wheel."""
    f = ("montserrat", 900); r = 60; n = 24
    L = letters(f, "CASIN", 92, 0, 262, .045); wl = L[-1][3]-L[0][2]; tot = wl+10+2*r; x = (640-tot)/2
    L = letters(f, "CASIN", 92, x+wl/2, 262, .045); cx, cy = x+wl+10+r, 215
    T = letters(f, "CARD", 92, 0, 142, .045); tw = T[-1][3]-T[0][2]; T = letters(f, "CARD", 92, x+tw/2, 142, .045)
    A = letters(f, "&", 92, 0, 142); aw = A[0][3]-A[0][2]; A = letters(f, "&", 92, x+tot-aw/2, 142)
    pk = ""
    for i in range(n):
        a, b = i*360/n, (i+1)*360/n; (x1, y1), (x2, y2) = P(66, a), P(66, b); (x3, y3), (x4, y4) = P(40, b), P(40, a)
        c = "#12894a" if i == 0 else (RED if i % 2 else "#17110f")
        pk += f'<path d="M{x1:.1f} {y1:.1f}A66 66 0 0 1 {x2:.1f} {y2:.1f}L{x3:.1f} {y3:.1f}A40 40 0 0 0 {x4:.1f} {y4:.1f}Z" fill="{c}" stroke="#f3cf78" stroke-width="1.6"/>'
    arms = "".join(f'<g transform="rotate({q})"><path d="M-4 0L-2.5 -26H2.5L4 0Z" fill="url(#go)"/><circle cy="-28" r="5.5" fill="url(#go)"/></g>' for q in (0, 90, 180, 270))
    w = f'''<g transform="translate({cx:.1f} {cy}) scale({r/76:.3f})"><circle r="76" fill="url(#go)" filter="url(#sh)"/><circle r="71" fill="#5a2310"/><g class="w">{pk}<circle r="40" fill="url(#wd)" stroke="#f3cf78" stroke-width="2"/>{arms}<circle r="11" fill="url(#go)" stroke="#9a6a1a"/></g>
<g class="b"><circle cx="0" cy="-58" r="7.5" fill="#fff"/><circle cx="-2" cy="-60" r="2.6" fill="#fff"/><circle cx="0" cy="-58" r="7.5" fill="none" stroke="#b9b2a4"/></g><path d="M-52 -46A70 70 0 0 1 30 -63" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28"/></g>'''
    css = ".w,.b{transform-origin:0 0}.w{animation:w 4s linear infinite}.b{animation:b 4s linear infinite}@keyframes w{to{transform:rotate(360deg)}}@keyframes b{to{transform:rotate(-720deg)}}"
    return svg(css, f'<g transform="translate(320 180) scale(.94) translate(-320 -161)"><g filter="url(#sh)">{word(T, CREAM)}{word(A, RED)}{word(L, "url(#gu)")}</g>{w}</g>',
      drop("sh")+lin("go", GOLDS)+lin("gu", GOLDS, 0, 168, 0, 264, True)+'<radialGradient id="wd"><stop offset="0" stop-color="#b9612c"/><stop offset="1" stop-color="#5a2310"/></radialGradient>')

def chipface(r, inner):
    e = ""
    for i in range(8):
        (a, b), (c, d) = P(r, i*45-11), P(r, i*45+11); (g, h), (j, k) = P(r*.76, i*45+11), P(r*.76, i*45-11)
        e += f'<path d="M{a:.1f} {b:.1f}A{r} {r} 0 0 1 {c:.1f} {d:.1f}L{g:.1f} {h:.1f}A{r*.76} {r*.76} 0 0 0 {j:.1f} {k:.1f}Z" fill="#fff"/>'
    return f'<circle r="{r}" fill="url(#cr)"/>{e}<circle r="{r*.76:.1f}" fill="url(#cr)"/><circle r="{r*.66:.1f}" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="7 5.6"/>{inner}'
def chip():
    """The & is a poker chip, flipped like a coin."""
    f = ("titan-one", 400); r = 66
    B = letters(f, "CASINO", 104, 320, 284, .03, 500); x0, x1 = B[0][2], B[-1][3]
    T = letters(f, "CARD", 104, 0, 156, .03); w = T[-1][3]-T[0][2]; T = letters(f, "CARD", 104, 0, 156, .03, x1-x0-2*r-12); w = T[-1][3]-T[0][2]; T = letters(f, "CARD", 104, x0+w/2, 156, .03, x1-x0-2*r-12)
    amp = letters(f, "&", 60, 0, 29)
    c = f'''<g transform="translate({x1-r:.1f} 102)"><g class="j"><g class="fa"><circle r="{r}" cy="7" fill="#7d0c1c"/>{chipface(r, word(amp, "#fff"))}</g><g class="fb"><circle r="{r}" cy="7" fill="#7d0c1c"/>{chipface(r, '<g fill="#fff">'+suit("spade", 0, 0, 30)+'</g>')}</g></g></g>'''
    css = """.j{animation:j 4s infinite}@keyframes j{0%,8%{transform:none;animation-timing-function:cubic-bezier(.2,.6,.4,1)}26%{transform:translateY(-34px);animation-timing-function:cubic-bezier(.6,0,.8,.4)}44%{transform:none}49%{transform:translateY(-7px)}54%,100%{transform:none}}
.fa{animation:fa 4s linear infinite}.fb{transform:scaleX(0);animation:fb 4s linear infinite}
@keyframes fa{0%,8%{transform:scaleX(1)}14%{transform:scaleX(0)}26%{transform:scaleX(0)}32%{transform:scaleX(1)}35%{transform:scaleX(0)}38%{transform:scaleX(0)}44%,100%{transform:scaleX(1)}}
@keyframes fb{0%,14%{transform:scaleX(0)}20%{transform:scaleX(1)}26%{transform:scaleX(0)}35%{transform:scaleX(0)}36.5%{transform:scaleX(1)}38%,100%{transform:scaleX(0)}}"""
    return svg(css, f'<g transform="translate(320 184) scale(.92) translate(-320 -172)"><g filter="url(#sh)">{solid(T, "url(#t)", "#8a5710", 12)}{solid(B, "url(#u)", "#8a5710", 12)}</g>{c}</g>',
      drop("sh")+lin("t", GOLDS, 0, 50, 0, 158, True)+lin("u", GOLDS, 0, 178, 0, 286, True)+'<radialGradient id="cr" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ff4a5f"/><stop offset=".55" stop-color="#dc1f36"/><stop offset="1" stop-color="#a30f24"/></radialGradient>')

def joined(d):
    """One clean outline for a letter drawn as overlapping strokes."""
    import pathops
    from fontTools.svgLib.path import parse_path
    from fontTools.pens.svgPathPen import SVGPathPen
    p = pathops.Path(); parse_path(d, p.getPen()); p.simplify(); o = SVGPathPen(None, lambda v: f"{v:.1f}"); p.draw(o); return o.getCommands()
def lights():
    """A roadside arrow sign with chasing bulbs over a neon CASINO."""
    f = ("bowlby-one", 400); T = letters(f, "CARD &", 74, 281, 134, .05, 366)
    pts = [(62, 40), (470, 40), (470, 14), (590, 106), (470, 198), (470, 172), (62, 172)]
    ins = [(80, 56), (486, 56), (486, 46), (564, 106), (486, 166), (486, 156), (80, 156)]
    path = lambda q: "M"+"L".join(f"{a} {b}" for a, b in q)+"Z"
    bl = []; mid = [((a+c)/2, (b+d)/2) for (a, b), (c, d) in zip(pts, ins)]; mid[1] = (478, 48); mid[2] = (478, 31); mid[4] = (478, 181); mid[5] = (478, 164)
    per = [math.dist(mid[i], mid[(i+1) % 7]) for i in range(7)]; tot = sum(per); n = 45
    for k in range(n):
        s = k*tot/n; i = 0
        while s > per[i]: s -= per[i]; i += 1
        (a, b), (c, d) = mid[i], mid[(i+1) % 7]; u = s/per[i]; bl.append((a+(c-a)*u, b+(d-b)*u))
    bulbs = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.6" fill="#8a5a1c"/><g class="z" style="animation-delay:{(k%3)/3-1:.3f}s"><circle cx="{x:.1f}" cy="{y:.1f}" r="11" fill="#ffc94d" opacity=".32"/><circle cx="{x:.1f}" cy="{y:.1f}" r="5.6" fill="#fff3c4"/></g>' for k, (x, y) in enumerate(bl))
    N = letters(("montserrat", 800), "CASINO", 88, 320, 312, .1, 500); tubes = ""
    for i, (_, d, _, _) in enumerate(N):
        d = joined(d)
        tubes += f'<g class="{"n" if i == 3 else ""}"><path d="{d}" fill="none" stroke="#19d8ff" stroke-width="13" filter="url(#gl)" opacity=".75"/><path d="{d}" fill="#0c2a33" stroke="#35dcff" stroke-width="7" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="#eafcff" stroke-width="2.4" stroke-linejoin="round"/></g>'
    css = """.z{animation:z 1s steps(1) infinite}@keyframes z{0%{opacity:1}50%{opacity:.08}}.n{animation:n 4s steps(1) infinite}@keyframes n{0%{opacity:1}40%{opacity:.25}43%{opacity:1}46%{opacity:.25}52%{opacity:1}}"""
    return svg(css, f'''<g transform="translate(320 176) scale(.9) translate(-326 -166)"><g filter="url(#sh)"><path d="{path(pts)}" fill="url(#go)" stroke="url(#go)" stroke-width="12" stroke-linejoin="round"/><path d="{path(pts)}" fill="#6d0a19" stroke="#6d0a19" stroke-width="3" stroke-linejoin="round"/></g><path d="{path(ins)}" fill="url(#rd)" stroke="url(#rd)" stroke-width="8" stroke-linejoin="round" transform="translate(272 106) scale(.965 .86) translate(-272 -106)"/>{bulbs}{solid(T, CREAM, "#6d0a19", 6)}{tubes}</g>''',
      drop("sh")+glow("gl", 7)+lin("go", GOLDS)+lin("rd", [(0, "#f23a50"), (1, "#b81229")], 0, 40, 0, 172, True))

def suits():
    """One big suit behind the name turns over: spade, heart, club, diamond."""
    f = ("alfa-slab-one", 400); g = ""
    for i, k in enumerate(["spade", "heart", "club", "diamond"]):
        c = "url(#re)" if i % 2 else "url(#go)"
        g += f'<g class="s s{i}"><g fill="{c}" filter="url(#sh)">{suit(k, 0, 0 if k != "heart" else 6, 172)}</g></g>'
    css = ".s{animation:4s linear infinite}.s1,.s2,.s3{transform:scaleX(0)}" + "".join(f'.s{i}{{animation-name:s{i}}}' for i in range(4))
    for i in range(4):
        a, b = i*25, i*25+25
        if i == 0: css += "@keyframes s0{0%{transform:scaleX(1)}21.5%{transform:scaleX(1)}25%{transform:scaleX(0)}96.5%{transform:scaleX(0)}100%{transform:scaleX(1)}}"; continue
        css += f"@keyframes s{i}{{0%,{a}%{{transform:scaleX(0)}}{a+3.5 if i else 0}%{{transform:scaleX(1)}}{b-3.5}%{{transform:scaleX(1)}}{b}%{{transform:scaleX(0)}}100%{{transform:scaleX(0)}}}}"
    T = letters(f, "CARD &", 62, 320, 176, .04); B = letters(f, "CASINO", 62, 320, 258, .04, 390)
    o = lambda L: solid(L, "url(#iv)", INK, 6, INK, 13)
    return svg(css, f'<g transform="translate(320 178) scale(.92) translate(-320 -178)"><g transform="translate(320 176)">{g}</g>{o(T)}{o(B)}</g>',
      drop("sh")+lin("go", GOLDS)+lin("re", [(0, "#ff4a5f"), (.6, "#d2182f"), (1, "#a30f24")])+lin("iv", [(0, "#fff"), (1, "#f3e6c6")]))

def monte():
    """A grand 1930s casino front: gold rays opening like a fan of cards."""
    f = ("limelight", 400); rays = ""; n = 13; cx, cy = 320, 214
    for i in range(n):
        a = -180 + i*180/n; b = a + 180/n; r = [150, 166][i % 2] + (18 if i == n//2 else 0) + 26*math.sin(math.pi*(i+.5)/n)
        (x1, y1), (x2, y2) = P(r, a+.8), P(r, b-.8); (x3, y3), (x4, y4) = P(46, b-2), P(46, a+2); m = P(r+9, (a+b)/2)
        rays += f'<path class="y" style="animation-delay:{abs(i-n//2)*.17-4:.2f}s" d="M{cx+x1:.1f} {cy+y1:.1f}Q{cx+m[0]:.1f} {cy+m[1]:.1f} {cx+x2:.1f} {cy+y2:.1f}L{cx+x3:.1f} {cy+y3:.1f}L{cx+x4:.1f} {cy+y4:.1f}Z" fill="{"url(#ra)" if i%2 else "url(#rb)"}" stroke="#f3cf78" stroke-width="2"/>'
    T = letters(f, "CARD &", 54, 320, 208, .06, 330); B = letters(f, "CASINO", 82, 320, 316, .06, 470)
    s = "".join(f'<g fill="{c}">{suit(k, x, 186, 15)}</g>' for k, x, c in (("spade", 112, CREAM), ("heart", 528, RED)))
    line = '<path d="M62 140H578V222H62Z" fill="#14100e"/><path d="M62 146H578M62 226H578" stroke="url(#gx)" stroke-width="4"/>'
    css = ".y{animation:y 4s ease-in-out infinite}@keyframes y{0%,50%,100%{opacity:.8}18%{opacity:1}}"
    return svg(css, f'<g transform="translate(320 180) scale(.92) translate(-320 -172)">{rays}{line}{s}{word(T, "url(#g1)")}<g filter="url(#sh)">{solid(B, "url(#g2)", "#7d4f10", 6)}</g></g>',
      drop("sh")+lin("ra", [(0, "#ffe9a6"), (1, "#c98a22")])+lin("rb", [(0, "#c41a30"), (1, "#5c0712")])+lin("gx", [(0, "#c98a22"), (.5, "#fff0bd"), (1, "#c98a22")], 0, 0, 640, 0, True)+lin("g1", GOLDS, 0, 150, 0, 212, True)+lin("g2", GOLDS, 0, 232, 0, 318, True))

if __name__ == "__main__":
    os.makedirs(sys.argv[1], exist_ok=True)
    for i, fn in enumerate([hand, wheel, chip, lights, suits, monte], 1):
        open(f"{sys.argv[1]}/{i}-{fn.__name__}.svg", "w").write(fn())
