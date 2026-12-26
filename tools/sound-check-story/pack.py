"""pack.py <opera renders> <hosts dir>: the opera house, one cut-out per box (out, and with its curtains drawn), the phone, the candle and the
Phantom -> site/brand/sound-check/*.webp, and where everything stands -> site/js/data/opera.js (stage units, 1600 x 900)."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
R, Q = Path(sys.argv[1]), Path(sys.argv[2]); ROOT = Path(__file__).resolve().parents[2]; O = ROOT/"site/brand/sound-check"; O.mkdir(parents=True, exist_ok=True)
P = json.load(open(R/"open.json")); X = lambda k: (P[k][0]*2000, P[k][1]*1260)
op = Image.open(R/"open.png").convert("RGB"); K = op.width/2000; op.save(O/"house.webp", quality=84, method=6)
Image.open(R/"phone.png").convert("RGB").save(O/"phone.webp", quality=78, method=6)
c = Image.open(R/"candle.png"); bb = c.getbbox(); c.crop(bb).save(O/"candle.webp", quality=88, method=6); print("candle", c.crop(bb).size)
for n in ("phantom", "cross"): i = Image.open(Q/f"{n}.png"); i = i.crop((270, 350, 930, 1200)); i.resize((396, 510), Image.LANCZOS).save(O/f"{n}.webp", quality=86, method=6)
src = {n: Image.open(R/f"{n}.png").convert("RGB") for n in ("dark", "shut")}; seats = []
for i in range(8):
    (l, t), (r, b) = X(f"l{i}"), X(f"r{i}"); l, r, t, b = round(l)-8, round(r)+8, round(t)-4, round(b)+4; w, h = r-l, b-t; f = 10
    x = np.minimum(np.arange(round(w*K)), np.arange(round(w*K))[::-1])[None, :]; y = np.minimum(np.arange(round(h*K)), np.arange(round(h*K))[::-1])[:, None]
    m = Image.fromarray((np.clip(x/f, 0, 1)*np.clip(y/f, 0, 1)*255).astype(np.uint8))
    for n, im in src.items(): q = im.crop((round(l*K), round(t*K), round(l*K)+m.width, round(t*K)+m.height)); q.putalpha(m); q.save(O/f"{n}{i}.webp", quality=84, method=6)
    px, py = X(f"p{i}"); g = lambda k: [round(X(k)[0]-200), round(X(k)[1]-180)]
    seats.append({"box": [l-200, t-180, w, h], "at": g(f"p{i}"), "name": g(f"b{i}"), "u": round(py-X(f"u{i}")[1], 1), "wicks": [g(f"c{i}{k}") for k in range(3)]})
(ROOT/"site/js/data/opera.js").write_text("// Sound Check's opera boxes: made by tools/sound-check-story/pack.py. box = x, y, w, h; at = under the chip; u = one unit there; wicks = the candle tips.\nexport const BOXES = [\n"+"".join("  "+json.dumps(s)+",\n" for s in seats)+"];\n")
print(sum(p.stat().st_size for p in O.glob("*.webp"))//1024, "KB")
