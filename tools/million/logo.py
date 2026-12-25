"""The Last Million logo: THE LAST over MILLION in gold, with bundles of cash stuffed in behind the letters and popping out.
Needs the note pictures: python3 tools/million/logo.py <font: big-shoulders-display-latin-900-normal.woff> <renders dir>"""
import sys, base64, io, math, random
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
def pic(f, w, dim=1):
    i = Image.open(R/f).convert("RGBA"); i = i.crop(i.getbbox()); i = i.resize((w, round(i.height*w/i.width)), Image.LANCZOS); i = Image.merge("RGBA", [c.point(lambda v: int(v*dim)) for c in i.split()[:3]]+[i.getchannel("A")]); b = io.BytesIO(); i.save(b, "WEBP", quality=84, method=6); return "data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode(), i.height/i.width
notes = [pic(f"note{i}.png", 190) for i in (0, 1, 2, 5)]; dark = pic("note1.png", 150, .5)
NW, T, M = 78, word("THE LAST", 92, 320, 114, 9), word("MILLION", 172, 320, 284, 3)
defs = "".join(f'<image id="{k}" href="{n}" x="{-NW/2}" y="{fmt(-NW*r/2)}" width="{NW}" height="{fmt(NW*r)}"/>' for k, (n, r) in {**{f"n{i}": n for i, n in enumerate(notes)}, "dk": dark}.items())
rnd = random.Random(8); H = NW*max(r for _, r in notes)
def wad(x, y, ang, k, push=0, delay=0):
    """One bundle, long side pointing along ang. push = how far it shoves itself out and back; it always stays clear of the picture's edge."""
    c, s_ = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    for p in (0, push): ex, ey = abs(c)*NW/2+abs(s_)*H/2, abs(s_)*NW/2+abs(c)*H/2; X, Y = x+c*p, y+s_*p; assert ex < X < 640-ex and ey < Y < 360-ey, ("cut off", x, y, ang)
    u = f'<use href="#{k}"/>'
    if push: u = f'<g class="p" style="--p:{push}px;animation-delay:{delay}s">{u}</g>'
    return f'<g transform="translate({fmt(x)} {fmt(y)}) rotate({fmt(ang)})">{u}</g>'
# in the shade, filling the gaps between the letters
back = "".join(wad(x, y+rnd.uniform(-6, 6), rnd.uniform(-35, 35)+90*(j % 2), "dk") for y in (178, 214, 250) for j, x in enumerate(range(92, 560, 42)))
# popping out: (x, y, the way it points)
OUT = [(70, 174, 215), (62, 212, 176), (70, 254, 150), (570, 172, -38), (577, 214, 6), (570, 254, 32),            # the two ends
       (100, 146, 248), (142, 146, 283), (196, 148, 262), (246, 146, 280), (300, 148, 258), (352, 146, 284), (404, 148, 264), (458, 144, 278), (506, 146, 254), (546, 146, 294),  # over the top
       (98, 280, 112), (146, 282, 78), (200, 284, 100), (252, 282, 72), (306, 284, 106), (358, 282, 82), (412, 284, 98), (462, 282, 70), (512, 284, 108), (550, 280, 62)]  # out of the bottom
order = list(range(len(OUT))); rnd.shuffle(order); PUSH = {0, 2, 4, 6, 8, 11, 13, 15, 17, 19, 21, 24}
out_ = "".join(wad(*OUT[j], f"n{j % 4}", 10 if j in PUSH else 0, -rnd.uniform(0, 4)) for j in order)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="The Last Million"><title>The Last Million</title>
<defs><linearGradient id="g" x1="0" y1="150" x2="0" y2="284" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f3cf72"/><stop offset=".55" stop-color="#d79d35"/><stop offset="1" stop-color="#f7dc92"/></linearGradient><filter id="d" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity=".85"/></filter>{defs}</defs>
<style>.p{{animation:lmp 4s ease-in-out infinite}}@keyframes lmp{{0%,55%,100%{{transform:none}}64%,82%{{transform:translateX(var(--p))}}70%{{transform:translateX(calc(var(--p)*.8)) rotate(2deg)}}}}@media (prefers-reduced-motion:reduce){{.p{{animation:none}}}}</style>
{back}{out_}<path d="{T}" fill="#fff" filter="url(#d)"/>
<path d="{M}" fill="#5b3a0c" stroke="#2a1a05" stroke-width="5" stroke-linejoin="round" transform="translate(0 5)" filter="url(#d)"/><path d="{M}" fill="url(#g)"/></svg>'''
out = Path(__file__).resolve().parents[2]/"site/brand/games/last-million.svg"; out.write_text(svg); print(len(svg))
