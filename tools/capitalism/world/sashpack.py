"""Packs sash.py's renders for the app: python sashpack.py <folder with sash-strip.png, sash-fin.png, sash-old.png, letters.png, letters.json>"""
import json, os, sys
import numpy as np
from PIL import Image
src, root = sys.argv[1], os.path.dirname(os.path.abspath(__file__)) + "/../../../site/"; out = root + "brand/capitalism/sash/"
for k in ("strip", "fin", "old"):
    if os.path.exists(f"{src}/sash-{k}.png"): Image.open(f"{src}/sash-{k}.png").save(f"{out}{k}.webp", quality=88, alpha_quality=92, method=6)
J = json.load(open(f"{src}/letters.json")); a = np.array(Image.open(f"{src}/letters.png")).astype("float32"); n, em = a.shape[1] // J["cols"], J["size"]
cell = lambda i: a[i // J["cols"] * n:(i // J["cols"] + 1) * n, i % J["cols"] * n:(i % J["cols"] + 1) * n]
lum = [cell(i)[..., :3][cell(i)[..., 3] > 200].mean() for i in range(len(J["chars"]))]
for i, l in enumerate(lum): cell(i)[..., :3] = np.clip(cell(i)[..., :3] * max(lum[:9]) * .97 / l, 0, 255)  # the same gold on every letter, wherever it stood under the lamps
Image.fromarray(a.astype("uint8")).save(out + "letters.webp", quality=90, alpha_quality=95, method=6)
p = root + "js/data/capcast.js"; s = open(p).read(); i = s.index("export const LETTERS")
met = ", ".join(f'"{c}": [{v[0] / em:.3f}, {v[1] / em:.3f}, {k}]' for k, (c, v) in enumerate(J["met"].items()))
open(p, "w").write(s[:i] + f"export const LETTERS = {{ {met} }};\n")
