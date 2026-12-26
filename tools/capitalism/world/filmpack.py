# The pictures for Capitalism's intro film (site/js/lib/capfilm.js), made small enough for the app. usage: python3 filmpack.py <turns dir>
# <turns dir>: the dancers turning on the spot, from turns.py (34 20 12). The town and the props were painted with ElevenLabs: project files concepts/capitalism/video/src/.
import os, sys, json
from PIL import Image, ImageChops
SRC, HERE, T = "/mnt/project-files/concepts/capitalism/video/src/", os.path.dirname(os.path.abspath(__file__)), sys.argv[1]
OUT = HERE + "/../../../site/brand/capitalism/film/"; os.makedirs(OUT, exist_ok=True)
def save(i, name, w=None, q=82): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w and w < i.width else i; i.save(f"{OUT}{name}.webp", quality=q, method=5); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n in ("gate", "street", "stairs", "terrace", "pool", "bay", "lawn"): save(Image.open(f"{SRC}{n}.png").convert("RGB"), n, 1600)
# where one prop ends and the next begins, across the top row and the bottom row (h: where the bottom row starts)
CUTS = {1: ((0, 682, 1365, 2048), (0, 617, 1367, 2048)), 2: ((0, 660, 1290, 2048), (0, 652, 1410, 2048))}
for s, names in ((1, ("tower", "bottle", "throne", "derrick", "cash", "train")), (2, ("diamond", "scraper", "brolly", "case", "wings", "die"))):
    im = Image.open(f"{SRC}props{s}.png").convert("RGBA"); h = (680, 772)[s - 1]
    for i, n in enumerate(names):
        cut = CUTS[s][i // 3]; c = im.crop((cut[i % 3], i // 3 * h, cut[i % 3 + 1], im.height if i > 2 else h)); a = c.getchannel("A").point(lambda v: 255 if v > 24 else 0); save(c.crop(a.getbbox()), n, 460, 86)
art = {}
for n in ("tiffany", "rex", "harry", "chip", "duchess", "judy", "max", "rhett", "butler", "showgirl", "hoofer", "swimmer"):
    fr = [Image.open(f"{T}/{n}-{i:02d}.png").convert("RGBA") for i in range(12)]; m = fr[0].getchannel("A")
    for f in fr[1:]: m = ImageChops.lighter(m, f.getchannel("A"))
    x0, y0, x1, y1 = m.point(lambda v: 255 if v > 8 else 0).getbbox(); W, H = fr[0].size; k = .9; cw, ch = round((x1 - x0) * k), round((y1 - y0) * k); sheet = Image.new("RGBA", (cw * 12, ch))
    for i, f in enumerate(fr): sheet.paste(f.crop((x0, y0, x1, y1)).resize((cw, ch), Image.LANCZOS), (i * cw, 0))
    save(sheet, n, q=80); art[n] = [cw, ch, round((W / 2 - x0) * k), round((H * .655 - y0) * k), round(W * .457 * k)] # the size of one picture, the middle of the chip in it, and how wide the chip is
open(HERE + "/../../../site/js/data/capfilmart.js", "w").write("// Written by tools/capitalism/world/filmpack.py: each dancer's strip of twelve turns. [width and height of one picture, the chip's middle x and y, the chip's width]\nexport const TURNS = " + json.dumps(art) + ";\n")
