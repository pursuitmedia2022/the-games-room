# The logo of Snakes Alive! (Double Bill until 2026-12-27) with rustling leaves (Kevin 2026-12-26: "Maybe just make the leaves rustle behind the writing"), shown by lib/logofx.js.
# python logopack.py <folder with words.png and bush.png>: project files, concepts/double-bill/snakes-alive/src/
# -> site/brand/double-bill/logo/ (the writing and coins, the middle of the bush, ten slices of leaves) and the still logo brand/games/double-bill.webp
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
D = sys.argv[1] + "/"; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/"); OUT = R + "double-bill/logo/"; os.makedirs(OUT, exist_ok=True)
def save(i, n, p=OUT): i.save(p + n + ".webp", quality=86, method=6); print(n, i.size, os.path.getsize(p + n + ".webp") // 1024, "KB")
S = (1024, 576); full = (2048, 1152)
# the writing and its gold coins, painted in one go (Kevin 2026-12-27: "Snakes Alive!", "lets keep logo the same design")
o = Image.open(D + "words.png").convert("RGBA"); o.putalpha(o.getchannel("A").point(lambda v: 0 if v < 10 else v)); q = .965; words = Image.new("RGBA", full); words.alpha_composite(o.resize((round(2048 * q), round(1152 * q)), Image.LANCZOS), (40, 14))
g = np.asarray(Image.open(D + "bush.png").convert("RGBA")).copy(); fleck = N.binary_dilation(g[..., :3].min(-1) > 150, iterations=4); i = N.distance_transform_edt(fleck, return_distances=False, return_indices=True); g[fleck] = g[i[0], i[1]][fleck]; bush = Image.fromarray(g) # without a stray white fleck
w = Image.new("RGBA", full); w.alpha_composite(bush.resize((1986, 1117), Image.LANCZOS), (31, 17)); bush = w # a little room for the leaves to move in
dark = words.getchannel("A").filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .55)); shade = Image.new("RGBA", full, (3, 20, 10, 0)); shade.putalpha(Image.fromarray(np.minimum(np.asarray(dark), np.asarray(bush.getchannel("A").filter(ImageFilter.GaussianBlur(3))))))
top = shade.copy(); top.alpha_composite(words); save(top.resize(S, Image.LANCZOS), "words")
still = bush.copy(); still.alpha_composite(top); save(still.resize((1280, 720), Image.LANCZOS), "double-bill", R + "games/")
# the leaves: a still middle, and ten slices, each a bit wider than its share and soft along the cuts, that sway on their own
b = np.asarray(bush.resize(S, Image.LANCZOS)).astype(float); h, w = b.shape[:2]; y, x = np.mgrid[0:h, 0:w]; dx, dy = (x - w / 2) / w * h, y - h / 2; ang = np.degrees(np.arctan2(dy, dx)) % 360; r = np.hypot(dx, dy) / (h / 2)
mid = b.copy(); mid[..., 3] *= np.clip((.8 - r) / .12, 0, 1); save(Image.fromarray(mid.astype("u1")), "bush")
for k in range(10):
    d = np.abs((ang - k * 36 + 180) % 360 - 180); q = b.copy(); q[..., 3] *= np.clip((21.5 - d) / 3, 0, 1) * np.clip((r - .34) / .12, 0, 1); save(Image.fromarray(q.astype("u1")), f"leaf{k}")
