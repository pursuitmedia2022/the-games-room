# Mine's Bigger's logo, the Sphinx (Kevin's pick 2026-12-26, then "could be a bit more dynamic").
#   python3 tools/pyramid/logo.py /mnt/project-files/concepts/pyramid/logo/src/sheet2.png
# Cuts the bottom left logo out of the painted sheet and takes it apart for sphinxLogo in js/lib/logofx.js (which holds the places: % of the logo).
#   -> site/brand/hubs/games/mines-bigger.webp (all of it) and site/brand/pyramid/logo/{stone,palm0..3,rays,glyphs,sand}.webp
# Needs opencv-python-headless, pillow, numpy and scipy.
import os, sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/"); OUT = SITE + "pyramid/logo/"; os.makedirs(OUT, exist_ok=True)

im = Image.open(sys.argv[1]).convert("RGBA"); a = np.asarray(im.getchannel("A"))
lab, n = nd.label(a > 30); own = np.full(lab.shape, -1)
for i, box in enumerate(nd.find_objects(lab), 1):
    if (lab[box] == i).sum() > 150: own[box][lab[box] == i] = ((box[1].start + box[1].stop) / 2 > im.width / 2) + 2 * ((box[0].start + box[0].stop) / 2 > 650)
own = own[tuple(nd.distance_transform_edt(own < 0, return_distances=False, return_indices=True))] # the soft edges go with their logo
im.putalpha(Image.fromarray(np.where(own == 2, a, 0).astype(np.uint8)))
im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
im.save(SITE + "hubs/games/mines-bigger.webp", quality=90, method=6)
A = np.asarray(im).copy(); H, W = A.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; print("logo", W, H)

# The four palms, each on its own so that it can sway on its foot
inside = lambda x0, y0, x1, y1: (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
PALMS = [inside(76, 200, 190, 264) | inside(76, 264, 116, 291) | inside(116, 264, 152, 327) | (inside(152, 264, 186, 292) & (xx + .77 * yy < 384)),
         inside(44, 291, 116, 348), inside(780, 236, 890, 282) | inside(806, 282, 890, 303) | inside(806, 303, 838, 325), inside(838, 303, 894, 349)]
stone = A.copy()
for i, m in enumerate(PALMS):
    p = A.copy(); p[~m] = 0; ys, xs = np.where(m); b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); stone[m] = 0
    Image.fromarray(p).crop(b).save(OUT + f"palm{i}.webp", quality=90, method=6)
    print(f"palm{i}, %:", [round(100 * v, 2) for v in (b[0] / W, b[1] / H, (b[2] - b[0]) / W, (b[3] - b[1]) / H)])
Image.fromarray(stone).save(OUT + "stone.webp", quality=90, method=6)

# The sun's rays, which turn slowly behind it all
R = 360; ry, rx = np.mgrid[-R:R, -R:R]; d = np.hypot(rx, ry) / R; th = np.arctan2(ry, rx)
beams = sum(w * np.clip(np.cos(k * th + p), 0, 1) ** 3 for k, p, w in [(12, 0, .75), (12, 1.9, .4), (7, .8, .35)])
v = (beams * np.clip(1 - d, 0, 1) ** 1.3 + .9 * np.exp(-(d / .2) ** 2)).clip(0, 1)
rays = np.dstack([np.full(d.shape, 255.), 205 + 40 * np.exp(-(d / .22) ** 2), 110 + 110 * np.exp(-(d / .16) ** 2), v * 235]).astype(np.uint8)
Image.fromarray(rays).save(OUT + "rays.webp", quality=80, method=6)

# The hieroglyphs in the letters: whatever is coloured (not sand) inside the words and the winged sun, as light
f = A[..., :3].astype(np.float32); hsv = cv2.cvtColor(A[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32); hue, sat, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
letters = (yy > 326) & ((yy > 416) | ((xx > 168) & (xx < 782))) & (yy < 648) & (A[..., 3] > 200); wings = inside(240, 592, 725, 648) & (np.hypot(xx - 478, yy - 622) > 40)
face = cv2.medianBlur(A[..., :3].max(axis=2), 21) > 138; face = nd.binary_erosion(nd.binary_opening(face, iterations=4), iterations=8) & letters & ~inside(205, 588, 765, 660) # the flat fronts, in from the rims
cut = cv2.morphologyEx(cv2.GaussianBlur(val, (0, 0), 1), cv2.MORPH_BLACKHAT, np.ones((13, 13), np.uint8)) # what is carved into them
g = (cut > 26) & face | ((hue > 19) & (sat > 145) & (val > 95) | (hue < 9) & (sat > 140) & (val > 100)) & face | ((hue > 90) & (hue < 130) & (sat > 90) & (val > 70) | (hue < 9) & (sat > 150) & (val > 100)) & wings
parts, n = nd.label(g); g = np.isin(parts, 1 + np.flatnonzero(nd.sum_labels(g, parts, range(1, n + 1)) > 12)) # specks out
g = cv2.GaussianBlur(g.astype(np.float32), (0, 0), .8)
glow = np.clip(g * .95 + cv2.GaussianBlur(g.astype(np.float32), (0, 0), 5) * 1.1 * (A[..., 3] / 255), 0, 1)
Image.fromarray(np.dstack([np.full((H, W), 255), 226 - 20 * (1 - g), 120 * g + 50, glow * 255]).astype(np.uint8)).save(OUT + "glyphs.webp", quality=84, method=6)

if len(sys.argv) > 2: sys.exit() # anything after the sheet: leave the sand as it is

# Blowing sand, as on Get Off My Mountain! (tools/mountain/logo.py): it lifts off the skyline and the tops of the letters, runs right and thins out. Six seconds that loop.
SAND = (0, -40, 1100, 560); K, FPS, SEC, N = .5, 14, 6., 26000; r = np.random.default_rng(4); solid = stone[..., 3] > 128; src = []
for x in range(150, 800):
    col = np.flatnonzero(solid[:, x])
    if len(col) and col[0] < 330: src.append((x, col[0], 4 if abs(x - 389) < 14 else .5 if x < 480 else .8))
src += [(x, 322, .55) for x in range(180, 780, 2)] + [(x, 417, .9) for x in range(30, 930, 2)]
src = np.array(src, float); pick = src[r.choice(len(src), N, p=src[:, 2] / src[:, 2].sum())]
born, life, big, lift, sp = r.uniform(0, SEC, N), r.gamma(3, .24, N).clip(.25, 1.9), r.random(N), r.normal(0, 1, N), r.uniform(.7, 1.25, N); w = 2 * np.pi / SEC
gust = lambda t, x: .5 + .42 * np.sin(w * t - x / 170) + .2 * np.sin(2 * w * t - x / 110 + 1.3)
alive = r.random(N) < gust(born, pick[:, 0]).clip(.04, 1)
SW, SH = int((SAND[2] - SAND[0]) * K), int((SAND[3] - SAND[1]) * K); STEP = 1 / (FPS * 4); frames = np.zeros((int(FPS * SEC), 2, SH, SW), np.float32); px, py = pick[:, 0] + r.normal(0, 3, N), pick[:, 1] + r.uniform(-1, 5, N)
for k in range(int(1.9 / STEP)):
    age = k * STEP; t = born + age; on = alive & (age < life); q = gust(t, px).clip(.3, 1.2)
    px = px + STEP * sp * (100 + 230 * min(1, age * 4)) * q
    py = py + STEP * (lift * 18 - 30 * np.exp(-age * 3) + 34 * age + 40 * np.sin(px / 34 + w * 2 * t) * min(1, age * 2))
    u = age / life; s = np.minimum(1, u * 9) * (1 - u).clip(0) ** 1.4; X, Y = ((px - SAND[0]) * K).astype(int), ((py - SAND[1]) * K).astype(int); on &= (X >= 0) & (X < SW) & (Y >= 0) & (Y < SH)
    np.add.at(frames, ((np.floor((t[on] % SEC) * FPS).astype(int)) % len(frames), (big[on] >= .1).astype(int), Y[on], X[on]), s[on])
out = []; fade = np.minimum(1, np.arange(SW)[::-1] / 45)[None, :]
for fleck, haze in frames:
    v = cv2.GaussianBlur(fleck, (0, 0), .65) * 1.1 + cv2.GaussianBlur(haze, (0, 0), 1.9, sigmaY=1.3) * .7 + cv2.GaussianBlur(haze, (0, 0), 6, sigmaY=3.4) * .8
    a8 = ((1 - np.exp(-v)) * .8 * fade * 255).astype(np.uint8); a8[a8 < 5] = 0
    out.append(Image.fromarray(np.dstack([np.full((SH, SW, 3), (250, 212, 146), np.uint8), a8])))
out[0].save(OUT + "sand.webp", save_all=True, append_images=out[1:], duration=int(1000 / FPS), loop=0, quality=40, alpha_quality=70, method=4)
print("sand, %:", [round(100 * v, 2) for v in (SAND[0] / W, SAND[1] / H, (SAND[2] - SAND[0]) / W, (SAND[3] - SAND[1]) / H)])
