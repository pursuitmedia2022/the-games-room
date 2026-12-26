# The parts of Double Bill's moving logo (lib/dblogo.js): python logopack.py <folder with L_*.png + letters.json (logoletters.py) and bush.png>
# -> site/brand/double-bill/logo/*.webp and the numbers for LETTERS in dblogo.js. Everything is half the size of the 2048 x 1152 painting.
import sys, os, json
import numpy as np
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/double-bill/logo/"); os.makedirs(OUT, exist_ok=True)
def save(i, n): i.save(OUT + n + ".webp", quality=86, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
half = lambda i: i.resize((round(i.width / 2), round(i.height / 2)), Image.LANCZOS)
J = json.load(open(D + "letters.json"))
for k, c in enumerate("DOUBLEbilm"): save(half(Image.open(f"{D}L_{c}.png")), str(k))
print(json.dumps([[round(v / 2) for v in J[c]] for c in "DOUBLEbilm"]))
b = half(Image.open(D + "bush.png").convert("RGBA")); save(b, "bush")
# ten slices of the bush, each a bit wider than its share and soft along the cuts, so that they can sway on their own
a = np.asarray(b).astype(float); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; dx, dy = (x - w / 2) / w * h, y - h / 2; ang = np.degrees(np.arctan2(dy, dx)) % 360; r = np.hypot(dx, dy) / (h / 2)
sheet = Image.new("RGBA", (w, h * 1))
for k in range(10):
    d = np.abs((ang - k * 36 + 180) % 360 - 180); m = np.clip((21.5 - d) / 3, 0, 1) * np.clip((r - .3) / .12, 0, 1); o = a.copy(); o[..., 3] *= m; save(Image.fromarray(o.astype("u1")), f"leaf{k}")
