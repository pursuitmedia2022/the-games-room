"""Wordsmith's logo: letter tiles piled in a blue velvet bag (Kevin's pick 2026-12-29). Makes the still logo from logo-art.webp and cuts it into the pieces
that move (css/logo-wordsmith.css): the bag with SMITH in it, and W, O, R, D, which sit behind SMITH and hop.
usage: python3 tools/wordsmith/logo.py && python3 tools/logofx/build.py, then tools/tv/cards.py"""
import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); G = HERE + "/../../site/brand/hubs/games/"
im = Image.open(HERE + "/logo-art.webp").convert("RGBA"); OX, OY, WIDE, PAD = 280, 20, 1000, 24
a = np.array(im); a[..., 3][a[..., 3] < 8] = 0; H, W = a.shape[:2]; r, g, b = (a[..., k].astype(int) for k in range(3))
# along the tops of S M I T H: everything above this line is W O R D
SKY = [(-280, 440), (30, 440), (42, 426), (60, 411), (75, 402), (110, 394), (150, 386), (230, 376), (270, 371), (290, 375), (305, 384), (318, 399), (328, 420), (336, 430), (346, 426), (351, 408), (361, 390), (380, 378), (400, 376), (440, 380), (520, 391), (580, 403),
       (600, 410), (611, 422), (613, 425), (618, 411), (630, 402), (650, 399), (720, 395), (820, 390), (845, 394), (860, 405), (867, 425), (870, 418), (878, 401), (895, 391), (915, 387), (1000, 383), (1085, 381), (1115, 387), (1135, 402), (1144, 425), (1158, 425),
       (1166, 408), (1180, 396), (1200, 390), (1250, 397), (1335, 411), (1342, 403), (1360, 403), (1395, 411), (1420, 429), (1432, 450), (1440, 500), (1768, 500)]
QUADS = {"d": [(1075, 51), (1402, 108), (1345, 416), (1037, 378)], "o": [(424, 70), (725, 100), (717, 412), (406, 392)], "r": [(721, 104), (1014, 45), (1068, 372), (757, 412)], "w": [(41, 114), (387, 10), (450, 359), (114, 407)]} # back to front
def shape(quad, rad, grow=0):
    """The tile's outline: the quad pulled in by rad, then grown back round."""
    m = Image.new("L", (W, H)); ImageDraw.Draw(m).polygon([(x + OX, y + OY) for x, y in quad], fill=255)
    d = nd.distance_transform_edt(np.array(m) > 0) > rad
    return nd.distance_transform_edt(~d) <= rad + grow
m = Image.new("L", (W * 2, H * 2)); ImageDraw.Draw(m).polygon([((x + OX) * 2, (y + OY) * 2) for x, y in SKY] + [(W * 2, H * 2), (0, H * 2)], fill=255)
low = np.array(m.resize((W, H), Image.LANCZOS)) / 255
base = a.copy(); base[..., 3] = (a[..., 3] * low).astype(np.uint8)
light = a[..., :3].min(-1) > 150
mine = {"w": (r > b + 12) | light | ((r > g + 15) & (b < 90)), "o": (b > r + 25) & (b > g + 25) | light, "r": (g > b + 15) & (g > r - 8) | light, "d": (r > g + 45) | light}
taken, tiles = low > .02, {}
for n in "wrod":
    full, core = shape(QUADS[n], 62, 3), shape(QUADS[n], 62, -26)
    own = full & (a[..., 3] > 200) & ~taken & (mine[n] | core); own = nd.binary_opening(own, iterations=2); lab, k = nd.label(own); own = lab == 1 + np.argmax(nd.sum(own, lab, range(1, k + 1)))
    seen = nd.binary_fill_holes(own); hidden = shape(QUADS[n], 62, -3) & taken & ~seen # where another tile covers it, its own colour carries on
    near = nd.distance_transform_edt(~nd.binary_erosion(seen, iterations=6), return_distances=False, return_indices=True)
    t = np.zeros_like(a); t[..., :3] = a[near[0], near[1], :3]; t[seen, :3] = a[seen, :3]
    t[..., 3] = np.array(Image.fromarray(((seen | hidden) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))); t[..., 3] = np.minimum(t[..., 3], np.where(taken, 255, a[..., 3]))
    tiles[n] = t; taken = taken | seen
layers = {**{n: tiles[n] for n in QUADS}, "bag": base}
still = Image.new("RGBA", (W, H))
for p in layers.values(): still.alpha_composite(Image.fromarray(p))
x0, y0, x1, y1 = still.getchannel("A").point(lambda v: 255 * (v > 10)).getbbox(); k = (WIDE - 2 * PAD) / (x1 - x0); size = (WIDE, round((y1 - y0) * k) + 2 * PAD)
def fit(p):
    out = Image.new("RGBA", size); out.paste(p.crop((x0, y0, x1, y1)).resize((WIDE - 2 * PAD, size[1] - 2 * PAD), Image.LANCZOS), (PAD, PAD)); return out
fit(Image.fromarray(a)).save(G + "wordsmith.webp", quality=92, method=6); parts = []
for n, p in layers.items():
    p = fit(Image.fromarray(p)); bx = p.getchannel("A").point(lambda v: 255 * (v > 6)).getbbox(); p.crop(bx).save(f"{G}fx/wordsmith-{n}.webp", quality=92, method=6)
    x, y, w, h = bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]; parts.append(dict(n=n, x=x, y=y, w=w, h=h, ox=x + w / 2, oy=y + h))
json.dump(dict(w=size[0], h=size[1], parts=parts), open(HERE + "/logo.json", "w")); print(size, parts)
