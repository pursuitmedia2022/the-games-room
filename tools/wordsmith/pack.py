"""Packs the pictures of Wordsmith's films: python3 pack.py <folder with the props.cjs pictures>  ->  site/brand/wordsmith/film/"""
import os, sys
from PIL import Image
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/wordsmith/film")
os.makedirs(out, exist_ok=True)
for n in ("stage", "dance", "table"): Image.open(f"{src}/{n}.png").convert("RGB").save(f"{out}/{n}.webp", quality=86, method=6)
b = Image.open(f"{src}/bag.png"); b.crop(b.getbbox()).resize([round(v * .75) for v in b.crop(b.getbbox()).size], Image.LANCZOS).save(f"{out}/bag.webp", quality=88, method=6)
r = Image.open(f"{src}/rack.png"); r.crop(r.getbbox()).save(f"{out}/rack.webp", quality=88, method=6); print("rack", r.getbbox())
box = Image.open(f"{src}/tile-cream.png").getbbox()  # every blank tile is cut the same, so the film can write on any of them
for c in ("cream", "blue", "olive", "red", "gold"): Image.open(f"{src}/tile-{c}.png").crop(box).save(f"{out}/tile-{c}.webp", quality=90, method=6)
print("tiles", box[2] - box[0], "x", box[3] - box[1])
s = Image.new("RGBA", (12 * 160, 8 * 160))
for i in range(96): s.paste(Image.open(f"{src}/tumble-{i:02d}.png"), (i % 12 * 160, i // 12 * 160))
s.save(f"{out}/tumble.webp", quality=84, method=6)
