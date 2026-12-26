# Let Him Sleep (Craps, Kevin's pick 2026-12-26): python paint.py <folder with the painted originals>  -> site/brand/volcano/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/craps/src: sleep = the island at dusk, awake = the same view while he
# erupts (they line up), c-bar, c-leaf and c-nut = the canoe, banana leaf and coconut of the bottom row, already cut out.
# Needs opencv-python-headless and pillow. Places are in stage units, 1600 x 900 (css/volcano.css); the paintings are 1.28 pixels a unit.
import os, sys
import cv2, numpy as np
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/volcano/")
SIDE, LOW = 400, 80  # pixels mirrored on past each side (for very wide screens) and past the bottom

def save(i, n, q=84): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def rgb(a): return Image.fromarray(cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))
sleep, awake = cv2.imread(D + "sleep.png"), cv2.imread(D + "awake.png")
for n, a in (("asleep", sleep), ("awake", awake)): save(rgb(cv2.copyMakeBorder(a, 0, LOW, SIDE, SIDE, cv2.BORDER_REFLECT_101)), n)

# The glowing number: the carved figure is the only bright orange thing on its stone, so it is picked out by colour, turned to hot gold and given a halo.
# Saved see-through, so the page only has to lay it over the painting.
TAB = {4: 344, 5: 522, 6: 706, 8: 890, 9: 1078, 10: 1260}; TOP, HALF, HIGH = 270, 100, 235  # x of each stone's middle, then the box in stage units
for n, x in TAB.items():
    y0, y1, x0, x1 = [round(v * 1.28) for v in (TOP, TOP + HIGH, x - HALF, x + HALF)]
    c = sleep[y0:y1, x0:x1].astype(np.float32); b, g, r = cv2.split(c); H, W = r.shape
    m = np.clip((r - b - 48) / 40, 0, 1) * np.clip((r - 112) / 40, 0, 1)
    yy, xx = np.mgrid[0:H, 0:W]; m *= ((xx - W / 2) ** 2 / (51 * 1.28) ** 2 + (yy - H * .47) ** 2 / (51 * 1.28) ** 2) < 1  # only inside the carved ring
    m = cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), 1)
    halo = cv2.GaussianBlur(m, (0, 0), 9) * 1.1 + cv2.GaussianBlur(m, (0, 0), 26) * 1.5
    edge = np.clip(np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy]) / 30, 0, 1)
    out = np.clip(m[..., None] * np.float32([70, 205, 255]) + (halo * edge)[..., None] * np.float32([20, 120, 255]), 0, 255); a = out.max(2)
    save(Image.fromarray(np.dstack([np.clip(out / np.maximum(a, 1)[..., None] * 255, 0, 255)[..., ::-1], a]).astype(np.uint8)), f"lit-{n}", 86)

for n, f, w in (("canoe", "c-bar", 2048), ("leaf", "c-leaf", 300), ("coconut", "c-nut", 170)):
    i = Image.open(D + f + ".png").convert("RGBA"); print(f, i.size); w = min(w, i.width); save(i.resize((w, round(w * i.height / i.width)), Image.LANCZOS), n, 88)
i = Image.open(D + "sleep.png").convert("RGB"); w = i.height * 9 // 16; x = 1024 - w // 2 - 8; save(i.crop((x, 0, x + w, i.height)).resize((900, 1600), Image.LANCZOS), "phone", 80)
