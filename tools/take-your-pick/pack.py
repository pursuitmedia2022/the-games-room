# python3 pack.py <frames dir>   packs the rendered banners into site/brand/take-your-pick/*.webp (8 frames of one sway, 2 across x 4 down).
# Frames come from tools/music-trivia/render.js: flags_<0..23>, flag_<colour>_<0..23> (every third one is used) and pick_fff3da.
# The single banners carry their own soft shadow (7 px blur, 10 px down, 42% of #320a3c), added to the frames before packing.
import sys
from pathlib import Path
from PIL import Image
D = Path(sys.argv[1]); O = Path(__file__).resolve().parents[2] / "site/brand/take-your-pick"; O.mkdir(parents=True, exist_ok=True)
def sheet(name, out):
    f = [Image.open(D / f"{name}{i:03d}.png").convert("RGBA") for i in range(0, 24, 3)]; w, h = f[0].size; s = Image.new("RGBA", (w * 2, h * 4))
    for i, im in enumerate(f): s.paste(im, (i % 2 * w, i // 2 * h))
    s.save(O / out, quality=80, method=6); print(out, (w, h), (O / out).stat().st_size)
sheet("flags", "banners.webp")
for k, c in (("rock", "c81f2b"), ("pop", "1a5fd0"), ("soul", "7733bd"), ("stage", "db7a0c"), ("aussie", "128a3f")): sheet(f"flag_{c}_", f"{k}.webp")
p = Image.open(D / "pk.png").convert("RGBA"); p.save(O / "pick.webp", quality=90, method=6); print("pick", p.size, (O / "pick.webp").stat().st_size)
