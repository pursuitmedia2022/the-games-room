# python3 pack.py <renders dir> : turns the renders of s-game.js (r-<scene>.png, or d-<scene>.png drafts) into the game's pictures in site/brand/outrank/
import os, sys
from PIL import Image
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), "../../site/brand/outrank/"); os.makedirs(OUT, exist_ok=True)
def rd(n):
    for k in "rd":
        if os.path.exists(f"{D}/{k}-{n}.png"): return Image.open(f"{D}/{k}-{n}.png")
def save(im, n, q=84): im.save(OUT + n + ".webp", quality=q, method=6, alpha_quality=90); print(n, im.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
W, H = 568, 688 # one mood of one character. The chip is 320 wide with its middle at 284, 432
def cells(row, n): row = row.convert("RGBA").resize((W * n, H), Image.LANCZOS); return [row.crop((i * W, 0, i * W + W, H)) for i in range(n)]
def strip(l): s = Image.new("RGBA", (W * len(l), H)); [s.paste(c, (i * W, 0)) for i, c in enumerate(l)]; return s
ids = ["mumsy", "timothy", "clank", "prunella", "backstab", "fumbles", "keith", "crumb"]
rows = [cells(rd("cast-" + p), 8) for p in ("calm", "talk", "cross", "shock")]
for i, k in enumerate(ids): save(strip([r[i] for r in rows]), "c-" + k)
k = rd("cast-king"); w = k.width // 5; k.paste(rd("cast-choke").crop((2 * w, 0, 3 * w, k.height)), (4 * w, 0)); save(strip(cells(k, 5)), "king")
b = rd("bits").convert("RGBA"); w = b.width // 3
for i, n in enumerate(("grape", "crown", "bell")): c = b.crop((i * w, 0, (i + 1) * w, b.height)); c = c.crop(c.getbbox()); c.thumbnail((420, 420), Image.LANCZOS); save(c, n)
save(rd("pieces").convert("RGBA").resize((1440, 1368), Image.LANCZOS), "pieces", 90)
save(rd("board").convert("RGB"), "board", 86)
for n in ("hall", "party", "clock", "cell"): save(rd(n).convert("RGB").resize((1600, 900), Image.LANCZOS), n)
for n in ("table", "bars"): save(rd(n).convert("RGBA").resize((1600, 900), Image.LANCZOS), n)
