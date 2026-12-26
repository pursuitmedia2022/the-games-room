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
# the garden for the winner's film: the bit of night garden seen through the front door, made into a strip that joins up with itself, and its cobbles
from PIL import ImageOps
g = Image.open(SRC + "hall.png").convert("RGB").crop((966, 58, 1195, 470)).resize((696, 1236), Image.LANCZOS)
moon = g.crop((531, 95, 641, 205)); yy, xx = np.mgrid[:110, :110]; r = np.hypot(xx - 55.5, yy - 55.5); m = Image.fromarray(np.dstack([np.asarray(moon), np.clip(37.5 - r, 0, 1) * 255]).astype("uint8")); save(m, "moon")
sky = np.asarray(g).astype(float).copy(); fill = np.repeat(nd.gaussian_filter1d(np.median(sky[:, 425:475], axis=1), 9, axis=0)[:, None], 696, axis=1); yy, xx = np.mgrid[:1236, :696]; a = (np.clip((np.hypot(xx - 586, yy - 150) - 95) / 60, 0, 1))[..., None]; g = Image.fromarray((sky * a + fill * (1 - a)).astype("uint8")) # the moon and its glow taken out of the strip
hedge = g.crop((140, 845, 308, 962)); g.paste(ImageOps.mirror(hedge), (-28, 845)); g.paste(hedge.crop((0, 0, 131, 117)), (565, 845))
strip = lambda i: (lambda o: (o.paste(i, (0, 0)), o.paste(ImageOps.mirror(i), (i.width, 0)), o)[2])(Image.new("RGB", (i.width * 2, i.height)))
save(strip(g.crop((0, 0, 696, 958))), "garden", 1392, 80); save(strip(g.crop((205, 970, 555, 1140)).resize((696, 260), Image.LANCZOS)), "cobbles", 1392, 80)
