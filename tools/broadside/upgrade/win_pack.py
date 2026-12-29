"""Packs the paintings of Broadside's winner's film (site/js/lib/bswin.js) into site/brand/broadside/win/.
Usage: python3 win_pack.py <source>, the project files folder concepts/broadside/upgrade/winner/src (v-*.png)."""
import sys, os
from PIL import Image, ImageDraw, ImageChops, ImageFilter
S, D = sys.argv[1], os.path.join(os.path.dirname(__file__), "../../../site/brand/broadside/win/"); os.makedirs(D, exist_ok=True)
rd = lambda n: Image.open(f"{S}/v-{n}.png").convert("RGBA")
def put(im, n, size=None, q=86):
    if size: im = im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")
    im.save(f"{D}{n}.webp", quality=q, method=6, alpha_quality=92)
for n in ("isle", "cave", "wall", "gold"): rd(n).convert("RGB").resize((1920, 1080), Image.LANCZOS).save(f"{D}{n}.webp", quality=82, method=6)
def mask(im, *polys): # polys in the units of the film: 640 across
    q = im.width / 640; m = Image.new("L", im.size, 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([(x * q, y * q) for x, y in p], fill=255)
    return m.filter(ImageFilter.GaussianBlur(1))
def cut(im, m): o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel("A"), m)); return o
b = rd("boat"); L = [(0, 90), (196, 90), (196, 122), (178, 130), (124, 160), (112, 262), (0, 262)]; R = [(640 - x, y) for x, y in L]
oars, front = mask(b, L, R), mask(b, [(0, 254), (640, 254), (640, 425), (0, 425)], [(118, 158), (150, 152), (172, 158), (184, 180), (186, 190), (204, 200), (206, 262), (118, 262)])
hull = cut(b, ImageChops.invert(oars)); size = (1280, 850)
put(hull, "boat", size); put(cut(hull, front), "boat-front", size); put(cut(b, oars), "oars", size)
d = rd("door"); A = d.getchannel("A").point(lambda v: 255 if v > 40 else 0); half = d.width // 2
for n, x0, x1 in (("door", 0, half + 20), ("wheel", half + 20, d.width)):
    box = A.crop((x0, 0, x1, d.height)).getbbox(); im = d.crop((x0 + box[0], box[1], x0 + box[2], box[3])); print(n, im.size); put(im, n, (im.width * 3 // 4, im.height * 3 // 4))
c = rd("chest"); A = c.getchannel("A").point(lambda v: 255 if v > 40 else 0)
for n, x0, x1 in (("shut", 0, 1050), ("open", 1050, 2048)):
    box = A.crop((x0, 0, x1, c.height)).getbbox(); im = c.crop((x0 + box[0], box[1], x0 + box[2], box[3])); print(n, im.size); put(im, "chest-" + n)
