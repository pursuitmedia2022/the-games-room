# The moving parts of the sky over Olympus (Kevin 2026-12-27: "water falling on the waterfalls, clouds slightly moving", "just to make it feel a bit more like a living space"):
# python3 living.py, from the repository's folder. Everything is cut out of site/brand/gods/sky.webp, so it matches the painting. css/sumgods.css moves the pieces.
#   water.webp            falling water, repeats downwards
#   falls-a, falls-b.webp the rocks and mist round the waterfalls, with holes where the water shows through; laid over water.webp
#   bank-1, bank-2.webp   two banks of cloud that repeat sideways; mist.webp the spray at the foot of the falls; wisps.webp thin high cloud
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = "site/brand/gods/"; sky = np.asarray(Image.open(D + "sky.webp").convert("RGB")).astype(np.float32); rng = np.random.default_rng(7)
def tile(h, w, sy, sx, power=1.0): # noise that repeats both ways; sy, sx = how big its lumps are
    f = np.fft.rfft2(rng.standard_normal((h, w))); y = np.fft.fftfreq(h)[:, None] * sy; x = np.fft.rfftfreq(w)[None] * sx
    a = np.fft.irfft2(f * np.exp(-(x * x + y * y) * 9 * power), s=(h, w)); return ((a - a.mean()) / a.std()).astype(np.float32)
def save(name, rgb, a=None, q=82):
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    if a is not None: im.putalpha(Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)))
    im.save(f"{D}{name}.webp", quality=q, method=6); print(name, im.size)
smooth = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))

# water: long soft threads, blue in the shade and nearly white in the light
t = tile(256, 420, 46, 3.2) * .62 + tile(256, 420, 90, 9) * .5 + tile(256, 420, 16, 2) * .28; t = smooth(t, -1.3, 1.9)[..., None]
save("water", np.array([126, 156, 200]) * (1 - t) + np.array([246, 250, 255]) * t)

# the falls, traced on the painting: [points], in pixels of sky.webp
A = [[(1447, 252), (1485, 252), (1488, 310), (1489, 362), (1478, 396), (1451, 392), (1445, 310)], [(1525, 254), (1548, 252), (1548, 290), (1552, 366), (1527, 366), (1522, 300)], [(1562, 258), (1576, 256), (1580, 366), (1561, 366)],
     [(1616, 252), (1652, 252), (1655, 310), (1653, 392), (1618, 388), (1611, 330)], [(1444, 474), (1499, 467), (1499, 496), (1476, 512), (1446, 508)], [(1601, 467), (1658, 472), (1658, 508), (1630, 508), (1604, 490)]]
B = [[(148, 379), (192, 378), (198, 408), (172, 404)], [(198, 380), (218, 377), (222, 420), (203, 420)], [(394, 380), (424, 374), (415, 408), (382, 408)], [(476, 372), (496, 370), (492, 410), (470, 408)]]
def cover(name, polys, box, strong):
    x0, y0, x1, y1 = box; m = np.zeros(sky.shape[:2], np.float32)
    for p in polys:
        i = Image.new("L", (sky.shape[1], sky.shape[0])); ImageDraw.Draw(i).polygon(p, fill=255); a = nd.gaussian_filter(np.asarray(i) / 255., 1.5)
        top, foot = min(y for _, y in p), max(y for _, y in p); y = np.arange(sky.shape[0])[:, None]; a = a * smooth(y, top - 1, top + 3) * (1 - smooth(y, foot - (foot - top) * .4, foot)); m = np.maximum(m, a) # it goes into the mist at the bottom
    lum = sky.mean(2); wet = smooth(lum, 92, 150) # dark rock and bushes stay in front
    Y, X = np.mgrid[0:y1 - y0, 0:x1 - x0]; rim = np.clip(np.minimum(np.minimum(X, x1 - x0 - 1 - X), np.minimum(Y, y1 - y0 - 1 - Y)) / 5, 0, 1) # so that the edge of the patch can't be seen
    save(name, sky[y0:y1, x0:x1], (1 - (m * wet * strong)[y0:y1, x0:x1]) * rim, 90)
cover("falls-a", A, (1236, 240, 1666, 522), .82); cover("falls-b", B, (138, 360, 506, 432), .75)

# cloud banks: a strip of the painted clouds whose ends meet, cut along the painting's own cloud tops: the path from left to right that has the most dark sky just above it and bright cloud just below
def bank(name, y0, y1, low, flip, start):
    w, over, h = 1760, 240, y1 - y0; s = sky[y0:y1, start:start + w + over]; s = s[:, ::-1] if flip else s
    k = smooth(np.arange(over), 0, over)[None, :, None]; s = np.concatenate([s[:, :over] * k + s[:, w:w + over] * (1 - k), s[:, over:w]], 1)
    lum = nd.gaussian_filter(s @ np.array([.5, .35, .15], np.float32), (1.5, 1.5), mode=("nearest", "wrap")); n = 7
    gain = np.zeros((h, w), np.float32); gain[n:-n] = nd.uniform_filter1d(lum, n, axis=0)[2 * n:] - nd.uniform_filter1d(lum, n, axis=0)[:-2 * n]; gain = np.clip(gain, -20, 45); gain[:8] = gain[low:] = -1e4
    g = np.concatenate([gain] * 3, 1); best = g[:, 0].copy(); back = np.zeros(g.shape, np.int8); steep = 5 # three turns, and the middle one is kept, so that the ends meet
    for x in range(1, g.shape[1]):
        c = np.stack([np.roll(best, d) - (abs(d) * 2 + d * d * 1.1) for d in range(-steep, steep + 1)]); i = c.argmax(0); back[:, x] = i - steep; best = c.max(0) + g[:, x]
    y = int(best.argmax()); path = np.zeros(g.shape[1])
    for x in range(g.shape[1] - 1, -1, -1): path[x] = y; y = (y - int(back[y, x])) % h
    path = nd.gaussian_filter1d(path, 1)[w:2 * w]; print(name, "tops", path.min(), path.max(), "ends", path[0], path[-1])
    hard = gain[path.round().astype(int), np.arange(w)]; soft = 4 + 46 * (1 - smooth(nd.gaussian_filter1d(hard, 5, mode="wrap"), 6, 22)); soft = nd.gaussian_filter1d(soft, 9, mode="wrap") # where there is no clear top the edge melts away
    a = smooth(np.arange(h)[:, None] - path[None], -1, soft[None]); steep = smooth(nd.gaussian_filter1d(np.abs(np.gradient(path)), 6, mode="wrap"), 1.6, 3); steep = np.clip(nd.gaussian_filter1d(nd.maximum_filter1d(steep, 41, mode="wrap"), 14, mode="wrap"), 0, 1)
    save(name, s, a * (1 - steep) + nd.gaussian_filter(a, (16, 22), mode=("nearest", "wrap")) * steep, 80) # and a steep side is only mist
bank("bank-1", 520, 779, 84, True, 20); bank("bank-2", 600, 779, 90, False, 30)

# spray, and thin high cloud
Y, X = np.mgrid[0:120, 0:240]; r = np.hypot((X - 120) / 118, (Y - 60) / 58); a = (1 - smooth(r, .15, 1)) * np.clip(.62 + tile(120, 240, 26, 34) * .2, 0, 1); save("mist", np.full((120, 240, 3), (236, 238, 250)), a, 70)
h, w = 150, 1200; v = tile(h, w, 26, 130) * .7 + tile(h, w, 10, 46) * .45 + tile(h, w, 60, 260) * .6; a = smooth(v, .5, 2.6) * .62 * (np.sin(np.arange(h) / h * np.pi) ** .8)[:, None]; save("wisps", np.full((h, w, 3), (255, 240, 228)), a, 70)
