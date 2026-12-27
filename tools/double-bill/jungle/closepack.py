"""Packs Double Bill's 15 close-up scenes into site/brand/double-bill/close/ and site/js/data/jungleclose.js. Run: python3 closepack.py <folder with the renders>
Renders: cu.py + cu_scenes.py (project files, concepts/double-bill/close-ups/src/): <scene>-bg.png, <scene>-<part>.png and <scene>.json (where each part goes, in 1600 x 900). The snake itself (neck, h0 to h6) and the log are the king cobra from concepts/double-bill/video-snake/src/ (cobra.py, then putsnake.py)."""
import json, os, re, sys
import numpy as np
from PIL import Image
C = sys.argv[1]; OUT = "site/brand/double-bill/close/"; os.makedirs(OUT, exist_ok=True)
SCENES = "bridge snake boulder trap darts sand web axes room wall skull mask idol cart swing".split()
src = open(os.path.join(os.path.dirname(C.rstrip("/")) if not os.path.exists(f"{C}/cu_scenes.py") else C, "cu_scenes.py")).read()
def lens(s): # the camera of a scene: turned into 12 numbers the page can use to put players anywhere in it
    body = src.split(f"def s_{s}():")[1]; body = src.split("def altar(")[1] if s in ("skull", "mask", "idol") else body
    loc, look, f = eval("(" + re.search(r"cam\((\(.*?\),\(.*?\),\d+)\)", body).group(1) + ")"); loc, look = np.array(loc, float), np.array(look, float)
    d = look - loc; d /= np.linalg.norm(d); r = np.cross(d, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, d); k = f / 36 * 1600
    return [round(float(v), 4) for v in (*r, *u, *d, *loc)] + [round(k, 1)]
data = {}
for s in SCENES:
    if not os.path.exists(f"{C}/{s}.json"): print("missing", s); continue
    g = json.load(open(f"{C}/{s}.json")); bg = Image.open(f"{C}/{s}-bg.png").convert("RGB"); bg.save(f"{OUT}{s}.webp", quality=80, method=6); K = bg.width / 1600; parts = {}
    for n, b in g["parts"].items():
        i = Image.open(f"{C}/{s}-{n}.png").convert("RGBA")
        if re.fullmatch(r"r\d", n): continue
        i.save(f"{OUT}{s}-{n}.webp", quality=84, method=6); parts[n] = b
    if "r0" in g["parts"]: # the rolling boulder: eight pictures of it side by side
        bs = [g["parts"][f"r{k}"] for k in range(8)]; x0, y0 = min(b[0] for b in bs), min(b[1] for b in bs); w, h = max(b[0] + b[2] for b in bs) - x0, max(b[1] + b[3] for b in bs) - y0; q = 420 / w; sheet = Image.new("RGBA", (420 * 8, round(h * q)))
        for k, b in enumerate(bs): i = Image.open(f"{C}/{s}-r{k}.png").convert("RGBA").resize((round(b[2] * q), round(b[3] * q)), Image.LANCZOS); sheet.paste(i, (420 * k + round((b[0] - x0) * q), round((b[1] - y0) * q)))
        sheet.save(f"{OUT}{s}-rock.webp", quality=84, method=6); parts["rock"] = [x0, y0, w, h]
    if s == "swing": # the monkey, a chip character of his own (tools/profile-chips/jungle.js, render.py at 60%), turned to face the swing: his tail goes behind him
        for n, f in (("monkey", "monkey"), ("laugh", "monkey1")):
            i = Image.open(f"{C}/{f}.png").convert("RGBA"); i = i.crop(i.getbbox()).transpose(Image.FLIP_LEFT_RIGHT); i.save(f"{OUT}{s}-{n}.webp", quality=88, method=6); h = 330; w = round(h * i.width / i.height); x, y = g["at"]["left"]; parts[n] = [round(x + 200 - w), round(y + 14 - h), w, h]
    data[s] = dict(cam=lens(s), parts=parts)
# the two films (lib/junglefilm.js): the log that isn't a log, the hall with the button and the big door, and the treasure room
F = "site/brand/double-bill/film/"; os.makedirs(F, exist_ok=True); film = {}
for s in ("bench", "vault", "gold"):
    if not os.path.exists(f"{C}/{s}.json"): print("missing", s); continue
    g = json.load(open(f"{C}/{s}.json")); film[s] = dict(cam=lens(s), parts=g["parts"])
    for n in (["bg"] if s != "bench" else []) + list(g["parts"]): i = Image.open(f"{C}/{s}-{n}.png"); i.convert("RGB" if n == "bg" else "RGBA").save(f"{F}{s}{'' if n == 'bg' else '-' + n}.webp", quality=82, method=6)
open("site/js/data/jungleclose.js", "w").write("// Made by tools/double-bill/jungle/closepack.py: the camera of each close-up scene and where its moving parts go (x, y, width, height in 1600 x 900). Don't edit by hand.\nexport const CLOSE = " + json.dumps(data).replace("}, \"", "},\n  \"") + ";\n/** The same for the films. */\nexport const FILM = " + json.dumps(film) + ";\n")
print(len(data), "scenes", sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) // 1024, "KB")
