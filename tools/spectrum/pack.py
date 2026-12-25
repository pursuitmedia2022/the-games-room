"""Cuts the 3D renders down to the pictures the game uses (site/brand/spectrum).
Renders and their Blender scripts: project files concepts/spectrum-paint/ (src/scenes.py, src/lib.py, intro/parts.py).
Usage: python3 pack.py <renders dir>
  empty.png board.png lids.png start.png phone.png   the bench, the open tins, the same tins with lids on, the start screen, the upright board
  phone-bench.png    the bare bench, upright, for the phone screens
  tin-b, tin-d, tin-s   one big tin for the phone screens: the steel, then the paint in it
  splat<0-3>-<0-5>, crown-<0-5>, drip, curtain, balloon   paint shapes: -d = white matt pass (gets the colour), -s = the shine on it
  logo.png swipe-white.png swipe-ink.png
"""
import os
import sys
import numpy as np
from PIL import Image

src = sys.argv[1]
only = sys.argv[2:]  # names to redo, or nothing for the lot
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/spectrum")
os.makedirs(out + "/film", exist_ok=True)
load = lambda n: Image.open(f"{src}/{n}.png")



def save(im, n, q=82):
    if not only or n in only: im.save(f"{out}/{n}.webp", quality=q, method=5)




def feather(im, n):
    """Fades the edges out, so the board melts into the bench behind it on a screen of any shape."""
    w, h = im.size
    ax, ay = (np.clip(np.minimum(np.arange(m), np.arange(m)[::-1]) / n, 0, 1) for m in (w, h))
    im = im.convert("RGBA"); im.putalpha(Image.fromarray((np.outer(ay, ax) * 255).astype(np.uint8)))
    return im


# The stage is 1600 x 900 units. The board's picture covers 284,174 to 1316,730 of it (css/spectrum.css .sp-tins).
save(load("empty").convert("RGB"), "bench")
save(load("start").convert("RGB"), "start", 86)
im = load("phone-bench").convert("RGB"); im.thumbnail((860, 1862)); save(im, "bench-phone")
for name, to in (("board", "tins"), ("lids", "lids")):
    im = load(name).convert("RGB")
    k = im.width / 1600
    save(feather(im.crop([round(v * k) for v in (284, 174, 1316, 730)]), round(26 * k)), to, 84)
im = load("phone").convert("RGB")  # 390 x 844 units, squares 21 units, board centred on 195,432
k = im.width / 390
save(feather(im.crop([round(v * k) for v in (37.5, 127.5, 352.5, 736.5)]), round(9 * k)), "tall", 84)
for n in ("swipe-white", "swipe-ink"):
    im = load(n).convert("RGBA"); im.thumbnail((1000, 1000)); save(im, n, 80)
im = load("logo").convert("RGBA"); im.thumbnail((1280, 1280)); save(im, "logo", 86)


def shape(n, size, shine):
    """One paint shape: the matt pass scaled so white is full colour, and the shine that is added on top of it."""
    if only and f"film/{n}-d" not in only: return
    d, s = load(n + "-d").convert("RGBA"), load(n + "-s").convert("RGB")
    a = np.asarray(d).astype(np.float32)
    a[..., :3] = np.clip(a[..., :3] * 255 / 238, 0, 255)
    g = np.clip(np.asarray(s).astype(np.float32).mean(-1) - 46, 0, None) * shine
    sh = np.dstack([np.clip(g, 0, 255)] * 3 + [a[..., 3]])
    for arr, k in ((a, "d"), (sh, "s")):
        im = Image.fromarray(arr.astype(np.uint8), "RGBA"); im.thumbnail((size, size), Image.LANCZOS)
        save(im, f"film/{n}-{k}", 78)


for f in range(6):
    for i in range(4): shape(f"splat{i}-{f}", 640, 1.15)
    shape(f"crown-{f}", 480, .6)
shape("drip", 1000, 1.15); shape("curtain", 1280, 1.15); shape("balloon", 640, 1.15)
shape("tin", 420, 1)
a = np.asarray(load("tin-b").convert("RGBA")).astype(np.float32).copy()  # the steel wall gets the light and dark of a round can
h, w = a.shape[:2]
x, y = np.meshgrid(np.arange(w), np.arange(h))
u = (x - w / 2) / (w * .365)
wall = y > 180 + 171 * np.sqrt(np.clip(1 - ((x - w / 2) / 218) ** 2, 0, 1))
light = .5 + .62 * np.exp(-((u + .42) / .3) ** 2) + .22 * np.exp(-((u - .72) / .16) ** 2)
a[..., :3] *= np.where(wall, light, 1)[..., None]
im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA"); im.thumbnail((420, 420)); save(im, "film/tin-b", 84)
