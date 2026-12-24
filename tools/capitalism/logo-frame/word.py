"""CAPITALI$M as outlines (Josefin Sans Bold, plain S + straight line), cap height 100, ink from x=0. -> word.json"""
import json, sys, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f = TTFont(sys.argv[1]); f.flavor = None; f.save("/tmp/g/j.ttf")
font = hb.Font(hb.Face(open("/tmp/g/j.ttf", "rb").read()))
b = hb.Buffer(); b.add_str("CAPITALISM"); b.guess_segment_properties(); hb.shape(font, b)
gs = f.getGlyphSet(); names = f.getGlyphOrder()
bp = BoundsPen(gs); gs["I"].draw(bp); cap = bp.bounds[3]; k = 100 / cap
x = 0; items = []
for i, p in zip(b.glyph_infos, b.glyph_positions):
    n = names[i.codepoint]; q = BoundsPen(gs); gs[n].draw(q); items.append((n, x + p.x_offset, q.bounds)); x += p.x_advance
x0 = items[0][1] + items[0][2][0]
pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
for n, gx, _ in items: gs[n].draw(TransformPen(pen, (k, 0, 0, -k, (gx - x0) * k, 100)))
s = items[8]; sx = (s[1] - x0 + (s[2][0] + s[2][2]) / 2) * k
w = (items[-1][1] + items[-1][2][2] - x0) * k
json.dump({"d": pen.getCommands(), "w": w, "s": sx}, open("word.json", "w")); print(w, sx)
