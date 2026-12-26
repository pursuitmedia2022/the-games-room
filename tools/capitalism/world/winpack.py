# The pictures for Capitalism's winner's film (site/js/lib/capwinfilm.js), made small enough for the app. usage: python3 winpack.py <statues dir>
# <statues dir>: the eight tycoons cast in gold, from statue.py (60 20). The square, the clouds and the props were painted with ElevenLabs: project files concepts/capitalism/video/src/win/.
import os, sys
from PIL import Image
SRC, HERE, T = "/mnt/project-files/concepts/capitalism/video/src/win/", os.path.dirname(os.path.abspath(__file__)), sys.argv[1]
OUT = HERE + "/../../../site/brand/capitalism/film/"
def save(i, name, w, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w < i.width else i; i.save(f"{OUT}{name}.webp", quality=q, method=5); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
def trim(c): return c.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
for n in ("square", "clouds"): save(Image.open(f"{SRC}{n}.png").convert("RGB"), n, 1600, 82)
im = Image.open(SRC + "props3.png").convert("RGBA")
for n, box in {"pigeon": (0, 0, 480, 470), "pigeonup": (480, 0, 990, 500), "pigeondown": (990, 0, 1536, 440), "mop": (0, 470, 480, 1024), "bucket": (480, 500, 980, 1024), "silk": (980, 440, 1536, 1024)}.items():
    c = im.crop(box); save(c.crop(trim(c)), n, 420)
# every statue keeps the picture's full width, so the chip is in the middle and the same size in all of them; the bottom edge is where it stands
import json; up = {}; shine = [min(255, round(255 * (v / 255) ** .82 * 1.1)) for v in range(256)]
for n in ("tiffany", "rex", "harry", "chip", "duchess", "judy", "max", "rhett"):
    c = Image.open(f"{T}/{n}.png").convert("RGBA"); b = trim(c); a = c.getchannel("A"); c = c.convert("RGB").point(shine * 3); c.putalpha(a); up[n] = [round((b[3] - c.height * .655) / c.width / .457, 3), round((b[3] - b[1]) / c.width / .457, 3)]; save(c.crop((0, b[1], c.width, b[3])), "gold-" + n, 620)
open(HERE + "/../../../site/js/data/capwinart.js", "w").write("// Written by tools/capitalism/world/winpack.py: the gold statues. [how far the chip's middle is above the floor, how tall the statue is], in chip widths\nexport const GOLDS = " + json.dumps(up) + ";\n")
