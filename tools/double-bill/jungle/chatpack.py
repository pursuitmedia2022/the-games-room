"""Packs the wide scenes where the players of Snakes Alive! talk into site/brand/double-bill/chat/ and site/js/data/junglechat.js. Run: python3 chatpack.py <folder with the pictures>
The pictures come from jt.py and jt2.py (Blender) and jtpost.py (haze, sky and sunbeams), project files concepts/double-bill/chat-scenes/src/: <scene>.png, <scene>-rail.png and -front.png (what hangs in front of the players) and <scene>.json."""
import json, os, sys
from PIL import Image
D = sys.argv[1]; OUT = "site/brand/double-bill/chat/"; os.makedirs(OUT, exist_ok=True)
# d: how wide a chip is, lean: how much they lean on the way up, tint: the light of the place, down: how far to hang the rope lower
S = dict(climb=dict(d=160, lean=-.18, tint="rgba(255,140,50,.55)", down=34), bridge=dict(d=132, tint="rgba(190,255,235,.45)"), log=dict(d=176, tint="rgba(215,255,110,.5)"), falls=dict(d=176, tint="rgba(190,255,250,.45)"), night=dict(d=178, tint="#a9b4ea", dark=True),
    raft=dict(d=170, tint="rgba(255,170,130,.5)"), cave=dict(d=172, tint="#b9b4f0", dark=True), stairs=dict(d=164, tint="rgba(255,190,90,.5)"), rain=dict(d=172, tint="#cfe2dc", dark=True, rain=True), canopy=dict(d=164, tint="rgba(255,205,160,.45)"))
EYES = ((-7.6, 3.7, .17), (-4.4, 4.9, .12), (-1.9, 3.9, .20), (.9, 4.9, .11), (1.7, 3.0, .15), (3.1, 4.2, .13), (4.3, 2.5, .12), (6.9, 4.4, .19), (8.1, 3.0, .13)) # x, z and size of the eyes in the dark (s_night in jt.py): 1.9 away, seen from 12 back and 2.2 up
out = {}
for n, c in S.items():
    if not os.path.exists(f"{D}/{n}.json"): print("missing", n); continue
    g = json.load(open(f"{D}/{n}.json")); down = c.pop("down", 0); c["at"] = [g["at"][k] for k in sorted((k for k in g["at"] if k[0] == "p" and k[1:].isdigit()), key=lambda k: int(k[1:]))]; c["parts"] = {}
    Image.open(f"{D}/{n}.png").convert("RGB").save(f"{OUT}{n}.webp", quality=80, method=6)
    for p in ("rail", "front"):
        if p in g["parts"]: b = g["parts"][p]; c["parts"][p] = [b[0], b[1] + (down if p == "rail" else 0), b[2], b[3]]; Image.open(f"{D}/{n}-{p}.png").convert("RGBA").save(f"{OUT}{n}-{p}.webp", quality=82, method=6)
    if n == "night": k = 33 / 36 * 1600 / 13.9; c["eyes"] = [[round(800 + x * k), round(450 - (z - 2.2 - .15 / 12 * 13.9) * k), round(s * k, 1)] for x, z, s in EYES]
    out[n] = c
open("site/js/data/junglechat.js", "w").write("// Made by tools/double-bill/jungle/chatpack.py: the wide jungle scenes, where the players stand in them (1600 x 900) and what goes in front of them. Don't edit by hand.\nexport const CHAT = " + json.dumps(out).replace("}, \"", "},\n  \"") + ";\n")
print(len(out), "scenes", sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) // 1024, "KB")
