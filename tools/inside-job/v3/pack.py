# The baked pictures become the game's own: python3 pack.py <bake dir>   -> site/brand/inside-job/*.webp and the places in lib/mansion.js (META, printed).
import sys, os, json
from PIL import Image
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/inside-job/")
os.makedirs(out, exist_ok=True); total = 0
for f in sorted(os.listdir(src)):
    if not f.endswith(".png"): continue
    n = f[:-4]; im = Image.open(f"{src}/{f}")
    if n in ("room", "room-police", "lineup"): im = im.convert("RGB"); q = 82
    else: im = im.convert("RGBA"); q = 86
    if im.size == (720, 840): im = im.resize((576, 672), Image.LANCZOS) # a face: the chip is 320 wide with its middle at 288, 440
    im.save(out + n + ".webp", quality=q, method=6, alpha_quality=92); total += os.path.getsize(out + n + ".webp")
print(total // 1024, "KB"); print(open(src + "/meta.json").read())

# "Somebody at this table": the Don's outline in the dark with two eyes, for the rat's anonymous lines
from PIL import ImageDraw
OUT = 'site/brand/inside-job/'
don = Image.open(OUT + 'don-idle.webp').convert('RGBA'); shadow = Image.new('RGBA', don.size, (20, 13, 28, 0)); shadow.paste((20, 13, 28, 255), mask=don.split()[3])
pen = ImageDraw.Draw(shadow)
for x in (246, 330):
    pen.ellipse([x - 26, 396, x + 26, 448], fill=(255, 250, 235, 255)); pen.ellipse([x - 4, 412, x + 16, 432], fill=(20, 13, 28, 255))
shadow.save(OUT + 'shadow.webp', quality=88)
