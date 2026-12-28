#!/usr/bin/env python3
"""CAPITALISM: packs every picture the city board uses into site/brand/capitalism/city/ (webp).
usage: python3 art.py <folder with the finished PNGs>      (the PNGs and the scripts that made them are in the project files,
concepts/capitalism/board-round-14 to -17, src/)"""
import sys, os
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), "../../../site/brand/capitalism/city")
os.makedirs(OUT, exist_ok=True)

def save(name, src, w=None, h=None, q=84, im=None):
    im = im or Image.open(f"{SRC}/{src}")
    if h: w = round(im.width * h / im.height)
    if w and w < im.width: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(f"{OUT}/{name}.webp", quality=q, method=5)

# the 28 buildings: source key, and how wide they stand on the 1920 x 1080 page
STREETS = dict(overdraft=("se", 698), feet=("sf", 846), kidney=("sg", 778), repo=("sh", 877), binfire=("ra", 614), vape=("sa", 825), toast=("sb", 873),
  slumlord=("si", 611), strand=("sj", 868), hangover=("sc", 732), shame=("th", 775), thirst=("sk", 877), sugar=("sl", 723), hush=("sm", 797), books=("sn", 811),
  chute=("rd", 833), midlife=("so", 881), wife=("sp", 728), nepotism=("rc", 886), quay=("sq", 567), deck=("sd", 810), god=("re", 827),
  tobacco=("tobacco", 800), power=("power", 720), pharma=("pharma", 760), oil=("oil", 590), tap=("tap", 690), tech=("tech", 780))
for name, (k, w) in STREETS.items(): save("p-" + name, f"o_{k}.png", w=round(w * 1.2))

# the cut jewel for each district, and the long one its hotel stands on
for d, k in dict(gut="se", skid="ra", cool="sa", strip="sc", inf="sk", fin="rd", old="rc", bill="re").items():
    save("j-" + d, f"n1{k}.png", w=700); save("h-" + d, f"hs{k}.png", w=700)
# the Big industries' jewel: the pale one turned to smoky quartz
a = np.asarray(Image.open(f"{SRC}/n1sa.png").convert("RGBA")).astype("f4"); l = a[..., :3].mean(2) / 255
k = np.clip(l * 1.02 - .12, 0, 1)[..., None]; dark, light = np.array([26, 22, 24.]), np.array([255, 236, 205.])
a[..., :3] = np.clip(dark + (light - dark) * k ** 1.75, 0, 255); save("j-big", "", w=700, im=Image.fromarray(a.astype("u1")))

# what stands on the tiles: the same four sizes in every tycoon's colour, plain gold for the cards, and a bare plot
for n in (1, 2, 3, 4):
    for ty in ("tiffany", "rex", "harry", "chip", "duchess", "judy", "max", "rhett"): save(f"b{n}-{ty}", f"gs3{n}{ty}.png", h=(200, 200, 250, 400)[n - 1])
    save(f"b{n}", f"gs3{n}.png", h=(150, 150, 170, 280)[n - 1])
save("b0", "gh0.png", h=120)

for n in ("bell", "scale", "chest", "cutter", "pig", "ring"): save("o-" + n, f"o_{n}.png", w=800)
for n, k in dict(scandal="sca", tip="tib", haven="haa", hall="cia", audit="aua").items(): save("s-" + n, f"s_{k}.png", w=1400)
save("marble", "sf1.jpg", q=80)
for n in ("bg0", "bg1", "bg2", "bk1", "bk2"): save(n, n + ".png", w=624, q=88)
save("dice", "dA.png", q=88)
for n in range(1, 7): save(f"die{n}", f"die{n}.png", w=132, q=88)
for n in ("plane", "blimp", "balloon", "heli"): save("f-" + n, n + ".png", w=700 if n == "balloon" else 900)
save("note", "note.png", w=360)
