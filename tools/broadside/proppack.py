#!/usr/bin/env python3
"""Packs the treasure cut-outs made by propart.cjs.  python3 proppack.py <propart dir>
Writes isle.webp (the island with the chest shut), chest.webp (the part that moves, 12 steps), limp.webp and slap.webp (the glove, 12 steps each), and ART.prop in broadsideart.js."""
import json, os, re, sys
from PIL import Image, ImageChops
D = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site"); OUT = ROOT + "/brand/broadside"; M = json.load(open(D + "/meta.json")); A = {}
P = lambda k: [Image.open(f"{D}/{k}-{n}.png").convert("RGBA") for n in range(12)]
def union(bs):
    bs = [b for b in bs if b]; return (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
def strip(fr, name, cols, z=1.0):
    w, h = round(fr[0].width * z), round(fr[0].height * z); st = Image.new("RGBA", (w * cols, h * -(-len(fr) // cols)))
    for i, f in enumerate(fr): st.paste(f if z == 1 else f.resize((w, h), Image.LANCZOS), (i % cols * w, i // cols * h))
    st.save(f"{OUT}/{name}.webp", quality=86, method=4); return w, h
fr = P("chest"); bb = union([f.getbbox() for f in fr]); fr = [f.crop(bb) for f in fr]; at = M["chest"]
d = union([ImageChops.difference(fr[0].convert("RGBa"), f.convert("RGBa")).convert("RGB").point(lambda v: 255 if v > 5 else 0).getbbox() for f in fr[1:]]); a = union([ImageChops.difference(fr[0].getchannel("A"), f.getchannel("A")).point(lambda v: 255 if v > 5 else 0).getbbox() for f in fr[1:]]); d = union([d, a])
fr[0].save(f"{OUT}/isle.webp", quality=86, method=4); w, h = strip([f.crop(d) for f in fr], "chest", 4)
A["isle"] = {"w": fr[0].width, "h": fr[0].height, "ax": at["water"][0] - bb[0], "ay": at["water"][1] - bb[1], "fx": d[0], "fy": d[1], "fw": w, "fh": h, "mx": at["mouth"][0] - bb[0], "my": at["mouth"][1] - bb[1]}
for k in ("limp", "slap"):
    fr = P(k); bb = union([f.getbbox() for f in fr]); w, h = strip([f.crop(bb) for f in fr], k, 4, .8); x, y = M[k]["wrist"]; A[k] = {"w": w, "h": h, "ax": round((x - bb[0]) * .8, 1), "ay": round((y - bb[1]) * .8, 1)}
f = ROOT + "/js/data/broadsideart.js"; s = open(f).read(); art = json.loads(re.search(r"ART = (.*);", s).group(1)); art["prop"] = A; open(f, "w").write(s[:s.index("ART = ")] + "ART = " + json.dumps(art) + ";\n")
print(A, {n: os.path.getsize(f"{OUT}/{n}.webp") // 1024 for n in ("isle", "chest", "limp", "slap")})
