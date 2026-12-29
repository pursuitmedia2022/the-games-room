"""Chess, Night Bar: the moving parts of the twelve abstract attacks (lib/barattacks.js), into site/brand/chess/bar/a/. Run after paint.py.
Usage: python tools/chess/bar/attacks.py <project files concepts/chess/poster/defeats/more/src>. a3, b3 and c3.png are the paintings, four to a sheet; what has to turn
or stretch (rings, records, moons, sprays) is drawn here. -w is for a red piece, -b for a teal one (red and teal change places)."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
src = sys.argv[1]; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/chess/bar/a"); os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(5); CREAM, INK, RED, TEAL = [np.array(c, float) for c in ((243, 224, 190), (13, 15, 17), (214, 44, 28), (42, 122, 130))]
def smooth(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def save(a, name, q=82): im = Image.fromarray(np.asarray(a).clip(0, 255).astype(np.uint8)); im.save(f"{out}/{name}.webp", quality=q, method=6, alpha_quality=80); print(name, im.size, os.path.getsize(f"{out}/{name}.webp") // 1024, "KB")
def swap(rgb):  # as in scenes.py
    im = Image.fromarray(rgb.clip(0, 255).astype(np.uint8)); hsv = np.asarray(im.convert("HSV")).astype(float); h, s = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255
    near = lambda c, w: 1 - smooth(np.abs((h - c + 180) % 360 - 180), w * .55, w); r, t = near(5, 34) * smooth(s, .3, .6), near(192, 45) * smooth(s, .2, .45)
    lum = rgb.max(-1, keepdims=True) / 255; return rgb * (1 - r[..., None] - t[..., None]) + r[..., None] * lum ** 1.1 * np.array([44, 146, 156]) + t[..., None] * np.minimum(1, lum * 1.55) * np.array([205, 40, 27])
def both(rgba, name, **k): save(rgba, f"{name}-w", **k); save(np.dstack([swap(rgba[..., :3]), rgba[..., 3]]), f"{name}-b", **k)
P = {}
for n, gut in (("a", (570, 581)), ("b", (542, 554)), ("c", (568, 583))):  # the four paintings of each sheet, 1014 x 566
    im = Image.open(f"{src}/{n}3.png").convert("RGB")
    for y in (0, 1):
        for x in (0, 1): t, b = ((6, gut[0]), (gut[1], 1145))[y]; h = b - t; w = min(1010, round(h * 1014 / 566)); h2 = round(w * 566 / 1014); x0 = x * 1026 + 6 + (1010 - w) // 2; t += (h - h2) // 2; P[len(P) + 1] = np.asarray(im.crop((x0, t, x0 + w, t + h2)).resize((1014, 566), Image.LANCZOS)).astype(float)
H, W = 566, 1014; yy, xx = np.mgrid[0:H, 0:W].astype(float); K = 1600 / 1014
def poly(pts, size=(W, H)): m = Image.new("L", (size[0] * 4, size[1] * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pts], fill=255); return np.asarray(m.resize(size, Image.LANCZOS)) / 255
def up(rgb, al, box=None):  # out of the painting at the size of the stage
    x0, y0, x1, y1 = box or (0, 0, W, H); a = np.dstack([rgb, al * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8); return np.asarray(Image.fromarray(a).resize((round((x1 - x0) * K), round((y1 - y0) * K)), Image.LANCZOS)).astype(float)
def blob(m, close=5): l, n = N.label(m); m = l == 1 + np.argmax(N.sum(m, l, range(1, n + 1))); return N.gaussian_filter(N.binary_erosion(N.binary_fill_holes(N.binary_closing(m, iterations=close)), border_value=1).astype(float), .8)
def lift(rgb, lo=22, hi=95): m = rgb.max(-1); al = np.clip((m - lo) / (hi - lo), 0, 1); k = np.maximum(al, .05)[..., None]; return np.where(al[..., None] > 0, np.minimum(255, INK + (rgb - INK) / k), rgb), al  # airbrush off a black ground
isred = lambda p: p[..., 0] - p[..., 2]

# 1 The Cork
p = P[1]; save(up(p, poly([(0, 468), (178, 392), (185, 372), (215, 362), (235, 350), (265, 353), (302, 380), (330, 425), (337, 460), (333, 492), (318, 508), (303, 500), (302, 522), (287, 566), (0, 566)]), (0, 346, 342, 566)), "bottle")
for k, (big, num) in enumerate(((3.2, 1500), (5.5, 700), (9, 260))):  # a cone of grains, out of the left end
    a = np.zeros((460, 1000)); im = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(im); u = rng.random(num) ** .75; q = (rng.random((num, 3)).sum(1) - 1.5) * .72
    for i in range(num): x, y, z = 990 * u[i], 230 + q[i] * 215 * u[i] ** .85, big * (.4 + rng.random() * .8) * (.5 + u[i] * .6); d.rectangle((x - z / 2, y - z / 2, x + z / 2, y + z / 2), fill=int((110 + 145 * rng.random()) * min(1, (1 - u[i]) * 4)))
    save(np.dstack([np.ones((460, 1000, 3)) * CREAM, np.asarray(im)]), f"spray{k + 1}")
for name, col in (("c", CREAM), ("w", RED), ("b", TEAL)):  # a round puff of the same
    im = Image.new("L", (520, 520)); d = ImageDraw.Draw(im)
    for i in range(900 if name == 'c' else 2200): r, t, z = 250 * rng.random() ** .8, rng.random() * 6.283, 1.5 + 9 * rng.random() ** 4; x, y = 260 + r * np.cos(t), 260 + r * np.sin(t); d.rectangle((x - z / 2, y - z / 2, x + z / 2, y + z / 2), fill=int((120 + 135 * rng.random()) * (1 - (r / 262) ** 2)))
    save(np.dstack([np.ones((520, 520, 3)) * col, np.asarray(im)]), f"puff-{name}")
# 2 Pulling the Rug: one length of it, folded
h, w = 330, 1200; y, x = np.mgrid[0:h, 0:w].astype(float); n = rng.random((h, w)); v = y / h; f = np.select([v < .025, v < .30, v < .56], [1.25, .98, .74], .5); f = f * (1 - .16 * n); al = np.where(v < .56, 1, np.clip((1 - (v - .56) / .44) * 1.5 - n * .75, 0, 1)); al *= np.clip(y / 1.5, 0, 1)
c = np.where(f[..., None] > 1, RED + (np.array([255, 170, 120]) - RED) * .7, RED * f[..., None]); both(np.dstack([c, al * 255]), "rug")
# 3 Going Up
p = P[3]; both(up(p, poly([(0, 299), (513, 113), (515, 98), (534, 80), (569, 50), (603, 62), (601, 84), (612, 70), (651, 83), (650, 102), (664, 90), (699, 102), (697, 133), (688, 172), (676, 176), (758, 566), (0, 566)])), "tower")
R = 460; y, x = np.mgrid[-R:R, -R:R].astype(float); d = np.hypot(x, y); n = rng.random((2 * R, 2 * R)); c = CREAM * (1 - .05 * n)[..., None] * (1 - .12 * smooth(d / R, .7, 1))[..., None]; save(np.dstack([c, np.clip(R - 1 - d, 0, 1) * 255]), "moon", 70)
# 4 On the Rocks
p = P[4]; g = p.max(-1, keepdims=True) / 255 * CREAM; k = smooth(isred(p), 60, 110)[..., None]; q = p; p = p * (1 - k) + g * k; d = np.hypot(xx - 507, yy - 300); n = rng.random((H, W)); hole = np.clip((262 - d) / 14, 0, 1)[..., None]; c = p * (1 - hole) + hole * (INK + 26 * (smooth(d, 120, 262) * (n > .45))[..., None]); save(up(c, np.clip(361 - d, 0, 1)), "glass")
R = 720; y, x = np.mgrid[-R:R, -R:R].astype(float); d = np.hypot(x, y); t = np.arctan2(y, x) / (2 * np.pi) * 14 % 1; n = rng.random((2 * R, 2 * R)); r0, r1, r2 = 545, 632, 712; tooth = (t < .56); lip = np.minimum(t, .56 - t) * d * .4488
v = np.where(d < r1, .62 + .12 * np.cos(np.arctan2(y, x) - 4), np.where(lip < 10, 1.2, .9 + .12 * np.sin(np.arctan2(y, x) * 3))); v = np.where((d > r1 - 9) & (d < r1) & ~tooth, 1.25, v); v = np.where((d > r2 - 9), 1.2, v) * (1 - .17 * n); al = np.clip(d - r0, 0, 1) * np.where(tooth, np.clip(r2 - d, 0, 1), np.clip(r1 - d, 0, 1))
back = (~tooth) & (d >= r1) & (d < r2 - 16); v = np.where(back, .26 * (1 - .6 * n), v); al = np.maximum(al, back * 1.); c = np.where(v[..., None] > 1, RED + (np.array([255, 176, 130]) - RED) * np.minimum(1, (v[..., None] - 1) * 3), RED * v[..., None]); both(np.dstack([c, al * 255]), "rim")
p = q; box = poly([(462, 112), (480, 108), (728, 194), (741, 212), (738, 238), (628, 508), (612, 524), (588, 524), (328, 412), (314, 396), (314, 366), (446, 126)]); man = N.binary_dilation(poly([(428, 285), (470, 235), (510, 205), (522, 162), (560, 190), (612, 235), (628, 300), (618, 462), (590, 458), (435, 402), (470, 345), (440, 315)]) > .5, iterations=4)
g = N.gaussian_filter((~man).astype(float), 22); fill = np.dstack([N.gaussian_filter(p[..., k] * ~man, 22) / np.maximum(g, 1e-3) for k in range(3)]); fill = fill * (.62 + .3 * rng.random((H, W)))[..., None]; soft = N.gaussian_filter(man.astype(float), 3)[..., None]; c = p * (1 - soft) + fill * soft; lum = c.max(-1) / 255
save(up(c, box * (1 - .93 * soft[..., 0]) * np.clip(.07 + 1.05 * smooth(lum, .36, .92), 0, 1), (300, 96, 754, 536)), "cube")
# 5 Kicked to the Moon
p = P[5]; edge = np.interp(xx, [440, 462, 500, 560, 650], [462, 478, 517, 547, 566]); ok = ~((xx > 446) & (yy < edge) & (yy > 300)) & (xx < 660) & ~((xx > 545) & (yy < 440)); c, al = lift(p); solid = poly([(440, 12), (395, 22), (290, 70), (190, 150), (120, 260), (100, 360), (118, 480), (150, 566), (640, 566), (560, 545), (490, 500), (440, 440), (380, 330), (345, 220), (335, 130), (440, 215), (442, 262), (462, 268), (505, 245), (521, 205), (450, 95), (440, 60)])
al = np.maximum(al, solid * 1.) * ok; c = np.where((solid > .5)[..., None], p, c); both(up(c, al, (0, 0, 660, 566)), "horse")
n = rng.random((900, 900)); y, x = np.mgrid[0:900, 0:900].astype(float); do = np.hypot(x - 450, y - 450); di = np.hypot(x - 245, y - 378); inside = np.clip(di - 402, 0, 1) * (do < 446); v = np.clip((446 - do) / 150, 0, 1); al = inside * np.clip(v * 2.1 - n * .85 + .12, 0, 1); save(np.dstack([np.ones((900, 900, 3)) * CREAM * (1 - .07 * n)[..., None], al * 255]), "crescent", 74)
# 6 Painted Out: the stroke, and the head that pulls it
p = P[6]; m = np.clip((isred(p) - 30) / 60, 0, 1) * (p[..., 0] - p[..., 1] > 45); head = poly([(690, 40), (892, 78), (905, 160), (985, 225), (1012, 312), (995, 350), (945, 356), (870, 300), (850, 330), (690, 430)]); face = poly([(890, 84), (860, 112), (838, 200), (832, 300), (868, 290), (946, 342), (950, 353), (990, 348), (1010, 314), (962, 215), (905, 150)]); m = np.maximum(m, face); k = np.maximum(m, .3)[..., None]; c = np.where(face[..., None] > .5, p, np.minimum(255, p / k * np.array([1, .8, .8])) * .5 + p * .5)
both(up(c, m * (xx < 700), (0, 0, 700, 566)), "stroke"); both(up(c, m * (xx >= 700), (700, 0, 1014, 566)), "nose")
# 7 The Candle
fl = poly([(230, 215), (208, 190), (206, 150), (222, 90), (262, 40), (312, 0), (302, 60), (312, 130), (304, 185), (285, 215)]); fl = smooth(N.gaussian_filter(fl, 6), .42, .52); n = rng.random((H, W)); c = CREAM * 1.03 * (1 - .05 * n)[..., None]; c = c + (np.array([255, 120, 60]) - c) * (N.gaussian_filter(1 - fl, 9) * .8)[..., None]; save(up(c, fl, (196, 0, 322, 220)), "flame", 86)
w, h = 900, 150; y, x = np.mgrid[0:h, 0:w].astype(float); f = lambda s: np.max([1 - np.hypot((x - a) / (rx * s), (y - b) / (ry * s)) for a, b, rx, ry in ((450, 70, 330, 44), (240, 84, 210, 24), (690, 88, 190, 26), (480, 104, 260, 30))], 0); a0 = f(1.); n = rng.random((h, w)); al = np.clip(a0 * 60, 0, 1); v = np.where((a0 < .05) & (y < 84), 1.4, .55 + .5 * smooth(x, 700, 150)) * (1 - .15 * n); c = TEAL * v[..., None]; c = np.where(v[..., None] > 1.15, np.array([160, 214, 200]), c)
save(np.dstack([c, al * 255]), "pool-b"); v2 = np.where(v > 1.15, 1.2, v); c = np.where(v2[..., None] > 1.05, np.array([255, 160, 120]), RED * v2[..., None]); save(np.dstack([c, al * 255]), "pool-w")
# 8 On a Stick
p = P[8]; e = np.clip((1 - np.hypot((xx - 591) / 82, (yy - 178) / 85)) * 80, 0, 1); save(up(p, e, (505, 90, 677, 268)), "olive", 88)
y, x = np.mgrid[0:900, 0:1600].astype(float); n = rng.random((900, 1600)); al = np.zeros((900, 1600))
for sgn in (1, -1): X = x if sgn > 0 else 1600 - x; d = ((X - 30) * 657 - (y - 235) * 655) / 928; al = np.maximum(al, (d > 0) * np.clip(np.exp(-d / 62) * 1.7 - n * .8, 0, 1) * smooth(y, 200, 520) * (X < 800))
foot = (y > 868) * (np.abs(x - 800) < 130 - (y - 868) * .5); save(np.dstack([np.ones((900, 1600, 3)) * CREAM, np.maximum(al, foot) * 255]), "vee", 70)
# 9 Perfume
p = P[9]; m = np.maximum(poly([(0, 118), (20, 114), (128, 82), (166, 82), (253, 124), (214, 236), (236, 266), (206, 294), (268, 496), (307, 508), (307, 566), (0, 566), (0, 490), (62, 294), (32, 266), (62, 238)]), np.clip(45 - np.hypot(xx - 146, yy - 42), 0, 1)); both(up(p, m, (0, 0, 312, 566)), "queen")
y, x = np.mgrid[0:900, 0:1600].astype(float); n = rng.random((900, 1600)); X = np.maximum(x - 390, 1); top = 199 - X * .092; q = (y - top) / (X * .62); al = (x > 390) * np.clip((y - top) * 1.2, 0, 1) * np.clip(np.clip(1 - q, 0, 1) ** 1.6 * 1.35 - n * .8, 0, 1) * (q < 1) * (1 - .45 * smooth(X, 400, 1210)); save(np.dstack([np.ones((900, 1600, 3)) * CREAM, al * 255]), "mist", 66)
# 10 Spun Off
S = 1500; y, x = (np.mgrid[:S, :S] - S / 2) / (S / 2); r = np.hypot(x, y); th = np.arctan2(y, x); v = np.zeros((S, S)); n = rng.random((S, S))
for r0, r1, g, ph in ((.33, .50, 1., .3), (.52, .62, .45, 2.2), (.64, .79, .95, 3.6), (.81, .985, .8, 5.2)): u = (r - r0) / (r1 - r0); band = np.where((u > 0) & (u < 1), np.clip(1 - u, 0, 1) ** 1.2, 0); v = np.maximum(v, band * g * (.3 + .7 * np.clip(np.cos(th - ph), 0, 1) ** 1.6))
v += .05 * (np.sin(r * 620) > .55) * (r > .33) * (r < .985); v = np.where(np.abs(r - .51) < .0016, .75, v); v = np.where(np.abs(r - .80) < .0016, .6, v); v = np.where(v > .93, v, np.clip((v - n * .75) * 2.4 + v * .35, 0, 1) * np.clip(v * 1.6 + .1, 0, 1)); c = INK + (CREAM - INK) * v[..., None]
seg = ((th + np.pi) / (2 * np.pi) * 10).astype(int); lab = np.array([.8, 1, .62, .92, .7, 1.02, .6, .9, .74, .98])[seg % 10] * (1 - .3 * (n < .35) * (r / .26))
for s, col in (("w", RED), ("b", TEAL)): q = np.where((r < .265)[..., None], col * lab[..., None], c); q = np.where((np.abs(r - .268) < .004)[..., None], CREAM, q); save(np.dstack([q, np.clip((1 - r) * S / 2, 0, 1) * 255]), f"record-{s}", 74)
# 11 Bottoms Up: a rim, seen through the glass
R = 500; y, x = np.mgrid[-R:R, -R:R].astype(float); d = np.hypot(x, y); n = rng.random((2 * R, 2 * R)); a = np.arctan2(y, x); u = (R - 4 - d) / 190; v = np.clip(np.exp(-np.maximum(u, 0) * 1.9) * 1.35 - n * .72, 0, 1); v = np.where((u >= 0) & (u < .05), 1, v) * (.55 + .45 * np.cos(a * 2 + .6) ** 2 + (u < .05) * .3); al = np.clip(v, 0, 1) * np.clip(R - 4 - d, 0, 1)
for s, col in (("c", CREAM), ("w", RED * 1.08), ("b", TEAL * 1.15)): save(np.dstack([np.ones((2 * R, 2 * R, 3)) * col, al * 255]), f"hoop-{s}", 74)
# 12 Final Curtain
p = P[12]; red = (isred(p) > 26) & (yy < 415); low = np.array([max(np.nonzero(red[:, i])[0], default=0) for i in range(W)]).astype(float); low = N.median_filter(low, 9); low[385:466] = np.minimum(low[385:466], 334); low[555:640] = np.minimum(low[555:640], 334); low = np.where(low > 250, low, 395)
for s, x0, x1, e in (("l", 0, 466, xx < 463 - np.clip(yy - 120, 0, 999) * .105), ("r", 555, 1014, xx > 559 + np.clip(yy - 60, 0, 999) * .085)): both(up(p, N.gaussian_filter(((yy <= low[None]) & e).astype(float), .8), (x0, 0, x1, 420)), f"drape{s}")
print(sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out)) // 1024, "KB")
