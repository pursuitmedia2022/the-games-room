# The pictures for Mine's Bigger, "Drop It" (site/brand/pyramid/drop/): the palace, the ten stones, the name tags and the footer, painted with ElevenLabs for Kevin 2026-12-26,
# and what floats past on the way up. The originals are in the project files. Usage: python3 tools/pyramid/drop.py <concepts/pyramid/redo/backgrounds/pharaohs-palace/src> <folder with the try-out's img/>
import sys, os
from PIL import Image
import numpy as np
SRC, IMG = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/pyramid/drop"); os.makedirs(OUT, exist_ok=True)
save = lambda im, name, q=86: im.save(f"{OUT}/{name}.webp", quality=q, method=6)

# ten stones in one sheet, two across, 320 x 98 each. Their blue inlay is coloured for each player in the game (lib/dropstage.js)
sheet = Image.open(f"{SRC}/slabs.png").convert("RGBA"); W, H = 320, 98
BOX = [(85, 75, 885, 217), (1080, 72, 884, 221), (85, 645, 885, 221), (1080, 357, 886, 224), (1080, 645, 886, 222), (1080, 1217, 886, 233), (1080, 930, 886, 229), (85, 930, 886, 229), (86, 1217, 885, 233), (85, 355, 885, 226)]
out = Image.new("RGBA", (W * 2, H * 5))
for i, (x, y, w, h) in enumerate(BOX):
    a = np.asarray(sheet.crop((x, y, x + w, y + h)).resize((W, H), Image.LANCZOS)).copy(); v = np.linspace(0, 1, H)[:, None, None]
    a[..., :3] = (a[..., :3] * (1.06 - .05 * v - .26 * np.clip((v - .9) / .1, 0, 1))).clip(0, 255); out.paste(Image.fromarray(a), (i % 2 * W, i // 2 * H))
save(out, "stones", 92)

ui = Image.open(f"{SRC}/ui.png").convert("RGBA")
for name, box, k in [("foot", (13, 332, 2035, 659), .75), ("tag", (30, 803, 998, 1049), .5), ("you", (1050, 803, 2018, 1049), .5)]:
    a = ui.crop(box); save(a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS), name, 90)
for name, new in [("bg-pgate", "palace"), *[(f"gisle{i}", f"isle{i}") for i in range(5)], *[(f"gcloud{i}", f"cloud{i}") for i in range(4)], ("planet", "planet"), ("pmoon", "moon")]:
    with open(f"{IMG}/{name}.webp", "rb") as f, open(f"{OUT}/{new}.webp", "wb") as g: g.write(f.read())
for i in range(1, 7): save(Image.open(f"{IMG}/d{i}.webp").convert("RGBA").resize((180, 180), Image.LANCZOS), f"d{i}", 90)
# the phones' wall: the throne room, dimmed by the css
p = Image.open(f"{IMG}/bg-pgate.webp").convert("RGB"); w, h = p.size; print("palace", w, h); save(p.crop((round(w * .29), h - round(w * .42 * 1.9), round(w * .71), h)).resize((640, 1216), Image.LANCZOS), "phone", 80)
