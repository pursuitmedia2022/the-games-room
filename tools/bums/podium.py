"""Rich Pickings, the gold and glass podium (Kevin's pick 2026-12-28, "Smart gold"): the third one in the painting, without its small name plate, its red body turned white, and a mask of that body,
so css/bums.css can colour it for every player.   python3 tools/bums/podium.py <podiums.png>   (project files concepts/crowd-game/rich-pickings/src/)"""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGBA")); X = 870; p = a[:, X:1274].copy(); x0, y0, x1, y1 = 950-X, 222, 1192-X, 276
p[y0:y1, x0:x1] = np.median(p[y1+16:y1+40, x0+70:x1-70], axis=(0, 1)).astype("uint8")  # the name is written on the body instead
r, g, b = [p[..., i].astype(int) for i in range(3)]; red = np.clip((r - np.maximum(g, b) - 35) / 40, 0, 1) * (np.abs(g - b) < 28); q = p.astype(float)
for i in range(3): q[..., i] = q[..., i] * (1 - red) + np.clip(r * 1.18, 0, 255) * red
al = p[..., 3]; box = Image.fromarray(np.where(al > 60, 255, 0).astype("uint8")).getbbox(); m = np.zeros_like(p); m[..., 3] = (red * al).astype("uint8")
Image.fromarray(q.astype("uint8"), "RGBA").crop(box).save("site/brand/bums/podium.webp", quality=90, method=6); Image.fromarray(m, "RGBA").crop(box).save("site/brand/bums/podium-body.webp", quality=80, method=6); print(box)
