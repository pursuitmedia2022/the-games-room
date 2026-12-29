"""Chess, Night Bar (a 1930s cubist martini poster): makes site/brand/chess/bar/ from the two paintings (project files concepts/chess/poster/src).
Usage: python tools/chess/bar/paint.py <folder with nbboard.png and nbmen.png>. Prints SIZE for lib/barboard.js.
scene.webp = the bar with the painted board taken out (the real board is its own picture, because it turns), board.webp = the board from straight above,
wP.webp to bK.webp = the pieces (w = red, b = teal), all facing right."""
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), "../../../site/brand/chess/bar"); os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(3)

# ---- the bar without its board. Points are in a 2000 x 1125 picture.
K = 2048 / 2000; im = Image.open(f"{src}/nbboard.png").convert("RGB"); W, H = im.size; a = np.asarray(im).astype(float)
P = lambda q: [(x * K, y * K) for x, y in q]
hole = Image.new("L", (W, H)); ImageDraw.Draw(hole).polygon(P([(240, 1000), (240, 930), (522, 411), (1476, 411), (1746, 930), (1746, 1000)]), fill=255); h = np.asarray(hole) > 0
rim = lambda x: (530 + 1.68e-4 * (x / K - 1000) ** 2) * K  # the edge of the round table
soft = np.asarray(im.filter(ImageFilter.GaussianBlur(5))).astype(float); b = a.copy(); yy = np.arange(H)
for x in range(W):
    ys = np.nonzero(h[:, x])[0]
    if not len(ys): continue
    top = ys[0]; edge = soft[max(0, top - 9), x]; r = rim(x); u = (yy - top) / K
    fade = np.exp(-np.clip(u, 0, None) / 150)[:, None]; wall = edge * fade + np.array([11, 13, 15]) * (1 - fade)
    if top > r - 4: tab = wall  # the table carries on
    else:
        side = 0; t = np.exp(-np.clip((yy - r) / K, 0, None) / 210)[:, None]
        tab = np.array([13, 11, 11]) * (1 - side * t) + np.array([112, 20, 14]) * side * t
    col = np.where((yy < r)[:, None], wall, tab)
    if top <= r - 4: col += np.array([150, 104, 48])[None] * np.exp(-((yy - r) / 1.5) ** 2)[:, None]
    b[ys, x] = col[ys]
g = rng.normal(0, 1, (H, W)); g = np.asarray(Image.fromarray(((g + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(float); g = (g - g.mean()) / g.std()
b = np.where(h[..., None], b * (1 + .075 * g[..., None]) + g[..., None] * .8, b)
m = np.asarray(hole.filter(ImageFilter.GaussianBlur(1.6))).astype(float)[..., None] / 255; m = np.maximum(m, h[..., None]); b = a * (1 - m) + b * m
Image.fromarray(b.clip(0, 255).astype(np.uint8)).save(f"{out}/scene.webp", quality=88, method=6)

# ---- the board from above: 1200 square, the squares from 76 to 1124
N, E = 1200, 76; S = (N - 2 * E) / 8; bd = Image.new("RGB", (N, N), (20, 19, 19)); d = ImageDraw.Draw(bd)
for r in range(8):
    for c in range(8): d.rectangle([E + c * S, E + r * S, E + (c + 1) * S, E + (r + 1) * S], fill=(240, 216, 172) if (r + c) % 2 == 0 else (30, 30, 32))
y, x = np.mgrid[0:N, 0:N] / N; q = np.asarray(bd).astype(float); inside = (x * N > E) & (x * N < N - E) & (y * N > E) & (y * N < N - E)
# airbrushed planes on the frame, one colour a side: warm grey, teal, warm grey, teal
fr = np.zeros((N, N, 3)); side = np.argmin(np.stack([x, 1 - x, y, 1 - y]), 0); cols = np.array([[142, 118, 88], [24, 76, 84], [24, 76, 84], [142, 118, 88]], float); run = np.where(side < 2, y, x); run = np.where((side == 1) | (side == 2), 1 - run, run)
fr = cols[side] * (.12 + .88 * run[..., None] ** 2.2) + np.array([16, 16, 17]) * .6
q = np.where(inside[..., None], q, fr); gg = rng.normal(0, 1, (N, N)); gg = np.asarray(Image.fromarray(((gg + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9))).astype(float); gg = (gg - gg.mean()) / gg.std()
lo = np.asarray(Image.fromarray((rng.random((9, 9)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC)).astype(float)[..., None] / 255
bd = Image.fromarray((q * (.95 + .07 * lo) * (1 + .022 * gg[..., None]) + gg[..., None] * .8).clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(bd)
for k, w in ((0, 9), (E - 5, 4)): d.rectangle([k, k, N - 1 - k, N - 1 - k], outline=(214, 164, 72), width=w)
bd.save(f"{out}/board.webp", quality=88, method=6)

# ---- the pieces
men = Image.open(f"{src}/nbmen.png"); A = np.asarray(men).copy(); A[..., 3][A[..., 3] < 40] = 0; size = {}
for r, side in enumerate("wb"):
    for c, p in enumerate("PRNBQK"):
        x0, x1 = [int(v * K) for v in ((60, 345), (346, 660), (661, 990), (991, 1315), (1316, 1630), (1631, 1960))[c]]; y0, y1 = ((0, 572) if r == 0 else (572, 1125)); cell = A[int(y0 * K):int(y1 * K), x0:x1]
        al = cell[..., 3] > 60; keep = np.nonzero(al.sum(1) > 2)[0]; xs = np.nonzero(al.sum(0) > 2)[0]; t, bt, l, rt = keep[0], keep[-1] + 1, xs[0], xs[-1] + 1
        cut = Image.fromarray(cell[t:bt, l:rt]); w, hh = cut.size; foot = np.nonzero(al[bt - int(30 * K):bt, l:rt].any(0))[0]; mid = (foot[0] + foot[-1]) / 2 / w; base = (foot[-1] - foot[0]) / hh
        k = 1.0 if hh <= 420 else 420 / hh; cut.resize((round(w * k), round(hh * k)), Image.LANCZOS).save(f"{out}/{side}{p}.webp", quality=90, method=6)
        size[side + p] = [round(w / hh, 3), round(mid, 3), round(base, 3)]
print(json.dumps(size))

# ---- the footer (Kevin's players sit in half moons): a moon for each side and the beam of light, twice the size of the 1600 stage
def stipple(alpha, seed):  # airbrush: the edge of a shade breaks up into fine dots
    n = np.random.default_rng(seed).random(alpha.shape); return np.clip((alpha * 1.25 - n * .55) * 2.2, 0, 1) * .55 + alpha * .45
MW, MH, CX, R = 580, 330, 252, 326
yy, xx = np.mgrid[0:MH, 0:MW].astype(float); dist = np.hypot(xx - CX, MH - yy); aa = lambda v: np.clip(v + .5, 0, 1)
for name, col in (("moon-w", (197, 48, 29)), ("moon-b", (31, 109, 115))):
    pic = np.zeros((MH, MW, 3)) + (217, 169, 78); dark = np.clip(1 - (xx - CX) / 300, 0, 1) ** 1.1 * .86 * (xx > CX); dark = np.where(xx > CX, stipple(dark, 5), 0)
    warm = np.where((MH - yy) < (xx - CX) * .66, np.clip(.62 - (xx - CX) / 620, 0, 1), 0); inner = np.array(col, float) * (1 - dark[..., None]); inner = inner * (1 - warm[..., None]) + np.array((217, 150, 70)) * warm[..., None]
    q = aa(R - 14 - dist)[..., None]; pic = pic * (1 - q) + inner * q; al = aa(R - dist) * 255
    im = Image.fromarray(np.dstack([pic, al]).clip(0, 255).astype(np.uint8), "RGBA"); (im if name == "moon-w" else im.transpose(Image.FLIP_LEFT_RIGHT)).save(f"{out}/{name}.webp", quality=90, method=6)
BW, BH = 900, 216; yy, xx = np.mgrid[0:BH, 0:BW].astype(float); u = xx - (BH - yy) * 1.3; al = stipple(np.clip(1 - xx / 830, 0, 1) ** 1.25 * .8, 9) * aa(u) * aa(520 + (BH - yy) * .5 - u)
Image.fromarray(np.dstack([np.zeros((BH, BW, 3)) + (217, 169, 78), al * 255]).astype(np.uint8), "RGBA").save(f"{out}/beam.webp", quality=88, method=6)

# ---- the two kings on the page before the game
SP = Image.new("RGBA", (620, 700)); kg = {s: Image.open(f"{out}/{s}K.webp") for s in "wb"}
for s, x, hh, t in (("b", 330, 560, -5), ("w", 40, 690, 3)): k = kg[s].resize((round(kg[s].width * hh / kg[s].height), hh), Image.LANCZOS).rotate(t, expand=True, resample=Image.BICUBIC); SP.alpha_composite(k.crop((0, 0, k.width, min(k.height, 700))), (x, 700 - min(k.height, 700)))
SP.crop(SP.getbbox()).save(os.path.join(out, "../../brief/chess.webp"), quality=88, method=6)

# ---- behind the phones: the arch and the moon
sc = Image.open(f"{out}/scene.webp"); sc.crop((152, 0, 152 + 600, 1000)).resize((720, 1200), Image.LANCZOS).save(f"{out}/phone.webp", quality=80, method=6)
