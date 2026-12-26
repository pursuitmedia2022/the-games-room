# Last Orders' logo, the swinging pub sign (Kevin 2026-12-26: "Pub sign"): python3 logo.py <the painting, project files concepts/last-orders/logo/src/b.png>
# -> site/brand/hubs/games/last-orders.webp (the still one), fx/last-orders-{board,bar}.webp and logo.json. Then run tools/logofx/build.py. How it swings is css/logo-pubsign.css.
import sys, os, json
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(HERE, "../../site/brand/hubs/games/"); BOX = (70, 24, 1467, 991); W = 900
a = np.array(Image.open(sys.argv[1]).convert("RGBA")).astype(float)
rgb, y = a[..., :3], np.arange(len(a))[:, None]; grey = (rgb.max(-1) - rgb.min(-1) < 26) & (y < 440) # the iron, lighter, or it vanishes on the black card
up = np.clip(rgb * 1.55 + 26, 0, 255); a[..., :3] = np.where(grey[..., None], up, rgb); a[..., 3] = np.clip((a[..., 3] - 14) * 255 / 241, 0, 255); a = a.round().astype("uint8")
x = np.arange(a.shape[1])[None, :]; chain = ((x > 190) & (x < 340)) | ((x > 1125) & (x < 1275))
move = (y >= 180) | ((y >= 118) & chain) # the chains hang from the rings on the bar
def part(sel): q = a.copy(); q[~np.broadcast_to(sel, q.shape[:2])] = 0; return Image.fromarray(q).crop(BOX)
H = round(W * (BOX[3] - BOX[1]) / (BOX[2] - BOX[0])); k = W / (BOX[2] - BOX[0]); parts = []
for n, sel in (("board", move | ((y >= 100) & chain)), ("bar", ~move)):
    p = part(sel).resize((W, H), Image.LANCZOS); b = p.getbbox(); p.crop(b).save(G + f"fx/last-orders-{n}.webp", quality=90, method=6)
    parts.append({"n": n, "x": b[0], "y": b[1], "w": b[2] - b[0], "h": b[3] - b[1], "ox": W / 2, "oy": (92 - BOX[1]) * k})
Image.fromarray(a).crop(BOX).resize((W, H), Image.LANCZOS).save(G + "last-orders.webp", quality=90, method=6)
json.dump({"w": W, "h": H, "parts": parts}, open(os.path.join(HERE, "logo.json"), "w")); print(W, H, parts)
