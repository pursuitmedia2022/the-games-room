import numpy as np, sys
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates
land, far, out = sys.argv[1:4]; L = Image.open(land).convert("RGBA"); w, h = L.size
y, x = np.mgrid[0:h, 0:w].astype("f"); u, v = x / w * 1600, y / h * 900
def lat(s): return np.random.default_rng(s).random((64, 64))
def nz(a, b, s): return map_coordinates(lat(s), [np.mod(b, 64), np.mod(a, 64)], order=3, mode="grid-wrap") * 2 - 1
def fbm(a, b, s, o=6): return sum(.55 ** i * nz(a * 2 ** i + i * 7, b * 2 ** i + i * 3, s + i) for i in range(o)) / 2
def lerp(a, b, t): return a + (b - a) * t[..., None]
t = np.clip(v / 640, 0, 1); stops = [(0, (44, 104, 190)), (.35, (98, 160, 226)), (.65, (186, 208, 230)), (.85, (252, 214, 170)), (1, (255, 200, 150))]
sky = np.stack([np.interp(t, [s[0] for s in stops], [s[1][i] for s in stops]) for i in range(3)], -1).astype("f")
g = np.exp(-(((u + 60) / 760) ** 2 + ((v - 420) / 420) ** 2)); sky = lerp(sky, np.array([255, 214, 150.]), g * .75)
wx = u * .0035 + .5 * fbm(u * .004, v * .008, 40, 4); c = fbm(wx, v * .011 + .3 * fbm(u * .005, v * .01, 50, 3), 60, 7); wisps = np.clip((c - .05) * 2.6, 0, 1) * np.clip(1 - abs(v - 200) / 260, 0, 1)
shade = np.clip(.5 + 3 * (c - np.roll(c, int(h * .02), 0)), 0, 1); col = lerp(np.full(sky.shape, 1.) * np.array([214, 190, 206.]), np.array([255, 246, 232.]), shade); sky = lerp(sky, col, wisps * .85)
F = np.asarray(Image.open(far).convert("RGBA").resize((w, h), Image.LANCZOS)).astype("f"); fa = F[..., 3] / 255; haze = np.clip(.42 + (v - 330) / 420, .36, .95); fc = lerp(F[..., :3], np.array([214, 208, 224.]), haze); img = lerp(sky, fc, fa)
m = fbm(u * .004 + 3, v * .012, 80, 6); mist = np.clip((v - 470) / 170 + m * 1.3, 0, 1) * .92; img = lerp(img, lerp(np.full(sky.shape, 1.) * np.array([232, 214, 222.]), np.array([255, 240, 226.]), np.clip(.5 + m * 2, 0, 1)), mist)
A = np.asarray(L).astype("f"); la = A[..., 3] / 255; lc = A[..., :3]
lc = lerp(lc, np.array([255, 214, 170.]), np.clip(.13 - u / 9000, 0, 1)); img = lerp(img, lc, la)
glow = gaussian_filter(np.clip(img - 232, 0, None), (14, 14, 0)); img = np.clip(img + glow * 1.2, 0, 255); Image.fromarray(img.astype("u1")).save(out)
