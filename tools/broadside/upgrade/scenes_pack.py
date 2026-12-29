"""Packs the pictures of Broadside's cut scenes (site/js/lib/bsscene.js) into site/brand/broadside/scenes/.
Usage: python3 scenes_pack.py <source>, the project files folder concepts/broadside/upgrade/pack (paintings a-*.png, sky, cabin, turned heads t_*.png, sig/*.svg)."""
import sys, os, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S, D = sys.argv[1], os.path.join(os.path.dirname(__file__), "../../../site/brand/broadside/scenes/"); os.makedirs(D, exist_ok=True)
def paint(n): Image.open(f"{S}/a-{n}.png").convert("RGBA").save(f"{D}{n.replace('kraken2', 'kraken')}.webp", quality=84, method=5, alpha_quality=90)
def back(n): Image.open(f"{S}/{n}.png").convert("RGB").resize((1600, 900), Image.LANCZOS).save(f"{D}bg-{n}.webp", quality=80, method=5)
def head(a): # 1040 x 1800, the middle of the chip at (520, 1270), its radius 290: cut to 1040 x 1580 from y 220 and made 520 wide
    i, y, m = a; im = Image.open(f"{S}/t_{i}_{y}_{m}.png").convert("RGBA"); assert im.getbbox()[1] >= 0
    im.convert("RGBa").resize((520, 900), Image.LANCZOS).convert("RGBA").save(f"{D}{i}{ {-35: '-l', 0: '', 35: '-r'}[y] }{'-o' if m else ''}.webp", quality=88, method=5)
IDS = "dregs wigglesworth gouda baguette buck churro olga fondue".split()
with ThreadPoolExecutor(6) as ex:
    r = [ex.submit(paint, n) for n in "ship build nest storm isle kraken guns tea".split()] + [ex.submit(back, n) for n in ("sky", "cabin")] + [ex.submit(head, (i, y, m)) for i in IDS for y, m in ((-35, 0), (0, 0), (0, 2), (35, 0))]
    [x.result() for x in r]
for i in IDS: shutil.copy(f"{S}/sig/{i}.svg", f"{D}sign-{i}.svg")
