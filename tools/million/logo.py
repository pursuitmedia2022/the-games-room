"""The Last Million logo: THE LAST over MILLION in gold, standing on a pile of money, with notes drifting down behind.
Needs pile.png (scenes.py potL) and the note pictures: python3 tools/million/logo.py <font: big-shoulders-display-latin-900-normal.woff> <renders dir>"""
import sys, base64, io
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
    i = Image.open(R/f).convert("RGBA"); i = i.crop(i.getbbox()); i = i.resize((w, round(i.height*w/i.width)), Image.LANCZOS); b = io.BytesIO(); i.save(b, "WEBP", quality=84, method=6); return "data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode(), i.height/i.width
pile, a = pic("pile.png", 1100); W = 580; notes = [pic(f"note{i}.png", 150) for i in (0, 1, 2, 5)]
fly = "".join(f'<image class="n" href="{notes[i][0]}" x="{x}" y="-70" width="62" height="{62*notes[i][1]:.0f}" style="animation-delay:{d}s"/>' for i, x, d in ((0, 60, 0), (1, 196, -2.6), (2, 390, -1.3), (3, 520, -3.8)))
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="The Last Million"><title>The Last Million</title>
<defs><linearGradient id="g" x1="0" y1="130" x2="0" y2="264" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f3cf72"/><stop offset=".55" stop-color="#d79d35"/><stop offset="1" stop-color="#f7dc92"/></linearGradient><filter id="d" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".6"/></filter></defs>
<style>.n{{animation:lmf 5.2s linear infinite;transform-box:fill-box;transform-origin:center}}@keyframes lmf{{0%{{transform:none;opacity:0}}10%,75%{{opacity:1}}100%{{transform:translateY(330px) rotate(220deg);opacity:0}}}}@media (prefers-reduced-motion:reduce){{.n{{animation:none;opacity:0}}}}</style>
{fly}<path d="{word("THE LAST", 92, 320, 106, 9)}" fill="#fff" filter="url(#d)"/>
<path d="{word("MILLION", 172, 320, 264, 3)}" fill="#5b3a0c" transform="translate(0 6)" filter="url(#d)"/><path d="{word("MILLION", 172, 320, 264, 3)}" fill="url(#g)"/><image href="{pile}" x="{320-W/2}" y="{334-W*a:.0f}" width="{W}" height="{W*a:.0f}"/></svg>'''
out = Path(__file__).resolve().parents[2]/"site/brand/games/last-million.svg"; out.write_text(svg); print(len(svg))
