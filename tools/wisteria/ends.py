"""Behind the Wisteria's end-of-game set: the winner in the open Wisteria Door, everybody else still looking in the flowerpots.
Writes site/brand/ends/behind-the-wisteria-*.webp and its part of endsets.js. usage: python3 ends.py <door-and-bush.png> (project files concepts/wisteria-door/end-page)"""
import json, re, sys, numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from scipy import ndimage as nd
SITE = Path(__file__).resolve().parents[2] / "site"; G = "behind-the-wisteria"; K = 1.6; W, H = 1280, 900; S = .35; TOP = 205
im = np.array(Image.open(sys.argv[1]).convert("RGB")).astype(float); px = lambda v: round(v * K)
# the plain paper: everything nearly white joined to the edge, and the small gaps between the leaves (the light in the doorway is yellow or far bigger)
pale = (im.min(2) > 226) & (im.max(2) - im.min(2) < 12); lab, n = nd.label(pale); edge = set(np.unique(np.r_[lab[-1], lab[:, 0], lab[:, -1]])) - {0}
size = nd.sum(pale, lab, range(1, n + 1)); edge |= {i + 1 for i in np.flatnonzero(size > 260) if im.min(2)[lab == i + 1].mean() > 244}; outside = np.isin(lab, list(edge)); near = nd.binary_dilation(outside, iterations=1); solid = ~near
yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]; solid &= (yy > 46 * (abs(xx - 727) / 420) ** 2 + 6) # the top of the vines, rounded off where the painting stops
parts, n = nd.label(solid); size = nd.sum(solid, parts, range(1, n + 1)); big = np.argsort(size)[-2:] + 1
a = nd.gaussian_filter(solid.astype(float), .8) * 255
def cut(i, s):
    m = parts == i; ys, xs = np.where(m); b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); c = np.dstack([im, np.where(nd.binary_dilation(m, iterations=2), a, 0)]).astype("uint8")
    return Image.fromarray(c).crop(b).resize((px((b[2] - b[0]) * s), px((b[3] - b[1]) * s)), Image.LANCZOS), b
door, db = cut(big[1], S); pot, pb = cut(big[0], .2); CX = 727 # the middle of the doorway in the painting
def save(c, n):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(SITE / f"brand/ends/{G}-{n}.webp", quality=86, method=6); return [round(v / K, 1) for v in (b[0], b[1], b[2] - b[0], b[3] - b[1])]
blank = lambda: Image.new("RGBA", (px(W), px(H))); MY = 628; sets = {}
def pots(c, xs):
    for x in xs: c.alpha_composite(pot, (px(x) - pot.width // 2, px(MY - 32)))
for n in range(9):
    c = blank(); c.alpha_composite(door, (px(640 - (CX - db[0]) * S), px(TOP))); at = [640 + (i - (n - 1) / 2) * 112 for i in range(n)]; pots(c, at)
    e = {"b": save(c, str(n)), "w": [640, round(TOP + 560 * S, 1)], "cw": [640, round(TOP + 905 * S, 1)]}
    if n: e["s"] = [[x, MY] for x in at]; e["c"] = [[x, MY + 68] for x in at]
    sets[str(n)] = e
c = blank(); pots(c, [640]); sets["l"] = {"b": save(c, "l"), "s": [[640, MY]], "c": [[640, MY + 68]]}
P = SITE / "js/data/endsets.js"; src = P.read_text(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
P.write_text(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
