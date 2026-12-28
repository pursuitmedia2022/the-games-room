# The logo's gold lettering without the jewel, lit up: the sign over the city on the board and on the opening's Greedwich screen (Kevin 2026-12-28: "put some glow on it and remove the jewel behind it for these spots").
# usage: python3 sign.py <logo.png, 2048 x 1360>   -> site/brand/capitalism/island/sign.webp and opening/sign.webp   (the picture: project files concepts/capitalism/logo-greedwich/live/logo.png)
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE + "/../world")
from diamondmove import a, L
core = nd.binary_erosion(L, iterations=2); al = np.clip(nd.gaussian_filter(core.astype("f4"), 1.1), 0, 1)
ys, xs = np.where(core); W, H, wide = 1200, 672, 1050; k = wide / (xs.max() - xs.min()); cx, cy = (xs.max() + xs.min()) / 2, (ys.max() + ys.min()) / 2
# colour spreads out from the letters first, so the edge doesn't pick up the black stone
i = nd.distance_transform_edt(~nd.binary_erosion(core, iterations=1), return_distances=False, return_indices=True); rgb = a[..., :3][i[0], i[1]]
def put(v): return np.asarray(Image.fromarray(np.clip(v, 0, 255).astype("u1")).resize((round(a.shape[1] * k), round(a.shape[0] * k)), Image.LANCZOS).crop((round(cx * k - W / 2), round(cy * k - H / 2 - 12), round(cx * k - W / 2) + W, round(cy * k - H / 2 - 12) + H))).astype("f4")
rgb, al = put(rgb), put(al * 255) / 255; lum = rgb.max(2, keepdims=True) / 255
face = 255 - (255 - np.clip(rgb * 1.16, 0, 255)) * (1 - np.array([.5, .46, .32]) * lum * (1 + .35 * (np.arange(H)[:, None, None] < H * .44)))      # lit from inside, still gold
out = np.zeros((H, W, 4), "f4")
def lay(c, m): m = np.clip(m, 0, 1)[..., None]; A = out[..., 3:] * (1 - m) + m; out[..., :3] = (out[..., :3] * out[..., 3:] * (1 - m) + np.array(c, "f4") * m) / np.maximum(A, 1e-4); out[..., 3:] = A
fat = nd.grey_dilation(al, 5); B = lambda s: nd.gaussian_filter(fat, s)
lay((8, 5, 3), B(30) * 2.1); lay((8, 5, 3), B(9) * 1.1)      # a dark halo, so it reads over the bright city
lay((255, 132, 26), B(18) * 1.05); lay((255, 160, 50), B(7) * .85); lay((255, 205, 110), B(2.4) * .7); lay(face, al)
v = np.minimum(1, np.minimum(np.minimum(np.arange(W), np.arange(W)[::-1])[None] / 40, np.minimum(np.arange(H), np.arange(H)[::-1])[:, None] / 40)); out[..., 3] *= v; out[..., 3] *= 255
im = Image.fromarray(out.clip(0, 255).astype("u1")); to = HERE + "/../../../site/brand/capitalism/"
im.save(to + "island/sign.webp", quality=90, method=6); im.resize((1100, 616), Image.LANCZOS).save(to + "opening/sign.webp", quality=90, method=6)
