# python pack.py <renders dir> <sue.png>   the tower's pictures for the game: site/brand/take-your-pick/ (render tback1 tback2 trig1 trig2 tphone2 with worlds.py first)
import sys, os
from PIL import Image
src, sue = sys.argv[1:3]; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/take-your-pick")
for i, n in ((1, "field"), (2, "field-storm")): Image.open(f"{src}/tback{i}.png").convert("RGB").resize((1908, 1134), Image.LANCZOS).save(f"{out}/{n}.webp", quality=80, method=6)
for i, n in ((1, "tower"), (2, "tower-storm")): # the part of the 1600 x 900 stage that has the tower on it, at 1.3 times its size
    a = Image.open(f"{src}/trig{i}.png").convert("RGBA"); k = a.width / 1600; box = a.getbbox(); assert box[0] >= 840*k and box[1] >= 90*k and box[2] <= 1540*k and box[3] <= 790*k, box
    a.crop([round(v*k) for v in (840, 90, 1540, 790)]).resize((910, 910), Image.LANCZOS).save(f"{out}/{n}.webp", quality=84, alpha_quality=90, method=6)
Image.open(f"{src}/tphone2.png").convert("RGB").resize((702, 1519), Image.LANCZOS).save(f"{out}/tower-phone.webp", quality=78, method=6)
a = Image.open(sue).convert("RGBA"); a = a.crop(a.getbbox()); a.resize((380, round(380*a.height/a.width)), Image.LANCZOS).save(f"{out}/sue.webp", quality=88, method=6)
