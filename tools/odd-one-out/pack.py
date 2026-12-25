# The game's pictures: python3 pack.py <folder of rendered pieces (over.py, clouds.py)>   -> site/brand/overboard/*.webp
import sys, os
from PIL import Image
R, O = sys.argv[1] + "/", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/overboard/"); os.makedirs(O, exist_ok=True)
def put(src, name, w=None, box=None, q=84):
    im = Image.open(R + src + ".png").convert("RGBA")
    if box: im = im.crop(box)
    if w and w < im.width: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(O + name + ".webp", quality=q, method=6); print(name, im.size, os.path.getsize(O + name + ".webp"))
for i in range(8): put(f"balloon{i}", f"b{i}")
put("shark", "shark", 600); put("fin", "fin", 260); put("cratew", "crate", 560); put("signl", "sign", 1100)
sea = Image.open(R + "seaday.png").getbbox(); put("seaday", "sea", box=(0, sea[1], 1600, 900), q=80)
for k in "abc": put(k + "day", "cloud-" + k, 900, q=80)
