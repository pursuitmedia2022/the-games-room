# The pictures for Blackjack's two films (site/js/lib/club21film.js). usage: python3 filmpack.py   -> site/brand/club21/film/*.webp
# From project files concepts/blackjack/videos/film/: club.png and roof.png (two of the first club paintings, enlarged with enlarge.py),
# glass-black.png and glass-white.png (tools/blackjack/glass.py) and bottle.webp (the bottle made for the first logos).
import os
import numpy as np
from PIL import Image
SRC, OUT = "/mnt/project-files/concepts/blackjack/videos/film/", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/club21/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, name, q=84): i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n in ("club", "roof"): save(Image.open(SRC + n + ".png").convert("RGB").resize((1920, 1080), Image.LANCZOS), n, 80)
b, w = [np.asarray(Image.open(f"{SRC}glass-{n}.png").convert("RGB")).astype(np.float32) for n in ("black", "white")]
a = np.clip(1 - (w - b).mean(2) / 255, 0, 1); save(Image.fromarray(np.dstack([np.clip(b / np.maximum(a, .02)[..., None], 0, 255), a * 255]).astype(np.uint8)), "glass", 90)
solid = a > .35; ys, xs = np.where(solid); wide = [np.ptp(np.flatnonzero(r)) if r.any() else 0 for r in solid]; y = int(np.argmax(wide)); top = ys.min()
print("GLASS: rim", max(wide), "cx", (xs.min() + xs.max()) // 2, "cy (widest row)", y, "top", top, "tilt %.3f" % ((y - top) * 2 / max(wide)), "foot %.3f" % ((ys.max() - y) / max(wide)))
i = Image.open(SRC + "bottle.webp").convert("RGBA"); save(i, "bottle", 90)
