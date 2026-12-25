"""The Last Million logo: THE LAST over MILLION in gold, with cash bursting out from behind the letters in seven spots.
Needs the note pictures: python3 tools/million/logo.py <font: big-shoulders-display-latin-900-normal.woff> <renders dir>"""
import sys, base64, io, math
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F = TTFont(sys.argv[1]); R = Path(sys.argv[2]); fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip("."); GS, CM, U = F.getGlyphSet(), F.getBestCmap(), F["head"].unitsPerEm
def word(t, size, cx, y, gap):
    s = size/U; ws = [F["hmtx"][CM[ord(c)]][0]*s for c in t]; x = cx-(sum(ws)+gap*(len(t)-1))/2; o = []
    for c, w in zip(t, ws): p = SVGPathPen(GS, ntos=fmt); GS[CM[ord(c)]].draw(TransformPen(p, (s, 0, 0, -s, x, y))); o.append(p.getCommands()); x += w+gap
    return o
PAD = .09
def pic(f, w):
    """A bundle, turned so that its long side lies flat."""
    i = Image.open(R/f).convert("RGBA"); ys, xs = np.nonzero(np.asarray(i)[..., 3] > 128); c = np.cov(xs, ys); i = i.rotate(math.degrees(math.atan2(2*c[0, 1], c[0, 0]-c[1, 1]))/2, Image.BICUBIC, expand=True); i = i.crop(i.getbbox()); r = i.height/i.width; i = i.resize((w, round(w*r)), Image.LANCZOS)
    p = round(w*PAD); o = Image.new("RGBA", (w+2*p, i.height+2*p)); o.paste((0, 0, 0, 150), (p, p+2), i.getchannel("A")); o = o.filter(ImageFilter.GaussianBlur(p*.38)); o.alpha_composite(i, (p, p)); b = io.BytesIO(); o.save(b, "WEBP", quality=84, method=6)
    return "data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode(), r
notes = [pic(f"note{i}.png", 200) for i in (0, 1, 2)]
NW, T, M = 84, word("THE LAST", 92, 320, 114, 9), word("MILLION", 172, 320, 284, 3)
defs = "".join(f'<image id="n{k}" href="{n}" x="{fmt(-NW*(.5+PAD))}" y="{fmt(-NW*(r/2+PAD))}" width="{fmt(NW*(1+2*PAD))}" height="{fmt(NW*(r+2*PAD))}"/>' for k, (n, r) in enumerate(notes))
H, PUSH = NW*max(r for _, r in notes), 7
def burst(x, y, ang, delay, reach=26, spread=27):
    """Three bundles fanned out from one point behind a letter, the middle one on top and furthest out. They shove out together now and then."""
    o = []
    for k, (turn, far) in enumerate(((-spread, reach-5), (spread, reach-7), (2, reach+5))):
        c, s_ = math.cos(math.radians(ang+turn)), math.sin(math.radians(ang+turn)); X, Y = x+c*far, y+s_*far
        for p in (0, PUSH*1.15):
            ex, ey = abs(c)*NW/2+abs(s_)*H/2, abs(s_)*NW/2+abs(c)*H/2; px, py = X+math.cos(math.radians(ang))*p, Y+math.sin(math.radians(ang))*p
            assert ex < px < 640-ex and ey < py < 360-ey, ("cut off", x, y, ang, turn, px-ex, py-ey, px+ex-640, py+ey-360)
        o.append(f'<use href="#n{k}" transform="translate({fmt(X)} {fmt(Y)}) rotate({fmt(ang+turn)})"/>')
    dx, dy = math.cos(math.radians(ang))*PUSH, math.sin(math.radians(ang))*PUSH
    return f'<g class="p" style="--x:{dx:.1f}px;--y:{dy:.1f}px;animation-delay:{delay}s">{"".join(o)}</g>'
# Seven spots: (x, y, the way it bursts, delay, reach, spread). Three come out from behind the whole word...
OUTER = [(89, 198, 196, 0), (548, 170, 300, -3.6), (332, 262, 96, -3)]
# ...and four push out of a letter's side and flop over the letter next door: the same, then the sideways limits (they start behind their letter).
SIDE = {"M over I": ((146, 192, -27, -2.1, 24, 17), 156, 640), "L over L": ((242, 214, -12, -1.2, 37, 17), 242, 640), "O over I": ((432, 194, 207, -4.4, 15, 17), 0, 428), "N over O": ((520, 244, 166, -.5, 9, 17), 0, 517)}
clips = "".join(f'<clipPath id="c{k}"><path d="M{a} 0H{b}V360H{a}z"/></clipPath>' for k, (_, a, b) in enumerate(SIDE.values()))
side = [f'<g clip-path="url(#c{k})">{burst(*p)}</g>' for k, (p, _, _) in enumerate(SIDE.values())]
def gold(*at): d = " ".join(M[i] for i in at); return f'<path d="{d}" fill="#5b3a0c" stroke="#2a1a05" stroke-width="5" stroke-linejoin="round" transform="translate(0 5)" filter="url(#d)"/><path d="{d}" fill="url(#g)"/>'
# back to front: M I L L I O N
art = f'<g mask="url(#m)">{"".join(burst(*p) for p in OUTER)}</g>{gold(1, 3, 4)}{side[0]}{side[1]}{side[2]}{gold(0, 2, 5)}{side[3]}{gold(6)}'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="The Last Million"><title>The Last Million</title>
<defs><linearGradient id="g" x1="0" y1="150" x2="0" y2="284" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f3cf72"/><stop offset=".55" stop-color="#d79d35"/><stop offset="1" stop-color="#f7dc92"/></linearGradient><filter id="d" filterUnits="userSpaceOnUse" x="0" y="0" width="640" height="360"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity=".85"/></filter>{defs}<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="360"><path d="M0 0H640V360H0z" fill="#fff"/><rect x="72" y="166" width="496" height="104" filter="url(#s)"/></mask>{clips}</defs>
<style>.p{{animation:lmp 5s ease-in-out infinite}}@keyframes lmp{{0%,60%,100%{{transform:none}}66%{{transform:translate(calc(var(--x)*1.15),calc(var(--y)*1.15))}}72%,84%{{transform:translate(var(--x),var(--y))}}}}@media (prefers-reduced-motion:reduce){{.p{{animation:none}}}}</style>
<path d="{" ".join(T)}" fill="#fff" filter="url(#d)"/>{art}</svg>'''
out = Path(__file__).resolve().parents[2]/"site/brand/games/last-million.svg"; out.write_text(svg); print(len(svg))
