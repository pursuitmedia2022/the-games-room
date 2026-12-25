#!/usr/bin/env python3
"""Packs the cut-out captains made by crewart.cjs.  python3 crewpack.py <crewart dir>
Writes ships-, cut-, face-, bare-, hat-, side-, edge- and card-<id>.webp and adds where everything is to broadsideart.js (ART.crew)."""
import json, os, re, sys
from multiprocessing import Pool
from PIL import Image, ImageChops
D = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site"); OUT = ROOT + "/brand/broadside"; IDS = "dregs wigglesworth gouda baguette buck churro olga fondue".split(); R = lambda v: round(v, 1); crew = {}
def save(im, name, q=86): im.save(f"{OUT}/{name}.webp", quality=q, method=4)
def one(id):
    M = json.load(open(f"{D}/{id}/meta.json")); P = lambda k, n=0: Image.open(f"{D}/{id}/{k}-{n}.png").convert("RGBA"); C = {}
    # the ships from above, in rows on one sheet, each with the point that sits on the water
    items = []
    for l in "5432":
        for v in ("h", "v", "hx", "vx"): im = P(l + v); bb = im.getbbox(); at = M[l + v]["at"]; items.append((l + v, im.crop(bb), at[0] - bb[0], at[1] - bb[1]))
    items.sort(key=lambda i: -i[1].height); w = 1100; x = y = row = 0; pos = []
    for _, im, _, _ in items:
        if x + im.width > w: x = 0; y += row + 4; row = 0
        pos.append((x, y)); x += im.width + 4; row = max(row, im.height)
    sh = Image.new("RGBA", (w, y + row)); C["ships"] = {}
    for (n, im, ax, ay), (x, y) in zip(items, pos): sh.paste(im, (x, y)); C["ships"][n] = [x, y, im.width, im.height, R(ax), R(ay)]
    save(sh, "ships-" + id, 88); C["sheet"] = w
    # on deck: the picture starts 500 left of and 60 above the 1600 x 900 view; the strip holds the part of the face that moves (calm, then cross)
    fr = [P("deck", n) for n in range(8)]; bb = fr[0].getbbox(); fr = [f.crop(bb) for f in fr]; d = None
    for f in fr[1:]:
        b = ImageChops.difference(fr[0].convert("RGB"), f.convert("RGB")).point(lambda v: 255 if v > 6 else 0).getbbox(); d = d if not b else b if not d else (min(d[0], b[0]), min(d[1], b[1]), max(d[2], b[2]), max(d[3], b[3]))
    fw, fh = d[2] - d[0], d[3] - d[1]; st = Image.new("RGBA", (fw * 4, fh * 2))
    for i, f in enumerate(fr): st.paste(f.crop(d), (i % 4 * fw, i // 4 * fh))
    save(fr[0], "cut-" + id); save(st, "face-" + id); m = M["deck"]; C["cut"] = {"w": fr[0].width, "h": fr[0].height, "x": bb[0] - 500, "y": bb[1] - 60, "fx": d[0], "fy": d[1], "fw": fw, "fh": fh, "top": [R(v) for v in m["top"]], "r": R(m["r"]), "water": R(m["water"])}
    # no hat on, bobbing in the water: four mouths side by side
    fr = [P("bare", n) for n in range(4)]; bb = fr[0].getbbox(); w, h = bb[2] - bb[0], bb[3] - bb[1]; st = Image.new("RGBA", (w * 4, h))
    for i, f in enumerate(fr): st.paste(f.crop(bb), (i * w, 0))
    save(st, "bare-" + id); m = M["bare"]; C["bare"] = {"w": w, "h": h, "ax": R(m["head"][0] - bb[0]), "ay": R(m["head"][1] - bb[1]), "r": R(m["r"])}
    im = P("hat"); bb = im.getbbox(); m = M["hat"]; save(im.crop(bb), "hat-" + id); C["hat"] = {"w": bb[2] - bb[0], "h": bb[3] - bb[1], "ax": R(m["brim"][0] - bb[0]), "ay": R(m["brim"][1] - bb[1]), "r": R(m["r"])}
    im = P("card"); bb = im.getbbox(); m = M["card"]; save(im.crop(bb), "card-" + id); C["card"] = {"w": bb[2] - bb[0], "h": bb[3] - bb[1], "ax": R(m["head"][0] - bb[0])}
    im = P("side"); bb = im.getbbox(); m = M["side"]; save(im.crop(bb), "side-" + id); C["side"] = {"w": bb[2] - bb[0], "h": bb[3] - bb[1], "ax": R(m["water"][0] - bb[0]), "ay": R(m["water"][1] - bb[1])}
    # beside the map: left, right, and the two side-on ones, stacked in one file (the pictures start 200 left of and 150 above the view)
    C["edge"] = {}; ims = []
    for k in ("edge", "edgeR", "small", "smallR"): im = P(k); bb = im.getbbox(); m = M[k]; ims.append((k, im.crop(bb), bb, m))
    st = Image.new("RGBA", (max(i[1].width for i in ims), sum(i[1].height + 4 for i in ims))); y = 0
    for k, im, bb, m in ims: st.paste(im, (0, y)); C["edge"][k] = [y, im.width, im.height, R(m["at"][0] + 200 - bb[0]), R(m["at"][1] + 150 - bb[1]), R(m["gun"][0] - m["at"][0]), R(m["gun"][1] - m["at"][1]), R(m["at"][0]), R(m["at"][1])]; y += im.height + 4
    save(st, "edge-" + id); C["edgeH"] = y; C["edgeW"] = st.width; return C
crew = dict(zip(IDS, Pool(4).map(one, IDS)))
f = ROOT + "/js/data/broadsideart.js"; s = open(f).read(); A = json.loads(re.search(r"ART = (.*);", s).group(1)); A.pop("ships", 0); A.pop("cuts", 0); A["crew"] = crew
open(f, "w").write("// Made by tools/broadside/pack.py and crewpack.py: where everything is in the pictures in /brand/broadside.\nexport const ART = " + json.dumps(A, separators=(",", ":")) + ";\n")
print({k: round(sum(os.path.getsize(f"{OUT}/{p}-{k}.webp") for p in ("ships", "cut", "face", "bare", "hat", "side", "edge", "card")) / 1024) for k in IDS})
