"""Packs the Wordsmith pictures for the game: python3 wordtiles.py <folder with the render.cjs pictures>.
First: node render.cjs <folder> wsboard oak wsgold wsshade wstile_A ... wstile_Z"""
import os, string, sys
from PIL import Image
src, out, S, COLS = sys.argv[1], os.path.join(os.path.dirname(__file__), "../../../site/brand/wordsmith"), 192, 7  # keep COLS in step with site/js/lib/wordstage.js
os.makedirs(out, exist_ok=True)
sheet = Image.new("RGBA", (COLS * S, 4 * S))
for k, n in enumerate([f"wstile_{l}" for l in string.ascii_uppercase] + ["wsgold", "wsshade"]):
    sheet.paste(Image.open(f"{src}/{n}.png").convert("RGBA").resize((S, S), Image.LANCZOS), (k % COLS * S, k // COLS * S))
sheet.save(f"{out}/tiles.webp", quality=90, method=6)
Image.open(f"{src}/wsboard.png").save(f"{out}/board.webp", quality=88, method=6)
oak = Image.open(f"{src}/oak.png").convert("RGB")
oak.save(f"{out}/oak.webp", quality=85); oak.rotate(90, expand=True).save(f"{out}/oak-up.webp", quality=85)
