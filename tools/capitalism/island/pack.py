#!/usr/bin/env python3
"""Lays the ring of spaces on the painted island and writes the game's pictures and data.

  python3 pack.py <work folder> <Open Sans .ttf>

The work folder holds island.png (the painting, 16:9), letters.png (sign.py) and ring-/quads- files (board.py wide, board.py tall).
Makes site/brand/capitalism/island/{wide,tall,sign}.webp and site/js/data/capisle.js. Then run tools/tv/shrink.py.
"""
import sys, os, json
from PIL import Image, ImageFilter, ImageChops, ImageDraw, ImageFont
IN, SANS = sys.argv[1], sys.argv[2]
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site"); OUT = f"{SITE}/brand/capitalism/island"; os.makedirs(OUT, exist_ok=True)
K = 1.25                                  # picture pixels for each board unit
SEA = (4, 16, 31)                         # the colour past the edge of the painting (css/capisle.css --sea)
SIGN = dict(cx=982.4, foot=494.4, w=560)  # on the 1920 x 1080 painting: the middle of the sign, where it stands, how wide
CROP = (550, 40, 860)                     # the part of the painting an upright phone sees: left, top, width
def blur(im, r): return im.resize((im.width // 4, im.height // 4)).filter(ImageFilter.GaussianBlur(r / 4)).resize(im.size, Image.BICUBIC)

# ---------- the sign, see-through ----------
w = round(SIGN["w"] * K); L = Image.open(f"{IN}/letters.png"); L = L.crop(L.getbbox()); h = round(L.height * w / L.width); L = L.resize((w, h), Image.LANCZOS)
W, H = w + 160, h + 190; cx, foot = W // 2, h + 80
layer = Image.new("RGBA", (W, H)); layer.paste(L, (cx - w // 2, foot - h)); a = layer.getchannel("A")
def coat(col, alpha): im = Image.new("RGBA", (W, H), col + (0,)); im.putalpha(alpha); return im
out = coat((6, 6, 4), blur(ImageChops.offset(a, 16, 26), 10).point(lambda v: int(v * .75)))
d = ImageDraw.Draw(out)
for i in range(30):  # the scaffolding it stands on
    x = cx - w * .46 + i * w * .92 / 29; y = foot - h * .36 - (x - cx) * .026
    d.line((x, y, x + 3, y + h * .42), fill=(58, 42, 24, 255), width=4); d.line((x + 3, y + h * .12, x + 17, y + h * .42), fill=(44, 32, 18, 255), width=2)
out = Image.alpha_composite(out, coat((255, 196, 112), blur(a, 44).point(lambda v: int(v * .4)))); out = Image.alpha_composite(out, layer)
f = ImageFont.truetype(SANS, 19); f.set_variation_by_axes([700, 100]); words = "POPULATION: FALLING  ·  RENTS: RISING"; m = Image.new("L", (W, H)); dm = ImageDraw.Draw(m); gap = 3
x = cx - sum(dm.textlength(c, font=f) + gap for c in words) / 2
for c in words: dm.text((x, foot + 44), c, font=f, fill=255, anchor="ls"); x += dm.textlength(c, font=f) + gap
out = Image.alpha_composite(out, coat((0, 0, 0), blur(m, 14).point(lambda v: min(255, v * 3)))); out = Image.alpha_composite(out, coat((255, 226, 160), m))
out.save(f"{OUT}/sign.webp", quality=90, method=6)
sign = [SIGN["cx"] - W / 2 / K, SIGN["foot"] - foot / K, W / K, H / K]

# ---------- the island with its 32 spaces ----------
paint = Image.open(f"{IN}/island.png").convert("RGB").resize((3840, 2160), Image.LANCZOS)
pool = Image.new("L", (960, 540)); c, y, r = SIGN["cx"] / 2, SIGN["foot"] / 2, SIGN["w"] / 2; ImageDraw.Draw(pool).ellipse((c - r * .56, y - r * .27, c + r * .56, y + r * .11), fill=120)
pool = pool.filter(ImageFilter.GaussianBlur(17)).resize(paint.size); paint = Image.composite(paint.point(lambda v: min(255, int(v * 2.1))), paint, pool)  # floodlit grass
data = {}
for shape in ("wide", "tall"):
    q = json.load(open(f"{IN}/quads-{shape}.json")); size = (round(q["w"] * K), round(q["h"] * K)); s = 1
    if shape == "tall": s = q["w"] / CROP[2]; bg = paint.crop([2 * v for v in (CROP[0], CROP[1], CROP[0] + CROP[2], CROP[1] + round(CROP[2] * q["h"] / q["w"]))])
    else: bg = paint
    bg = bg.resize(size, Image.LANCZOS); ring = Image.open(f"{IN}/ring-{shape}.png").convert("RGBA").resize(size, Image.LANCZOS); al = ring.getchannel("A").filter(ImageFilter.MaxFilter(3))
    if shape == "wide":  # the sea fades to one colour at the edges, for screens that show more than the painting
        e = Image.new("L", size, 0); ImageDraw.Draw(e).rectangle((26, 0, size[0] - 27, size[1] - 40), fill=255); bg = Image.composite(bg, Image.new("RGB", size, SEA), blur(e, 22))
    bg.paste((0, 0, 0), (0, 0), ImageChops.offset(blur(al, 16), 4, 14).point(lambda v: int(v * .8))); bg.paste(ring, (0, 0), ring)
    bg.save(f"{OUT}/{shape}.webp", quality=88, method=6)
    ox, oy = (CROP[0], CROP[1]) if shape == "tall" else (0, 0); xs = [p[0] for t in q["quads"] for p in t]; ys = [p[1] for t in q["quads"] for p in t]
    up = 10 if shape == "wide" else 50  # upright, the players on the top row need room for their hats inside the board's box
    data[shape] = dict(w=q["w"], h=q["h"], box=[round(min(xs) - 12), round(min(ys) - up), round(max(xs) - min(xs) + 24), round(max(ys) - min(ys) + 14 + up)],
                       sign=[round((sign[0] - ox) * s, 1), round((sign[1] - oy) * s, 1), round(sign[2] * s, 1), round(sign[3] * s, 1)], tiles=[[v for p in t for v in p] for t in q["quads"]])
with open(f"{SITE}/js/data/capisle.js", "w") as fo:
    fo.write("// Made by tools/capitalism/island/pack.py. The Island board (Kevin 2026-12-27): for each screen shape the picture's size, the part of it the\n// board needs (box), where the sign stands, and the four corners of every space (top left, top right, bottom right, bottom left).\n")
    fo.write("export const ISLE = {\n" + "".join(f" {k}: " + json.dumps({a: b for a, b in v.items() if a != 'tiles'})[:-1] + ', "tiles": [\n' + "".join("  " + json.dumps(t) + ",\n" for t in v["tiles"]) + " ] },\n" for k, v in data.items()) + "};\n")
for f in ("wide", "tall", "sign"): print(f, os.path.getsize(f"{OUT}/{f}.webp") // 1024, "KB")
