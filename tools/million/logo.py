"""The Last Million logo: THE LAST over MILLION in gold, with cash bursting out from behind the letters in seven spots.
Needs the note pictures: python3 tools/million/logo.py <font: big-shoulders-display-latin-900-normal.woff> <renders dir>"""
import sys, base64, io, math
import numpy as np
from pathlib import Path
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F = TTFont(sys.argv[1]); R = Path(sys.argv[2]); fmt = lambda v: f"{v:.1f}".rstrip("0").rstrip("."); GS, CM, U = F.getGlyphSet(), F.getBestCmap(), F["head"].unitsPerEm
def word(t, size, cx, y, gap):
    s = size/U; ws = [F["hmtx"][CM[ord(c)]][0]*s for c in t]; x = cx-(sum(ws)+gap*(len(t)-1))/2; o = []
    for c, w in zip(t, ws): p = SVGPathPen(GS, ntos=fmt); GS[CM[ord(c)]].draw(TransformPen(p, (s, 0, 0, -s, x, y))); o.append(p.getCommands()); x += w+gap
    return " ".join(o)
def pic(f, w):
    """A bundle, turned so that its long side lies flat."""
    i = Image.open(R/f).convert("RGBA"); ys, xs = np.nonzero(np.asarray(i)[..., 3] > 128); c = np.cov(xs, ys); i = i.rotate(math.degrees(math.atan2(2*c[0, 1], c[0, 0]-c[1, 1]))/2, Image.BICUBIC, expand=True); i = i.crop(i.getbbox()); i = i.resize((w, round(i.height*w/i.width)), Image.LANCZOS); b = io.BytesIO(); i.save(b, "WEBP", quality=84, method=6); return "data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode(), i.height/i.width
notes = [pic(f"note{i}.png", 200) for i in (0, 1, 2)]
NW, T, M = 84, word("THE LAST", 92, 320, 114, 9), word("MILLION", 172, 320, 284, 3)
defs = "".join(f'<image id="n{k}" href="{n}" x="{-NW/2}" y="{fmt(-NW*r/2)}" width="{NW}" height="{fmt(NW*r)}"/>' for k, (n, r) in enumerate(notes))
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
# seven spots: (x, y, the way it bursts, delay)
SPOTS = [(94, 168, 238, 0), (312, 172, 256, -2.1, 17, 30), (548, 170, 300, -3.6), (87, 236, 172, -1.2), (550, 232, 12, -.5), (200, 262, 98, -3), (452, 262, 80, -4.4)]
out_ = "".join(burst(*p) for p in SPOTS)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="The Last Million"><title>The Last Million</title>
<defs><linearGradient id="g" x1="0" y1="150" x2="0" y2="284" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f3cf72"/><stop offset=".55" stop-color="#d79d35"/><stop offset="1" stop-color="#f7dc92"/></linearGradient><filter id="d" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity=".85"/></filter>{defs}<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="360"><path d="M0 0H640V360H0z" fill="#fff"/><rect x="72" y="166" width="496" height="104" filter="url(#s)"/></mask></defs>
<style>.p{{animation:lmp 5s ease-in-out infinite}}@keyframes lmp{{0%,60%,100%{{transform:none}}66%{{transform:translate(calc(var(--x)*1.15),calc(var(--y)*1.15))}}72%,84%{{transform:translate(var(--x),var(--y))}}}}@media (prefers-reduced-motion:reduce){{.p{{animation:none}}}}</style>
<g mask="url(#m)">{out_}</g><path d="{T}" fill="#fff" filter="url(#d)"/>
<path d="{M}" fill="#5b3a0c" stroke="#2a1a05" stroke-width="5" stroke-linejoin="round" transform="translate(0 5)" filter="url(#d)"/><path d="{M}" fill="url(#g)"/></svg>'''
out = Path(__file__).resolve().parents[2]/"site/brand/games/last-million.svg"; out.write_text(svg); print(len(svg))
