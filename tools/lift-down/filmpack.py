# The pictures for Never Have I Ever's intro film (site/js/lib/ldfilm.js), made small enough for the app. usage: python3 filmpack.py
# grape = the winner's prize (concepts/never-have-i-ever/victory/film/src/), and stand = the same with the grape eaten.
# From project files concepts/never-have-i-ever/intro/film/src/: heaven, basement, doors and props painted with ElevenLabs; nick = the devil, the full-size render of "nick" in tools/profile-chips.
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC, OUT = "/mnt/project-files/concepts/never-have-i-ever/intro/film/src/", os.path.dirname(os.path.abspath(__file__)) + "/../../site/brand/liftdown/film/"; os.makedirs(OUT, exist_ok=True)
def save(i, name, w=None, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w and w < i.width else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n in ("heaven", "basement", "doors"): save(Image.open(f"{SRC}{n}.png").convert("RGB"), n, 1920, 82)
a = np.array(Image.open(SRC + "props.png").convert("RGBA")); ys = nd.binary_dilation(a[..., 3] > 12, iterations=6)
for n, x0, y0, x1, y1 in (("harp", 60, 0, 500, 610), ("mirror", 1100, 0, 1520, 580), ("sax", 1580, 0, 2040, 610), ("trombone", 0, 640, 610, 1130), ("bass", 640, 530, 1010, 1152), ("drums", 1020, 620, 1660, 1130), ("drink", 1680, 570, 2040, 1130)):
    c = a[y0:y1, x0:x1].copy(); lab, k = nd.label(ys[y0:y1, x0:x1]); c[..., 3] = np.where(lab == np.bincount(lab.ravel())[1:].argmax() + 1, c[..., 3], 0)  # only the thing itself, not a neighbour's edge
    i = Image.fromarray(c); save(i.crop(i.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox()), n, 420, 86)
d = Image.open(SRC + "nick.png").convert("RGBA"); save(d.crop(d.getchannel("A").getbbox()), "nick", 640, 88)
g = Image.open(SRC.replace("intro/film", "victory/film") + "grape.png").convert("RGBA"); a = np.array(g); lab, k = nd.label(a[..., 3] > 20); a[..., 3] = np.where(lab == np.bincount(lab.ravel())[1:].argmax() + 1, a[..., 3], 0)
save(Image.fromarray(a).crop(Image.fromarray(a).getchannel("A").getbbox()), "grape", 640, 88)
y, x = np.mgrid[:1024, :1024]; m = ((x - 514) / 175) ** 2 + ((y - 415) / 214) ** 2 < 1; m |= (y < 360) & ((x > 330) & (x < 770)) & ~((x < 344) | ((x > 690) & (y > 384))); m = nd.gaussian_filter(m.astype("f4"), 1.2)
b = a.copy(); b[..., 3] = b[..., 3] * (1 - m); lab, k = nd.label(b[..., 3] > 20); b[..., 3] = np.where(lab == np.bincount(lab.ravel())[1:].argmax() + 1, b[..., 3], 0); save(Image.fromarray(b).crop(Image.fromarray(b).getchannel("A").getbbox()), "stand", 640, 88)
