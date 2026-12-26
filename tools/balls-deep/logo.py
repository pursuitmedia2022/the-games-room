# Balls Deep's logo, "Party Balloons" (Kevin 2026-12-26: "Logo 1."): python3 tools/balls-deep/logo.py, then python3 tools/logofx/build.py
#   -> site/brand/hubs/games/balls-deep.webp (all of it), fx/balls-deep-<letter>.webp and tools/balls-deep/logo.json. How the letters bob: site/css/logo-balloons.css.
# The letters were cut out of the painting (both.png) by cut.py, both in the project files: p0 to p4 = BALLS, p5 to p8 = DEEP, parts.json = their places.
import json
from PIL import Image
SRC, OUT, HERE = "/mnt/project-files/concepts/balls-deep/logo/src/", "site/brand/hubs/games/", "tools/balls-deep/"
X, Y, W, H = 72, 345, 890, 598
boxes = json.load(open(SRC + "parts.json")); whole = Image.new("RGBA", (W, H)); parts = []
for i, n in enumerate(["b", "a", "l1", "l2", "s", "d", "e1", "e2", "p"]):
    p = Image.open(f"{SRC}p{i}.png").convert("RGBA"); x, y = boxes[i][0] - X, boxes[i][1] - Y
    whole.alpha_composite(p, (x, y)); p.save(f"{OUT}fx/balls-deep-pb{n}.webp", quality=90, method=6)
    parts.append({"n": "pb" + n, "x": x, "y": y, "w": p.width, "h": p.height, "ox": x + p.width / 2, "oy": y + p.height * (.96 if n == "s" else .5)})  # the S goes flat towards its foot
whole.save(OUT + "balls-deep.webp", quality=90, method=6); json.dump({"w": W, "h": H, "parts": parts}, open(HERE + "logo.json", "w"))
