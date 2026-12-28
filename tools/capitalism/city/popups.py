# The objects that pop up with how it turned out (Paid, Bust, Shh...): cut out of one painting and saved without words; lib/cappages.js writes the word on.
# usage: python3 popups.py   (the painting: project files concepts/capitalism/build/badges/src/six.png)   -> site/brand/capitalism/city/x-<object>.webp
import os, numpy as np
from PIL import Image
S = Image.open("/mnt/project-files/concepts/capitalism/build/badges/src/six.png").convert("RGBA"); K = 2048 / 1500
OUT = os.path.dirname(os.path.abspath(__file__)) + "/../../../site/brand/capitalism/city/"
def cut(*box): c = S.crop([int(v * K) for v in box]); return c.crop(c.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
def green(im):      # the ruby as an emerald; gold and diamonds keep their colour
    a = np.asarray(im).astype("f4"); r, g, b = a[..., 0], a[..., 1], a[..., 2]; red = (np.clip((r - np.maximum(g, b)) / 40, 0, 1) * np.clip((b - g + 18) / 18, 0, 1))[..., None]
    a[..., :3] = a[..., :3] * (1 - red) + np.stack([g, r * .78, b * 1.1], -1) * red; return Image.fromarray(a.clip(0, 255).astype("u1"))
def save(im, n, h): (im.resize((round(im.width * h / im.height), h), Image.LANCZOS) if h < im.height else im).save(OUT + f"x-{n}.webp", quality=88, method=6)
ruby = cut(30, 70, 520, 450); save(ruby, "ruby", 440); save(green(ruby), "emerald", 440)
for n, box, h in (("paddle", (600, 0, 900, 480), 640), ("cash", (990, 70, 1480, 450), 420), ("bar", (20, 680, 545, 920), 300), ("bubbly", (660, 490, 845, 996), 660), ("box", (1050, 505, 1415, 975), 520)): save(cut(*box), n, h)
