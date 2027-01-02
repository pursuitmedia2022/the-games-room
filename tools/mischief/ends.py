"""Mischief in Colour's end-of-game set: the winner in the middle of their own leadlight window with their name on its ribbon, everybody else on small glass medallions under it.
Writes site/brand/ends/mischief-*.webp and its part of endsets.js. usage: python3 ends.py"""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
SITE = Path(__file__).resolve().parents[2] / "site"; G = "mischief"; K = 1.6; W, H = 1280, 900; S = .6; TOP = 206
win = Image.open(SITE / "brand/mischief/art/winner.webp").convert("RGB"); px = lambda v: round(v * K)
def shape(im, mask, x, y, edge):  # a cut-out with a dark and a gold line round it
    c = Image.new("RGBA", (px(W), px(H))); e = Image.new("L", c.size); e.paste(mask, (px(x), px(y)))
    for grow, col in ((edge, "#1d120b"), (edge - 4, "#c8902f"), (4, "#1d120b")): c.paste(Image.new("RGBA", c.size, col), (0, 0), e.filter(ImageFilter.MaxFilter(grow * 2 + 1)).filter(ImageFilter.GaussianBlur(1)))
    c.paste(im, (px(x), px(y)), mask); return c
x0, x1, y1 = 330, 1270, 655; part = win.crop((x0, 0, x1, y1)).resize((px((x1 - x0) * S), px(y1 * S)), Image.LANCZOS)
m = Image.new("L", part.size); d = ImageDraw.Draw(m); w, h = part.size; d.ellipse((0, 0, w, h * 1.1), fill=255); d.rounded_rectangle((0, h * .55, w, h - 1), 46, fill=255) # a round-topped window
window = shape(part, m, 640 - (x1 - x0) * S / 2, TOP, 11)
D = 88; r = 76; med = win.crop((800 - r, 741 - r, 800 + r, 741 + r)).resize((px(D), px(D)), Image.LANCZOS); mm = Image.new("L", med.size); ImageDraw.Draw(mm).ellipse((3, 3, med.width - 4, med.height - 4), fill=255)
def save(c, n):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(SITE / f"brand/ends/{G}-{n}.webp", quality=86, method=6); return [round(v / K, 1) for v in (b[0], b[1], b[2] - b[0], b[3] - b[1])]
sets = {}; MY = 652
def add(c, xs):
    for x in xs: c.alpha_composite(shape(med, mm, x - D / 2, MY - D / 2, 5))
for n in range(9):
    c = window.copy(); at = [640 + (i - (n - 1) / 2) * 106 for i in range(n)]; add(c, at); e = {"b": save(c, str(n)), "w": [640, round(TOP + 315 * S, 1)], "cw": [640, round(TOP + 560 * S, 1)]}
    if n: e["s"] = [[x, MY] for x in at]; e["c"] = [[x, MY + 58] for x in at]
    sets[str(n)] = e
c = Image.new("RGBA", window.size); add(c, [640]); sets["l"] = {"b": save(c, "l"), "s": [[640, MY]], "c": [[640, MY + 58]]}
P = SITE / "js/data/endsets.js"; src = P.read_text(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); new = G not in d; d[G] = sets
P.write_text(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
