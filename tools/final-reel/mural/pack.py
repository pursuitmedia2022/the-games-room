"""The jewel question pictures: cuts the painted sheets into the pieces lib/reelmural.js moves.
python3 pack.py <project files>/concepts/final-reel/new-york/clock-round-10/mural/unfolding/src"""
import sys, json
from pathlib import Path
from PIL import Image
S = Path(sys.argv[1]); O = Path(__file__).resolve().parents[3] / "site/brand/final-reel/ny/mural"; F = .6
P = {  # piece: sheet, box in the sheet (the same boxes are in reelmural.js)
 "crane": ("crane1", 52, 4, 1089, 1131), "cfan": ("cranefan", 1048, 57, 2009, 546), "star": ("cranes", 1668, 613, 1858, 821), "ccloud": ("cranes", 843, 822, 2027, 1123),
 "girl": ("girl1", 14, 2, 990, 1138), "gfan": ("chorus", 1010, 41, 2021, 610), "stage": ("stage1", 966, 776, 2021, 1110),
 "ta": ("skyline", 60, 26, 375, 1110), "tb": ("skyline", 398, 290, 660, 1110), "tc": ("skyline", 700, 626, 1105, 1110), "sfan": ("skyline", 1128, 80, 2018, 511), "plane": ("skyline", 1458, 585, 1922, 792), "scloud": ("skyline", 1143, 858, 2023, 1110),
 "cat": ("leopards", 12, 12, 960, 1122), "lfan": ("leopards", 1103, 12, 2037, 487), "palm": ("palm1", 1157, 508, 2037, 1139), "leaf": ("leaf1", 968, 825, 1413, 1139)}
for n, (sh, *b) in P.items():
    im = Image.open(S / f"{sh}.png").convert("RGBA").crop(b)
    f = .3 if n == "star" else F
    im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).save(O / f"{n}.webp", quality=86, method=6)
print(sum(p.stat().st_size for p in O.glob("*.webp")) // 1024, "KB")
