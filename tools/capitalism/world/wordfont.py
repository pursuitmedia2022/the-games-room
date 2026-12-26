"""Any font's outlines of the game's name for logo.py: python wordfont.py <font.woff> <text> <out.json>. An S with a line through it unless the text has its own $."""
import json, sys, os, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.boundsPen import BoundsPen
f = TTFont(sys.argv[1]); f.flavor = None; t = sys.argv[3]+".ttf"; f.save(t); text = sys.argv[2]
font = hb.Font(hb.Face(open(t, "rb").read())); b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(font, b); os.remove(t)
gs = f.getGlyphSet(); names = f.getGlyphOrder(); bp = BoundsPen(gs); gs[f.getBestCmap()[ord("I" if text.isupper() else "l")]].draw(bp); k = 100/(bp.bounds[3]-max(0, bp.bounds[1])); x = 0; items = []
for i, p in zip(b.glyph_infos, b.glyph_positions):
    n = names[i.codepoint]; q = BoundsPen(gs); gs[n].draw(q); items.append((n, x+p.x_offset, q.bounds, i.cluster)); x += p.x_advance
x0 = items[0][1]+items[0][2][0]; pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}")
for n, gx, *_ in items: gs[n].draw(Cu2QuPen(TransformPen(pen, (k, 0, 0, -k, (gx-x0)*k, 100)), .3))
s = next((i for i in items if text[i[3]] == "S"), None); h = [(100-i[2][3]*k, 100-i[2][1]*k) for i in items]
json.dump({"d": pen.getCommands(), "w": (items[-1][1]+items[-1][2][2]-x0)*k, "s": s and (s[1]-x0+(s[2][0]+s[2][2])/2)*k, "y": [min(a for a, _ in h), max(b for _, b in h)]}, open(sys.argv[3], "w"))
