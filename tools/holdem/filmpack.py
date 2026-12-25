# The pictures for Doghouse Poker's intro film (site/js/lib/dhfilm.js), made small enough for the app. usage: python3 filmpack.py
# From project files concepts/holdem/intro/src/: hall.png and props.png (shoes, keys, house and front door on green) painted with ElevenLabs, the dogs and the kennel cut out.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC, OUT = "/mnt/project-files/concepts/holdem/intro/src/", "../../site/brand/doghouse/film/"
def save(i, name, w=None, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size)
save(Image.open(SRC + "hall.png").convert("RGB"), "hall")
for n in ("brutus", "lucky", "duchess", "pudge", "baron"): save(Image.open(f"{SRC}{n}.png"), "f-" + n)
save(Image.open(SRC + "kennel.png"), "kennel", 760)
p = np.asarray(Image.open(SRC + "props.png").convert("RGB")).astype(float); green = p[..., 1] - np.maximum(p[..., 0], p[..., 2]); a = 1 - np.clip((green - 25) / 110, 0, 1); p[..., 1] = np.minimum(p[..., 1], np.maximum(p[..., 0], p[..., 2]))
lab, _ = nd.label(nd.binary_dilation(a > .5, iterations=6)); boxes = sorted((s for i, s in enumerate(nd.find_objects(lab)) if (lab[s] == i + 1).sum() > 4000), key=lambda s: s[1].start); assert len(boxes) == 4, len(boxes)
for name, s in zip(("shoes", "keys", "house", "door"), boxes): i = Image.fromarray(np.dstack([p, a * 255]).round().astype("uint8")[s]); save(i.crop(i.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox()), name)
