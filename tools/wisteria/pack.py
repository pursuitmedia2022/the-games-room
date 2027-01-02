"""Packs the Behind the Wisteria paintings into site/brand/wisteria. Usage: python3 tools/wisteria/pack.py <folder of clean paintings> <folder with sheet-28.png and sheet-18.png>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
S, T, O = sys.argv[1] + "/", sys.argv[2] + "/", "site/brand/wisteria/"
def pic(name, out, w=1600, q=80):
    im = Image.open(S + name).convert("RGB"); im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(f"{O}{out}.webp", quality=q, method=6)
pic("map3.png", "map", 2048, 84); pic("door-1.png", "door"); pic("door-1-hidden.png", "wall"); pic("study.png", "study")
for p in "carousel chapel chateau clock glasshouse grotto maze observatory orchard peacock roses temple treehouse windmill".split(): pic(f"p-{p}.png", "p-" + p, 1600, 76)
pic("lake.png", "p-lake", 1600, 76)
for c in "flora percy hedgy lottie mothilda coy maurice hugo".split():
    im = Image.open(S + f"c-{c}.png").convert("RGBA"); im.thumbnail((300, 300), Image.LANCZOS); im.save(f"{O}c-{c}.webp", quality=88, method=6)
def sheet(f, cols, rows, names):
    im = np.array(Image.open(T + f).convert("RGB")).astype(float); H, W, _ = im.shape
    bg, _ = nd.label(im.min(2) > 236); edge = set(np.unique(np.r_[bg[0], bg[-1], bg[:, 0], bg[:, -1]])) - {0}; solid = ~np.isin(bg, list(edge))
    lab, n = nd.label(nd.binary_dilation(solid, iterations=7)); cell = {}
    for i, (cy, cx) in enumerate(nd.center_of_mass(solid, lab, range(1, n + 1)), 1): cell.setdefault(int(cy / H * rows) * cols + int(cx / W * cols), []).append(i)
    for k, name in enumerate(names):
        m = np.isin(lab, cell[k]) & solid; ys, xs = np.where(m); y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3; y0, x0 = max(y0, 0), max(x0, 0)
        a = nd.gaussian_filter(nd.binary_erosion(m, iterations=1).astype(float), .8)[y0:y1, x0:x1] * 255
        o = Image.fromarray(np.dstack([im[y0:y1, x0:x1], a]).astype("uint8")); o.thumbnail((240, 240), Image.LANCZOS); o.save(f"{O}i-{name}.webp", quality=86, method=6)
sheet("sheet-28.png", 7, 4, "sundial windmill beehive stars watch plant footprints feather bell tree lake horse book mirror cello candle towel onion key umbrella boat rose teacup spoon glasses crown moth pear".split())
sheet("sheet-18.png", 6, 3, "horse0 horse1 horse2 horse3 horse4 horse5 moth0 moth1 moth2 moth3 moth4 moth5 bee swan lantern frog stone cat".split())
w = Image.open(S + "wall6.png").convert("RGB"); k = w.width / 1185
for i, (a, b, c, d) in enumerate([(66,36,212,262),(254,36,388,258),(427,36,566,258),(610,66,764,262),(800,36,940,260),(976,36,1122,262),(122,318,272,508),(314,318,464,508),(504,318,654,508),(700,318,852,508)]):
    w.crop([round(v * k) for v in (a, b, c, d)]).resize((240, round(240 * (d - b) / (c - a))), Image.LANCZOS).save(f"{O}a-{i}.webp", quality=84, method=6)
# land-1..6, letter, window, papa and papa-wink (.webp) were packed by hand from the same folder: lands, letter and window 1920 or 1600 wide, the two papas cut out. film/ holds the clips (land-1.mp4 is the clean first 3.4 s of its film, slowed and looped).
