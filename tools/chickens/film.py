#!/usr/bin/env python3
"""The pictures of the two videos (js/lib/henfilm.js): cuts the painted sheets up into site/brand/chickens/film/.
    python3 tools/chickens/film.py        reads concepts/box-deal/src/v-*.png and props.png in the project files
"""
import os
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage as nd

SRC = "/mnt/project-files/concepts/box-deal/src/"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site/brand/chickens/film/"); os.makedirs(OUT, exist_ok=True)
SHEETS = {  # sheet: (name, somewhere inside its cell, how wide it is saved), cells in order
    "v-egg": (3, 2, [("strain", 560), ("wow", 600), ("gold", 300), ("half", 320), ("lid", 320), ("chick", 340)]),
    "v-farm": (3, 2, [("pig", 470), ("goat", 330), ("cow", 400), ("white", 420), ("brown", 420), ("bucket", 340)]),
    "v-tractor": (1, 2, [("tractor", 720), ("cart", 780)]),
}
for sheet, (cols, rows, names) in SHEETS.items():
    im = Image.open(f"{SRC}{sheet}.png").convert("RGBA"); a = np.array(im); solid = a[..., 3] > 60; W, H = im.size
    lab, n = nd.label(nd.binary_dilation(solid, iterations=6)); mid = nd.center_of_mass(solid, lab, range(1, n + 1)); size = nd.sum(solid, lab, range(1, n + 1))
    for i, (name, w) in enumerate(names):
        c, r = i % cols, i // cols
        mine = [k + 1 for k in range(n) if size[k] > 40 and int(mid[k][1] / W * cols) == c and int(mid[k][0] / H * rows) == r]
        m = np.isin(lab, mine); b = a.copy(); b[~m, 3] = 0; ys, xs = np.nonzero(m); cut = Image.fromarray(b).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        cut = cut.convert("RGBa").resize((w, round(cut.height * w / cut.width)), Image.LANCZOS).convert("RGBA"); cut.save(f"{OUT}{name}.webp", quality=88, method=6); print(name, cut.size)
# the near side of the shell, below its jagged edge: whoever is in the egg goes between this and the whole shell
EDGE = [(0, 26), (11, 27), (15, 57), (25, 52), (31, 51), (50, 85), (76, 73), (81, 73), (125, 109), (182, 76), (187, 75), (218, 90), (248, 59), (254, 59), (274, 68), (290, 47), (296, 48), (304, 52), (309, 23), (320, 22), (320, 240), (0, 240)]
half = Image.open(f"{OUT}half.webp").convert("RGBA"); m = Image.new("L", (1280, 960)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in EDGE], fill=255)
half.putalpha(ImageChops.multiply(half.getchannel("A"), m.resize(half.size, Image.LANCZOS))); half.save(f"{OUT}front.webp", quality=90, method=6)
Image.open(f"{SRC}v-road.png").convert("RGB").resize((1600, 900), Image.LANCZOS).save(f"{OUT}road.webp", quality=84, method=6)
fox = np.array(Image.open(f"{SRC}props.png").convert("RGBA"))[:420, :480]; fox[fox[..., 3] < 40, 3] = 0; f = Image.fromarray(fox); f = f.crop(f.getbbox()); f.save(f"{OUT}fox.webp", quality=90, method=6); print("fox", f.size)
