# The pictures for the opening film (site/js/lib/openfilm.js), made small enough for the app. usage: python3 pack.py <turns dir>
# <turns dir>: the 20 characters turning on the spot, from tools/capitalism/world/turns.py (34 20 12). The sets were painted with ElevenLabs: project files concepts/opening/src/.
# The sign (sign-a, sign-b: the two halves of the bulbs lit in turn) comes from sign.cjs.
import os, sys, json
from PIL import Image, ImageChops
SRC, FULL, HERE, T = "/mnt/project-files/concepts/opening/src/", "/mnt/project-files/concepts/profile-characters/full/", os.path.dirname(os.path.abspath(__file__)), sys.argv[1]
OUT = HERE + "/../../site/brand/opening/"; os.makedirs(OUT, exist_ok=True)
CAST = "nana phil chum yeti dave nacho flo olaf fuzz ted steve wizzo bubbles bea mabel rita ribbit lou tony pete".split()
def save(i, name, q=82): i.save(f"{OUT}{name}.webp", quality=q, method=5); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n in ("strip", "quiz", "board", "club", "hall"): save(Image.open(f"{SRC}{n}.png").convert("RGB"), n, 84)
art = {}
for n in CAST:
    fr = [Image.open(f"{T}/{n}-{i:02d}.png").convert("RGBA") for i in range(12)]; m = fr[0].getchannel("A")
    for f in fr[1:]: m = ImageChops.lighter(m, f.getchannel("A"))
    x0, y0, x1, y1 = m.point(lambda v: 255 if v > 8 else 0).getbbox(); W, H = fr[0].size; cw, ch = x1 - x0, y1 - y0; sheet = Image.new("RGBA", (cw * 12, ch))
    for i, f in enumerate(fr): sheet.paste(f.crop((x0, y0, x1, y1)), (i * cw, 0))
    save(sheet, n, 78); art[n] = [cw, ch, round(W / 2 - x0), round(H * .655 - y0), round(W * .457)]
for n in ("nana", "phil", "chum", "yeti", "nacho", "flo", "pete"): # the close-ups
    save(Image.open(f"{FULL}{n}.png").convert("RGBA"), n + "-big", 82)
open(HERE + "/../../site/js/data/openart.js", "w").write("// Written by tools/opening/pack.py: each character's strip of twelve turns. [width and height of one picture, the chip's middle x and y, the chip's width]\nexport const TURNS = " + json.dumps(art) + ";\n")
