"""Dinner with the Enemy's logo, the wartime poster (Kevin's picks 2026-12-28: the poster, "just a bit more dynamic but not much", then the tilted one).
Cuts the painted poster (src/poster.webp) into the words, the fork and ENEMY, tilts them and gives them a solid printed shadow. Writes the still logo
(brand/games/fake-moustache.webp) and the three pieces of the moving one (brand/fake-moustache/logo/), and prints their places for POSTER_AT in lib/logofx.js.
python3 tools/fake-moustache/logo.py   (needs opencv and scipy; afterwards run tools/tv/cards.py)"""
import os, cv2, numpy as np
from scipy import ndimage as nd
from PIL import Image
CREAM, RED, SIDE_C, SIDE_R, INK = (253, 236, 187), (232, 24, 12), (122, 20, 12), (104, 8, 6), (18, 8, 6)
def pieces(path):
    im = np.array(Image.open(path).convert("RGBA")).astype(np.float32); r, g, a = im[..., 0], im[..., 1], im[..., 3] / 255
    out = {}
    for n, seed, cov in (("c", (a > .5) & (g > 150), np.clip((g - 28) / 190, 0, 1) * a), ("r", (a > .5) & (r > 140) & (g < 110), np.clip((r - 24) / 200, 0, 1) * a)):
        l, k = nd.label(seed); big = nd.sum(seed, l, range(1, k + 1)) > 300; l = np.where(np.isin(l, np.flatnonzero(big) + 1), l, 0)
        near = nd.distance_transform_edt(l == 0, return_indices=True); own = l[tuple(near[1])] * (near[0] < 4)
        for i in np.unique(l)[1:]: s = np.where(l == i); out[n, s[1].min() // 10, s[0].min() // 10] = np.where(own == i, cov, 0).astype(np.float32)
    fork = next(v for (n, x, y), v in out.items() if n == "c" and y < 20); solid = lambda f: np.max([v for k, v in out.items() if f(k) and v is not fork], axis=0)
    return {"dinner": solid(lambda k: k[0] == "c" and k[2] < 60), "with": solid(lambda k: k[0] == "c" and k[2] > 60), "bars": solid(lambda k: k[0] == "r" and k[2] < 80), "enemy": solid(lambda k: k[0] == "r" and k[2] > 80), "fork": fork}
def turn(deg, skew=0, s=1, at=(1024, 680), move=(0, 0)):
    c, n = np.cos(np.radians(deg)), np.sin(np.radians(deg)); A = np.array([[c, n], [-n, c]]) @ np.array([[1, -np.tan(np.radians(skew))], [0, 1]]) * s; at = np.array(at)
    return np.vstack([np.column_stack([A, at - A @ at + move]), [0, 0, 1]])
FORK = turn(-3, 0, 1.13, (590, 637))
TILT = turn(5, 7, .94)
def layer(parts, M, deep=(20, 24)):
    H, W = 1360, 2048; out = np.zeros((H, W, 4), np.float32)
    def put(mask, col): 
        m = mask[..., None]; a = out[..., 3:]; na = m + a * (1 - m); out[..., :3] = np.where(na > 0, (np.array(col) * m + out[..., :3] * a * (1 - m)) / np.maximum(na, 1e-6), 0); out[..., 3:] = na
    faces = [(cv2.warpPerspective(m, M, (W, H), flags=cv2.INTER_AREA), col, side) for m, col, side in parts]; sides = []
    for f, col, side in faces:
        s = f.copy()
        for i in range(1, max(deep) + 1): s = np.maximum(s, cv2.warpAffine(f, np.float32([[1, 0, deep[0] * i / max(deep)], [0, 1, deep[1] * i / max(deep)]]), (W, H)))
        sides.append(s)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)); put(cv2.GaussianBlur(cv2.dilate(np.max(sides, axis=0), k), (3, 3), 0), INK)
    for (f, col, side), s in zip(faces, sides): put(s, side)
    for f, col, side in faces: put(f, col)
    out[..., 3] *= 255; return Image.fromarray(out.round().clip(0, 255).astype(np.uint8), "RGBA")
HERE = os.path.dirname(os.path.abspath(__file__)); BRAND = os.path.join(HERE, "..", "..", "site", "brand"); WIDE = 1100
p = pieces(os.path.join(HERE, "src", "poster.webp"))
layers = {"words": layer([(p["dinner"], CREAM, SIDE_C), (p["with"], CREAM, SIDE_C), (p["bars"], RED, SIDE_R)], TILT), "enemy": layer([(p["enemy"], RED, SIDE_R)], TILT), "fork": layer([(p["fork"], CREAM, SIDE_C)], TILT @ FORK)}
flat = Image.new("RGBA", (2048, 1360))
for im in layers.values(): flat.alpha_composite(im)
seen = lambda im: im.getchannel("A").point(lambda a: 255 * (a > 8)).getbbox()
frame = seen(flat); k = WIDE / (frame[2] - frame[0]); small = lambda im: im.crop(frame).resize((WIDE, round((frame[3] - frame[1]) * k)), Image.LANCZOS)
still = small(flat); still.save(f"{BRAND}/games/fake-moustache.webp", quality=92, method=6); print(still.size)
os.makedirs(f"{BRAND}/fake-moustache/logo", exist_ok=True)
for n, im in layers.items():
    im = small(im); x0, y0, x1, y1 = seen(im); im.crop((x0, y0, x1, y1)).save(f"{BRAND}/fake-moustache/logo/{n}.webp", quality=92, method=6)
    print(n, [round(v, 3) for v in (x0 / im.width * 100, y0 / im.height * 100, (x1 - x0) / im.width * 100, (y1 - y0) / im.height * 100)])
