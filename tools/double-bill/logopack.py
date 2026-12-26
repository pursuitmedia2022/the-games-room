# Double Bill's logo with rustling leaves (Kevin 2026-12-26: "Maybe just make the leaves rustle behind the writing"), shown by lib/logofx.js.
# python logopack.py <folder with L_*.png + letters.json (logoletters.py), bush.png and logo4.png>, all in the project files, concepts/double-bill/logo/
# -> site/brand/double-bill/logo/ (the writing and popcorn, the middle of the bush, ten slices of leaves) and the still logo brand/games/double-bill.webp
import sys, os, json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
D = sys.argv[1] + "/"; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/"); OUT = R + "double-bill/logo/"; os.makedirs(OUT, exist_ok=True)
def save(i, n, p=OUT): i.save(p + n + ".webp", quality=86, method=6); print(n, i.size, os.path.getsize(p + n + ".webp") // 1024, "KB")
S = (1024, 576); full = (2048, 1152)
# the writing, with the popcorn of the first logo round it
J = json.load(open(D + "letters.json")); words = Image.new("RGBA", full)
for c in "DOUBLEbilm": words.alpha_composite(Image.open(f"{D}L_{c}.png"), tuple(J[c][:2]))
o = np.asarray(Image.open(D + "logo4.png").convert("RGBA")); a = o.astype(int); corn = Image.new("RGBA", full)
for x0, y0, x1, y1 in ((920, 90, 1080, 250), (840, 200, 925, 285), (1735, 210, 1920, 400), (220, 450, 305, 540), (180, 590, 295, 705), (540, 705, 650, 810), (1630, 580, 1840, 780), (1545, 550, 1620, 625)):
    b = a[y0:y1, x0:x1]; m = (b[..., 3] > 90) & (b[..., 0] > b[..., 1] + 14) & (b[..., 0] > 95); m = N.binary_fill_holes(N.binary_closing(m, iterations=2)); m = N.binary_opening(m, iterations=2); l, n = N.label(m)
    if not n: continue
    m = l == 1 + int(np.argmax(N.sum(m, l, range(1, n + 1)))); k = b.copy(); k[..., 3] = np.clip(N.gaussian_filter(m.astype(float), .9) * 255, 0, 255); corn.alpha_composite(Image.fromarray(k.astype("u1")), (x0, y0))
g = np.asarray(Image.open(D + "bush.png").convert("RGBA")).copy(); fleck = N.binary_dilation(g[..., :3].min(-1) > 150, iterations=4); i = N.distance_transform_edt(fleck, return_distances=False, return_indices=True); g[fleck] = g[i[0], i[1]][fleck]; bush = Image.fromarray(g) # without a stray white fleck
w = Image.new("RGBA", full); w.alpha_composite(bush.resize((1986, 1117), Image.LANCZOS), (31, 17)); bush = w # a little room for the leaves to move in
dark = words.getchannel("A").filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .55)); shade = Image.new("RGBA", full, (3, 20, 10, 0)); shade.putalpha(Image.fromarray(np.minimum(np.asarray(dark), np.asarray(bush.getchannel("A").filter(ImageFilter.GaussianBlur(3))))))
top = shade.copy(); top.alpha_composite(corn); top.alpha_composite(words); save(top.resize(S, Image.LANCZOS), "words")
still = bush.copy(); still.alpha_composite(top); save(still.resize((1280, 720), Image.LANCZOS), "double-bill", R + "games/")
# the leaves: a still middle, and ten slices, each a bit wider than its share and soft along the cuts, that sway on their own
b = np.asarray(bush.resize(S, Image.LANCZOS)).astype(float); h, w = b.shape[:2]; y, x = np.mgrid[0:h, 0:w]; dx, dy = (x - w / 2) / w * h, y - h / 2; ang = np.degrees(np.arctan2(dy, dx)) % 360; r = np.hypot(dx, dy) / (h / 2)
mid = b.copy(); mid[..., 3] *= np.clip((.8 - r) / .12, 0, 1); save(Image.fromarray(mid.astype("u1")), "bush")
for k in range(10):
    d = np.abs((ang - k * 36 + 180) % 360 - 180); q = b.copy(); q[..., 3] *= np.clip((21.5 - d) / 3, 0, 1) * np.clip((r - .34) / .12, 0, 1); save(Image.fromarray(q.astype("u1")), f"leaf{k}")
