# Doodle Duel's logo, "The hunt" (Kevin's pick 2026-12-26): the name painted on a stone while cave-painting hunters chase a mammoth along the bottom of it.
# Cuts the painting into the stone, the mammoth and the hunters; huntLogo in site/js/lib/logofx.js and css/logofx.css move them.
# usage: python3 logo.py <3.png from project files concepts/doodle-duel/logo/src>   -> site/brand/games/doodle-duel.webp + fx/. Prints the size and the strip's box (%).
import os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from scipy import ndimage as nd
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/games/")
im = Image.open(sys.argv[1]).convert("RGBA"); im.putalpha(im.getchannel("A").point(lambda v: max(0, min(255, (v - 16) * 255 // 236)))); a = np.array(im.getchannel("A")); lab, n = nd.label(a > 90)
size = nd.sum(a > 90, lab, range(1, n + 1)); top = int(np.argmax(size)) + 1; box = nd.find_objects((lab == top).astype(int))[0]; Y0, Y1, X0, X1 = box[0].start - 2, box[0].stop + 2, box[1].start - 2, box[1].stop + 2
near = lab[tuple(nd.distance_transform_edt(lab == 0, return_distances=False, return_indices=True))]
def piece(i, s): p = im.copy(); p.putalpha(Image.fromarray(np.where(near == i, a, 0).astype("u1"))); return p.crop((s[1].start - 2, s[0].start - 2, s[1].stop + 2, s[0].stop + 2))
slab = piece(top, box); W, H = slab.size; save = lambda i, f: (i.save(OUT + f, quality=90, method=6), print(f, i.size, os.path.getsize(OUT + f) // 1024, "KB"))
runs = sorted(((s, i + 1) for i, s in enumerate(nd.find_objects(lab)) if i + 1 != top and size[i] > 1500), key=lambda q: q[0][1].start); figs = [piece(i, s) for s, i in runs]; assert len(figs) == 4
STRIP = (228 - X0, 414 - Y0, 838 - X0, 508 - Y0)  # the bare foot of the stone, in slab pixels
figs = [f.resize((round(f.width * k * 84 / f.height), round(k * 84)), Image.LANCZOS) for f, k in zip(figs, (1, .72, .72, .72))]
save(slab, "fx/doodle-duel-stone.webp"); save(figs[0], "fx/doodle-duel-mammoth.webp"); save(figs[1], "fx/doodle-duel-hunter.webp")
still = slab.copy(); lay = Image.new("RGBA", slab.size); x = STRIP[2] - 60
for i, f in enumerate(figs): x -= f.width + (0 if not i else 34); lay.paste(f, (x, STRIP[3] - f.height - (5 if i % 2 else 0)), f)
lay.putalpha(lay.getchannel("A").point(lambda v: v * 9 // 10)); still.alpha_composite(lay); save(still, "doodle-duel.webp")
pc = lambda v, t: round(100 * v / t, 3); print("size", W, H, "strip left %s%% top %s%% width %s%% height %s%%" % (pc(STRIP[0], W), pc(STRIP[1], H), pc(STRIP[2] - STRIP[0], W), pc(STRIP[3] - STRIP[1], H)))
for f, k in zip(figs[:2], ("mammoth", "hunter")): print(k, "width %s%% height %s%% of the strip" % (pc(f.width, STRIP[2] - STRIP[0]), pc(f.height, STRIP[3] - STRIP[1])))
