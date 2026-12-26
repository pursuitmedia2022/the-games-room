# The pictures in Doodle Duel's films (site/js/lib/cavefilm.js), out of the paintings: python3 filmpack.py <project files>/concepts/doodle-duel  -> site/brand/doodle-duel/film/*.webp
# The stage is the right half of the game's cave with its own mirror image beside it, so nobody is looking in. The mammoth comes off a sheet of props (the band's gear on it is not used); the film turns it into a cave painting itself.
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/doodle-duel/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, n, q=88): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
MID = 1006  # the middle of the wall in the painting (2048 wide)
w = Image.open(D + "/live/src/wide.png").convert("RGB"); r = w.crop((MID, 0, 2048, 1152)); s = Image.new("RGB", (2 * r.width, 1152)); s.paste(r.transpose(Image.FLIP_LEFT_RIGHT), (0, 0)); s.paste(r, (r.width, 0))
# the two halves melt into each other down the middle: a strip from the untouched painting goes over the seam
keep = 110; m = Image.new("L", (2 * keep, 1152), 0); a = np.zeros((1152, 2 * keep)); a[:] = np.clip((keep - abs(np.arange(2 * keep) - keep)) / (keep * .6), 0, 1); s.paste(w.crop((MID - keep, 0, MID + keep, 1152)), (r.width - keep, 0), Image.fromarray((a * 255).astype("u1"))); save(s.resize((1920, round(1152 * 1920 / s.width)), Image.LANCZOS), "stage", 84)
p = Image.open(D + "/intro/src/art/props.png").convert("RGBA"); a = np.clip((np.array(p.getchannel("A")).astype(int) - 16) * 255 // 236, 0, 255); lab, n = nd.label(nd.binary_dilation(a > 60, iterations=2))
for name, (x, y) in {"mammoth": (280, 220)}.items():
    i = lab[y, x]; assert i, name; o = nd.find_objects(lab)[i - 1]; q = p.copy(); q.putalpha(Image.fromarray(np.where(lab == i, a, 0).astype("u1"))); q = q.crop((o[1].start, o[0].start, o[1].stop, o[0].stop)); save(q, name, 90)
