# The pictures for The Daily Disgrace's intro film (site/js/lib/ddfilm.js), made small enough for the app. usage: python3 filmpack.py   -> site/brand/disgrace/film/*.webp
# From project files concepts/most-likely-to/intro/src/: office, house and props (six things on green), painted with ElevenLabs gpt-image-2.5-sunburst, and scoop-3d/,
# the editor's four faces and Gary's two (tools/profile-chips/likely.js: scoop, scoop1 to scoop3, gary, garyachoo, rendered by draft.sh at 100% and 64 samples).
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC, OUT = "/mnt/project-files/concepts/most-likely-to/intro/src/", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/disgrace/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, name, w=None, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n in ("office", "house"): save(Image.open(SRC + n + ".png").convert("RGB"), n, 1600)
# every chip is 550 wide with its middle at 600, 901 in the render: 390, 501 in the cut picture
for n in ("scoop", "scoop1", "scoop2", "scoop3", "gary", "garyachoo"): save(Image.open(f"{SRC}scoop-3d/{n}.png").crop((210, 400, 990, 1190)), n, 624, 88)
p = np.asarray(Image.open(SRC + "props.png").convert("RGB")).astype(float); green = p[..., 1] - np.maximum(p[..., 0], p[..., 2]); a = 1 - np.clip((green - 25) / 110, 0, 1); p[..., 1] = np.minimum(p[..., 1], np.maximum(p[..., 0], p[..., 2]))
h, w = a.shape; full = Image.fromarray(np.dstack([p, a * 255]).round().astype("uint8"))
H2 = round(h * .447) # the gap between the two rows
for i, n in enumerate(("trolley", "sofa", "handset", "goose", "camera", "cake")):
    c = full.crop((w * (i % 3) // 3, (0, H2)[i // 3], w * (i % 3 + 1) // 3, (H2, h)[i // 3]))
    if n not in ("sofa", "handset"): save(c.crop(c.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox()), n, 440)
