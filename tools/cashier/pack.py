"""pack.py <renders dir> : trims the renders, writes site/brand/ends/*.webp and site/js/data/endsets.js (where everything goes on a 1600 x 900 page)"""
import sys, os, re, json, glob
from PIL import Image
D = sys.argv[1]; HD = os.path.dirname(os.path.abspath(__file__)); OUT = HD+"/../../site/brand/ends"; os.makedirs(OUT, exist_ok=True); JS = HD+"/../../site/js/data/endsets.js"
sets = json.loads(re.search(r"export default (\{.*\});", open(JS).read(), re.S)[1])  # what is there already stays, so <renders dir> can hold just one game
def trim(f, box, name):
    im = Image.open(f).convert("RGBA"); b = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox()
    if not b: return None
    k = (box[1]-box[0])*1600/im.width; o = f"{OUT}/{name}.webp"; (os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f)) or im.crop(b).save(o, quality=86, method=6); return [round(v, 1) for v in (box[0]*1600+b[0]*k, box[2]*900+b[1]*k, (b[2]-b[0])*k, (b[3]-b[1])*k)]
for f in sorted(glob.glob(D+"/*.json")):
    n = os.path.basename(f)[:-5]
    if not os.path.exists(D+f"/{n}.done"): continue  # still rendering
    g, w = re.fullmatch(r"(.+)-(\d|l|w|t\d)", n).groups(); box = (.12, .68, .16, .86) if w.isdigit() or n == "broadside-w" else (.29, .51, .3, .84); P = {k: [round(x*1600, 1), round(y*900, 1)] for k, (x, y) in json.load(open(f)).items()}
    e = {"b": trim(D+f"/{n}.png", box, n)}; F = D+f"/{n}-front.png"
    if os.path.exists(F): e["f"] = trim(F, box, n+"-front")
    if not e.get("f"): e.pop("f", None)
    if w[0] == "t": e = {"b": e["b"]}
    else:
        for key, pre in (("s", "s"), ("c", "c"), ("t", "t"), ("tc", "tc")):
            v = [P[f"{pre}{i}"] for i in range(9) if f"{pre}{i}" in P]
            if v: e[key] = v
        e.update({"w": P["w"]} if "w" in P else {}); e.update({"cw": P["cw"]} if "cw" in P else {})
    sets.setdefault(g, {})[w] = e
open(JS, "w").write("// Made by tools/cashier/pack.py: each game's end-of-game set, by how many others there are. b, f: where the picture and the part in front of the\n// chips go on a 1600 x 900 page (x, y, wide, high); w, s, t: the winner's, the others' and the table's chips; cw, c, tc: their names and scores.\nexport default "+json.dumps(sets, separators=(",", ":")).replace('},"', '},\n"')+";\n")
print({g: "".join(sorted(v)) for g, v in sets.items()}, sum(os.path.getsize(f) for f in glob.glob(OUT+"/*"))//1024, "KB")
