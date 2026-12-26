"""pack.py <renders dir> <kaboom.png>: Close Call's circus renders -> site/brand/close-call/*.webp.
The renders come from tools/trivia-stories/cc.py: `python3 cc.py ring 100 20 <dir>`, `phone 90 20`, and `can0-7`, `tgt0-3`, `hole` at 220 24.
tgtNf / the front of a cannon = the part in front of whoever is sitting in it, cut along the near half of the rim."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
R, K, O = Path(sys.argv[1]), sys.argv[2], Path(__file__).resolve().parents[2]/"site/brand/close-call"; O.mkdir(parents=True, exist_ok=True)
CROP = {"can": (640, 380, 960, 800), "tgt": (560, 480, 1040, 800)}
def front(im, name):
    """Keeps only what is nearer to us than the middle of the rim."""
    x0, y0, x1, y1 = CROP[name[:3]]; k = im.width/(x1-x0); P = {q: ((a*1600-x0)*k, (b*900-y0)*k) for q, (a, b) in json.loads((R/f"{name}.json").read_text()).items()}
    cx, cy, a, b = (P["l"][0]+P["r"][0])/2, P["l"][1], (P["r"][0]-P["l"][0])/2, P["f"][1]-P["l"][1]
    yy, xx = np.mgrid[:im.height, :im.width]; u = np.clip(np.abs(xx-cx)/a, 0, 1); edge = cy+b*np.sqrt(1-u*u); keep = np.clip(yy-edge+.5, 0, 1)
    print(name, "rim at", [round(v/k, 1) for v in (cx, cy, a, b)], "stands at", round(P["base"][1]/k, 1)); px = np.asarray(im).copy(); px[..., 3] = (px[..., 3]*keep).astype(np.uint8); return Image.fromarray(px), Image.fromarray((keep*255).astype(np.uint8))
save = lambda im, n, q=86: im.save(O/f"{n}.webp", quality=q, method=6)
if (R/"ring.png").exists(): save(Image.open(R/"ring.png").convert("RGB"), "ring", 82)
if (R/"phone.png").exists(): save(Image.open(R/"phone.png").convert("RGB"), "phone", 78)
for i in range(8):
    im = Image.open(R/f"can{i}.png").convert("RGBA"); save(im, f"can{i}")
    if i == 0: _, m = front(im, "can0"); a = Image.new("RGBA", m.size, (0, 0, 0, 0)); a.putalpha(m); a = a.resize((320, 420)); a.save(O/"muzzle.webp", lossless=True)
for i in range(4): im = Image.open(R/f"tgt{i}.png").convert("RGBA"); save(im, f"tgt{i}"); save(front(im, f"tgt{i}")[0], f"tgt{i}f")
save(Image.open(R/"hole.png").convert("RGBA").resize((720, 720)), "hole"); save(Image.open(K).convert("RGBA").resize((420, 480)), "kaboom")
print(sum(p.stat().st_size for p in O.glob("*.webp"))//1024, "KB")
