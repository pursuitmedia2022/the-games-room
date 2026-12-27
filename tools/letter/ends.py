"""Take Me to Your Letter's end-of-game set, "Joyride": the winner has pinched the saucer and flies off with the money, everybody else is left standing at the letterboxes.
Writes site/brand/ends/take-me-to-your-letter-*.webp and its part of endsets.js. usage: python3 ends.py <folder with spr/hull.png>"""
import json, re, random, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
SITE = Path(__file__).resolve().parents[2] / "site"; B = SITE / "brand/letter"; G = "take-me-to-your-letter"; K = 1.6; W, H = 1280, 900
hull = Image.open(Path(sys.argv[1]) / "hull.png").convert("RGBA"); R = 192; hw = round(2.3 * R * K); hull = hull.resize((hw, round(hw * hull.height / hull.width)), Image.LANCZOS); CX, CY = 640, 418 # the middle of the saucer
px = lambda v: round(v * K)
def note(w=46):
    n = Image.new("RGBA", (px(w), px(w * .54)), "#d9ffcf"); d = ImageDraw.Draw(n); d.rectangle((4, 4, n.width - 5, n.height - 5), fill="#3a9a44"); r = n.height * .27; d.ellipse((n.width / 2 - r, n.height / 2 - r, n.width / 2 + r, n.height / 2 + r), fill="#d9ffcf"); return n
def ship(c): c.alpha_composite(hull, (px(CX) - hull.width // 2, px(CY) - round(.8 / 1.12 * hull.height)))
def beam(c, y1, w1):
    m = Image.new("RGBA", c.size); d = ImageDraw.Draw(m)
    for s, a in ((1, 34), (.8, 40), (.55, 46)): d.polygon([(px(CX - 60 * s), px(CY + 30)), (px(CX + 60 * s), px(CY + 30)), (px(CX + w1 * s), px(y1)), (px(CX - w1 * s), px(y1))], fill=(110, 255, 130, a + 30))
    g = Image.linear_gradient("L").resize((c.width, px(y1 - CY - 30))); a = m.getchannel("A"); f = Image.new("L", c.size, 255); f.paste(g.point(lambda v: 255 - round(v * .85)), (0, px(CY + 30))); m.putalpha(Image.composite(a, Image.new("L", c.size), f.point(lambda v: v)).filter(ImageFilter.GaussianBlur(5))); c.alpha_composite(m)
    r = random.Random(4)
    for i in range(9): t = .16 + i * .095; n = note(30 + 20 * t).rotate(r.uniform(-70, 70), Image.BICUBIC, expand=True); c.alpha_composite(n, (px(CX + r.uniform(-.75, .75) * (40 + (w1 - 40) * t)) - n.width // 2, px(CY + 40 + (y1 - CY - 50) * t) - n.height // 2))
GROUND = 672 # no post ever shows its end: they all stand in grass
def grass(c, x0, x1):
    d = ImageDraw.Draw(c); r = random.Random(9); mid, half = (x0 + x1) / 2, (x1 - x0) / 2
    for i in range(round((x1 - x0) * 1.5)):
        x = r.uniform(x0, x1); e = (1 - ((x - mid) / half) ** 2) ** .5; y = GROUND + r.uniform(-3, 9) * e; h = r.uniform(12, 30) * (.35 + .65 * e); lean = r.uniform(-7, 7); g = r.uniform(.55, 1.15)
        d.polygon([(px(x - 2.4), px(y)), (px(x + 2.4), px(y)), (px(x + lean), px(y - h))], fill=(round(58 * g), round(138 * g), round(62 * g), 255))
def boxes(c, xs, w, y):
    for i, x in enumerate(xs):
        im = Image.open(B / f"n{[1, 7, 3, 6, 5, 2, 4, 8][i % 8]}.webp").convert("RGBA"); im = im.resize((px(w), round(px(w) * im.height / im.width)), Image.LANCZOS); c.alpha_composite(im, (px(x) - im.width // 2, px(y)))
    c.paste((0, 0, 0, 0), (0, px(GROUND), c.width, c.height)); grass(c, xs[0] - w * .85, xs[-1] + w * .85)
sets = {}
def save(c, n):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(SITE / f"brand/ends/{G}-{n}.webp", quality=86, method=6); return [round(v / K, 1) for v in (b[0], b[1], b[2] - b[0], b[3] - b[1])]
new = lambda: Image.new("RGBA", (px(W), px(H)))
WIN = [CX, CY - 108]; front = new(); ship(front)
for n in range(9):
    c = new(); y = 610 if n else 600; beam(c, y, 150 if n else 170); ship(c); gap = 112 if n < 8 else 102; at = [640 + (i - (n - 1) / 2) * gap for i in range(n)]; w = 96 if n < 8 else 88
    if n: boxes(c, at, w, 584)
    e = {"b": save(c, str(n)), "w": WIN, "cw": [CX, 506]}
    if n: e["s"] = [[x, 566] for x in at]; e["c"] = [[x, 692] for x in at]
    e["f"] = save(front, f"{n}-front"); sets[str(n)] = e
c = new(); boxes(c, [640], 110, 584); sets["l"] = {"b": save(c, "l"), "s": [[640, 562]], "c": [[640, 692]]}
P = SITE / "js/data/endsets.js"; src = P.read_text(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
P.write_text(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
