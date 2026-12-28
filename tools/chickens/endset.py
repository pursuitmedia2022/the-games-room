"""Don't Count Your Chickens: the scores page. The winner rides the egg cart in the golden egg, the fox has to pull it, everybody else sits in a cracked egg.
    python3 tools/chickens/endset.py     from the cut-outs in site/brand/chickens (film.py, pack.py) -> site/brand/ends/chickens-*.webp and its part of site/js/data/endsets.js"""
import json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."); PIC = ROOT + "/site/brand/chickens/"; OUT = ROOT + "/site/brand/ends/"; JS = ROOT + "/site/js/data/endsets.js"
S = 2  # pixels for each unit of the 1600 x 900 page
load = lambda n: Image.open(f"{PIC}{n}.webp").convert("RGBA")
CART, GOLD, FOX = load("film/cart"), load("film/half"), load("fox-cry")

def plain(im):  # the golden shell, painted as an ordinary speckled one
    a = np.array(im).astype(float); l = a[..., :3] @ (.3, .55, .15) / 255; l = np.clip((l - .12) / .75, 0, 1) ** .75
    for k, (d, m) in enumerate(((112, 252), (82, 238), (58, 218))): a[..., k] = d + (m - d) * l
    r = np.random.default_rng(3); dots = Image.new("L", im.size); g = ImageDraw.Draw(dots)
    for _ in range(46): x, y, s = r.uniform(0, im.width), r.uniform(im.height * .2, im.height), r.uniform(1.5, 4.5); g.ellipse((x - s, y - s * .8, x + s, y + s * .8), fill=int(r.uniform(70, 150)))
    q = np.array(dots.filter(ImageFilter.GaussianBlur(.8)))[..., None] / 255; a[..., :3] = a[..., :3] * (1 - q) + np.array((150, 98, 60)) * q
    return Image.fromarray(a.astype("uint8"))
SHELL = plain(GOLD)
def inside(im):  # the far wall of the shell, seen over the front edge: the players sit between the two (Kevin 2026-12-28: "the player should be IN the egg")
    a = np.array(im.transpose(Image.FLIP_LEFT_RIGHT)).astype(float); hh, w = a.shape[:2]; x = abs(np.arange(w) / w * 2 - 1); y = np.arange(hh)[:, None] / hh
    a[..., :3] *= (np.clip(.74 - .5 * y, .3, 1) * (.72 + .28 * x))[..., None]; return Image.fromarray(a.astype("uint8"))
GOLD_IN, SHELL_IN = inside(GOLD), inside(SHELL)
def egg(back, front, pic, wall, w, x, bottom): put(back, wall, w * .97, x, bottom - w * .2); put(front, pic, w, x, bottom)

def page(): return Image.new("RGBA", (1600 * S, 900 * S))
def put(im, pic, w, x, bottom):  # w wide, its middle at x, standing on bottom
    hh = w * pic.height / pic.width; p = pic.convert("RGBa").resize((round(w * S), round(hh * S)), Image.LANCZOS).convert("RGBA"); im.alpha_composite(p, (round((x - w / 2) * S), round((bottom - hh) * S)))
def shade(im, x, y, w):
    q = Image.new("RGBA", im.size); ImageDraw.Draw(q).ellipse([v * S for v in (x - w / 2, y - w * .07, x + w / 2, y + w * .07)], fill=(0, 0, 0, 120)); im.alpha_composite(q.filter(ImageFilter.GaussianBlur(7 * S)))

sets = json.loads(re.search(r"export default (\{.*\});", open(JS).read(), re.S)[1])
mine = sets["chickens"] = {}
def save(im, name):
    b = im.getbbox(); im.crop(b).save(f"{OUT}{name}.webp", quality=86, method=6); return [round(v / S, 1) for v in (b[0], b[1], b[2] - b[0], b[3] - b[1])]
for n in [*range(9), "l"]:
    k = 1 if n == "l" else n; gap = 104 if k == 8 else 114; X = [640 + (i - (k - 1) / 2) * gap for i in range(k)]; back, front = page(), page(); d = mine[str(n)] = {}
    if n != "l": shade(back, 640, 543, 400); shade(back, 948, 543, 120); put(back, FOX, 112, 948, 548); put(back, CART, 440, 693, 545); egg(back, front, GOLD, GOLD_IN, 170, 640, 439); d |= {"w": [640, 306], "cw": [640, 462]}
    for x in X: shade(back, x, 664, 86); egg(back, front, SHELL, SHELL_IN, 98, x, 672)
    d["b"] = save(back, f"chickens-{n}"); d["f"] = save(front, f"chickens-{n}-front")
    if k: d |= {"s": [[x, 597] for x in X], "c": [[x, 692] for x in X]}
head = open(JS).read().split("export default")[0]
open(JS, "w").write(head + "export default " + json.dumps(sets, separators=(",", ":")).replace('},"', '},\n"') + ";\n")  # laid out as tools/cashier/pack.py does
