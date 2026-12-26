# The pictures for the two films of Seven's Up (site/js/lib/vlfilm.js), made small enough for the app. usage: python3 tools/craps/filmpack.py   -> site/brand/volcano/film/*.webp
# From project files concepts/craps/videos/src/ (painted with ElevenLabs gpt-image-2.5-sunburst): sea = the island from the water, seamad = the same picture with him wide awake
# (they line up), space = the moon, props = one sheet with the guitar, tiki drums, surfboard and hammock already cut out.
import os
from PIL import Image
SRC, OUT = "/mnt/project-files/concepts/craps/videos/src/", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/volcano/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, name, q=84): i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n in ("sea", "seamad", "space"): i = Image.open(f"{SRC}{n}.png").convert("RGB"); save(i.resize((1600, 900), Image.LANCZOS) if i.width > 1600 and n == "space" else i, n)
sheet = Image.open(SRC + "props.png"); clean = sheet.copy(); clean.paste((0, 0, 0, 0), (0, 800, 565, 1024)) # the end of the surfboard pokes into the hammock's corner
for n, box in (("guitar", (112, 40, 292, 542)), ("drums", (394, 108, 943, 516)), ("board", (18, 688, 562, 912)), ("hammock", (510, 596, 1024, 892))): save((clean if n == "hammock" else sheet).crop(box), n, 88)
