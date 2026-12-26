# python moods.py <png dir> <site dir>   the players' other faces: site/img/chips/moods/<pic>-<mood>.webp and site/js/data/moods.js
# A mood is only a patch: the part of the face that differs from the everyday picture, laid over it. So it costs a few KB, and one patch suits every rim colour.
# First draw each character plain and in each mood (kit.js MOOD):  node glb.cjs <glbs> ted,ted-shock,...   then   sh draft.sh <glbs> <pngs> 60 24 ted ted-shock ...
import sys, os, json, re, numpy as np
from PIL import Image, ImageFilter
src, site = sys.argv[1:3]; out = f"{site}/img/chips/moods"; os.makedirs(out, exist_ok=True)
MOODS = ["shock", "flat", "sly"]
AV = {m[1]: json.loads(m[2]) for m in re.finditer(r'pic: "(\w+)", box: (\[[^\]]+\])', open(f"{site}/js/data/avatars.js").read())}
rows = []
for pic, (bx, by, bw, bh) in AV.items():
    base = Image.open(f"{src}/{pic}.png").convert("RGBA"); a = np.asarray(base).astype(np.int16)
    ys, xs = np.where(a[..., 3] > 10); pad = 2*base.height/1372; x0, x1, y0, y1 = xs.min()-pad, xs.max()+1+pad, ys.min()-pad, ys.max()+1+pad  # the same edges pack.py used
    boxes = {}
    for mood in MOODS:
        im = Image.open(f"{src}/{pic}-{mood}.png").convert("RGBA"); d = np.abs(np.asarray(im).astype(np.int16)-a).max(-1)
        m = Image.fromarray(((d > 22)*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(3.2))  # no speckles, then a soft edge
        if not m.getextrema()[1]: continue  # Bony Tony's jaw is always shut
        l, t, r, b = m.point(lambda v: 255 if v > 3 else 0).getbbox(); al = np.minimum(np.asarray(m), np.asarray(im)[..., 3])
        Image.fromarray(np.dstack([np.asarray(im)[..., :3], al])[t:b, l:r], "RGBA").save(f"{out}/{pic}-{mood}.webp", quality=84, method=5)
        boxes[mood] = [round(v, 2) for v in (bx+(l-x0)/(x1-x0)*bw, by+(t-y0)/(y1-y0)*bh, (r-l)/(x1-x0)*bw, (b-t)/(y1-y0)*bh)]
    rows.append(f"  {pic}: {json.dumps(boxes)},")
open(f"{site}/js/data/moods.js", "w").write("""// Where each player's other faces lie on their picture: shock (eyes popping, mouth open), flat (lips shut), sly (up to something).
// x, y, width, height on the chip's own 100x100 square, like box in avatars.js. Made by tools/profile-chips/moods.py: don't edit by hand.
export const MOODS = {
""" + "\n".join(rows) + "\n};\n")
