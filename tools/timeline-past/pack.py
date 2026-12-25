# Puts worlds.py's renders into the game: python pack.py <renders>  -> site/brand/timeline/*.webp
import sys, os
from PIL import Image
D = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/timeline/"); os.makedirs(O, exist_ok=True)
for n, w, q in (("tunnel", 2000, 86), ("ride", 400, 86), ("tunnelp", 780, 78), *((f"lever{i}", 780, 82) for i in range(5))):
    if not os.path.exists(D + n + ".png"): continue
    i = Image.open(D + n + ".png"); i = i.convert("RGB" if n.startswith("tunnel") else "RGBA"); i = i if i.width <= w else i.resize((w, round(i.height*w/i.width)), Image.LANCZOS); i.save(O + n + ".webp", quality=q, method=5); print(n, i.size, os.path.getsize(O + n + ".webp")//1024, "KB")
