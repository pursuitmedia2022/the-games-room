"""Packs the mountain scenes where the climbers of Uphill Battle talk into site/brand/slope/chat/ and site/js/data/slopechat.js. Run: python3 tools/slope/chat_pack.py <folder with the pictures> <folder with box.png and tail.png>
The pictures: tools/slope/blender/view.py (the far-off peaks), chat.py (the places), chatpost.py (sky, clouds and light) and plank.py (the boards the comments are on)."""
import json, os, sys, numpy as np
from PIL import Image
D, B = sys.argv[1:3]; OUT = "site/brand/slope/chat/"; os.makedirs(OUT, exist_ok=True)
# d: how wide a chip is, tint: the light of the place, lean: how far they lean on the way up, run: they are in a hurry, stay: they don't move on, snow: how hard it snows
S = dict(ledge=dict(d=158, tint="rgba(190,215,255,.35)", snow=.25), avalanche=dict(d=158, tint="rgba(200,222,255,.35)", lean=.10, run=True, snow=.7), bridge=dict(d=146, tint="rgba(190,215,255,.35)", snow=.25), wall=dict(d=158, tint="rgba(175,215,255,.45)", lean=-.14, snow=.25), crevasse=dict(d=158, tint="rgba(175,215,255,.4)", snow=.2),
    cave=dict(d=168, tint="#b4d4f6", dark=True), blizzard=dict(d=168, tint="#dfe8f4", dark=True, snow=3, wind=True), camp=dict(d=166, tint="#cfb9e0", dark=True, stay=True, fire=[822, 505], snow=.2), ridge=dict(d=158, tint="rgba(255,170,110,.5)", snow=.2), prints=dict(d=150, tint="rgba(200,222,255,.3)", snow=.25))
out = {}
for n, c in S.items():
    if not os.path.exists(f"{D}/{n}.json"): print("missing", n); continue
    g = json.load(open(f"{D}/{n}.json")); c["at"] = g["at"]; c["parts"] = {}
    if g["eyes"]: c["eyes"] = g["eyes"]
    Image.open(f"{D}/{n}.png").convert("RGB").resize((1600, 900), Image.LANCZOS).save(f"{OUT}{n}.webp", quality=80, method=6)
    for p in g["parts"]:
        i = Image.open(f"{D}/{n}-{p}.png").convert("RGBA").resize((1600, 900), Image.LANCZOS)
        if p == "wave": a = np.asarray(i).astype("f") / 255; k = a[..., :3] ** 1.75 * [.97, 1.0, 1.04]; k = .10 + .92 * k; i = Image.fromarray((np.clip(np.dstack([k, a[..., 3]]), 0, 1) * 255).astype("u1")) # deeper shadows, so it looks heavy
        b = i.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox()
        if not b: continue
        c["parts"][p] = [b[0], b[1], b[2] - b[0], b[3] - b[1]]; i.crop(b).save(f"{OUT}{n}-{p}.webp", quality=82, method=6)
    out[n] = c
Image.open(f"{B}/box.png").save(f"{OUT}box.webp", quality=86, method=6); Image.open(f"{B}/tail.png").save(f"{OUT}box-tail.webp", quality=86, method=6)
open("site/js/data/slopechat.js", "w").write("// Made by tools/slope/chat_pack.py: the mountain scenes of Uphill Battle, where the climbers stand in them (1600 x 900) and what goes in front of them. Don't edit by hand.\nexport const CHAT = " + json.dumps(out).replace("}, \"", "},\n  \"") + ";\n")
print(len(out), "scenes", sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) // 1024, "KB")
