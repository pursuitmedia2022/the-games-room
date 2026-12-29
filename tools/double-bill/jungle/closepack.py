"""Packs the pictures of the Snakes Alive! intro film (its snake was once one of 15 close-up scenes, replaced by islepack.py's on 2026-12-29) into site/brand/double-bill/close/ and site/js/data/jungleclose.js. Run: python3 closepack.py <folder with the renders>
Renders: cu.py + cu_scenes.py (project files, concepts/double-bill/close-ups/src/): <scene>-bg.png, <scene>-<part>.png and <scene>.json (where each part goes, in 1600 x 900). The snake itself (neck, h0 to h6) and the log are the king cobra from concepts/double-bill/video-snake/src/ (cobra.py, then putsnake.py)."""
import json, os, re, sys
import numpy as np
from PIL import Image
C = sys.argv[1]; OUT = "site/brand/double-bill/close/"; os.makedirs(OUT, exist_ok=True)
SCENES = ["snake"]
src = open(os.path.join(os.path.dirname(C.rstrip("/")) if not os.path.exists(f"{C}/cu_scenes.py") else C, "cu_scenes.py")).read()
def lens(s): # the camera of a scene: turned into 12 numbers the page can use to put players anywhere in it
    body = src.split(f"def s_{s}():")[1]
    loc, look, f = eval("(" + re.search(r"cam\((\(.*?\),\(.*?\),\d+)\)", body).group(1) + ")"); loc, look = np.array(loc, float), np.array(look, float)
    d = look - loc; d /= np.linalg.norm(d); r = np.cross(d, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, d); k = f / 36 * 1600
    return [round(float(v), 4) for v in (*r, *u, *d, *loc)] + [round(k, 1)]
data = {}
for s in SCENES:
    if not os.path.exists(f"{C}/{s}.json"): print("missing", s); continue
    g = json.load(open(f"{C}/{s}.json")); bg = Image.open(f"{C}/{s}-bg.png").convert("RGB"); bg.save(f"{OUT}{s}.webp", quality=80, method=6); K = bg.width / 1600; parts = {}
    for n, b in g["parts"].items():
        i = Image.open(f"{C}/{s}-{n}.png").convert("RGBA")
        i.save(f"{OUT}{s}-{n}.webp", quality=84, method=6); parts[n] = b
    data[s] = dict(cam=lens(s), parts=parts)
# the log that isn't a log (lib/junglefilm.js)
F = "site/brand/double-bill/film/"; os.makedirs(F, exist_ok=True); film = {}
for s in ("bench",):
    if not os.path.exists(f"{C}/{s}.json"): print("missing", s); continue
    g = json.load(open(f"{C}/{s}.json")); film[s] = dict(cam=lens(s), parts=g["parts"])
    for n in (["bg"] if s != "bench" else []) + list(g["parts"]): i = Image.open(f"{C}/{s}-{n}.png"); i.convert("RGB" if n == "bg" else "RGBA").save(f"{F}{s}{'' if n == 'bg' else '-' + n}.webp", quality=82, method=6)
open("site/js/data/jungleclose.js", "w").write("// Made by tools/double-bill/jungle/closepack.py: the intro film's snake and log, the camera and where the moving parts go (x, y, width, height in 1600 x 900). Don't edit by hand.\nexport const CLOSE = " + json.dumps(data).replace("}, \"", "},\n  \"") + ";\n/** The same for the log that isn't a log. */\nexport const FILM = " + json.dumps(film) + ";\n")
print(len(data), "scenes", sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) // 1024, "KB")
