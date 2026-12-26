#!/usr/bin/env python3
"""Broadside's logo (Kevin picked "Flat and simple" 2026-12-26): every letter and every piece of the skull as its own flat picture.
python3 flat.py <folder with Almendra.ttf>   writes site/brand/hubs/games/fx/broadside-*.webp and parts.json. Then node motion.mjs, node still.cjs and python3 tools/logofx/build.py."""
import json, os, sys
FONTS = sys.argv[1]; sys.argv = [sys.argv[0], FONTS, "/tmp"]
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
from fontTools.ttLib import TTFont
from letters import flat, flip, CRAN, JAW, EYE, NOSE, DOME, BRIM, bone
HERE = os.path.dirname(os.path.abspath(__file__)); FX = HERE + "/../../../site/brand/hubs/games/fx"; W, H, SS = 1400, 1120, 3
CREAM, RED, INK = (250, 241, 219), (226, 38, 56), (16, 17, 18); EDGE, DROP = 7, 11; TOP = 176 # the page is drawn with room above; the logo itself starts here
from PIL import ImageDraw
def raster(polys, even=True): # polys on the whole page -> 0..1; an outline that lies inside another one is a hole
    im = Image.new("L", (W * SS // 2 * 2, H * SS)); d = ImageDraw.Draw(im); area = lambda q: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(q, q[1:] + q[:1])))
    for n, q in enumerate(sorted(polys, key=area, reverse=True)): d.polygon([(x * SS, y * SS) for x, y in q], fill=0 if even and n else 255)
    return np.asarray(im).astype(np.uint8)
ink = lambda m, r: np.clip(r * SS + .5 - edt(m < 128), 0, 1)
parts = []
def part(name, layers, o, i=0, drop=DROP, edge=EDGE): # layers = [(mask, colour)], the first ones lie under the later ones; o = the point it turns on
    al = np.maximum.reduce([m for m, _ in layers]); ys, xs = np.where(al > 0); g = 24 * SS; X0, Y0 = (max(0, xs.min() - g) // SS, max(0, ys.min() - g) // SS); X1, Y1 = min(W, (xs.max() + g) // SS + 1), min(H, (ys.max() + g) // SS + 1); cut = np.s_[Y0 * SS:Y1 * SS, X0 * SS:X1 * SS]; al = al[cut]; layers = [(m[cut], c) for m, c in layers]; a = ink(al, edge); s = a.copy()
    for k in range(1, drop * SS + 1, 2): s = np.maximum(s, np.pad(a, ((k, 0), (0, 0)))[:a.shape[0]])
    c = np.zeros(a.shape + (3,), np.float32) + INK
    for m, col in layers: q = (m / 255.)[..., None]; c = c * (1 - q) + np.array(col, np.float32) * q
    im = Image.fromarray(np.dstack([np.clip(c, 0, 255), s * 255]).astype(np.uint8)).resize((X1 - X0, Y1 - Y0), Image.LANCZOS); bb = im.getchannel("A").getbbox(); im.crop(bb).save(f"{FX}/broadside-{name}.webp", quality=92, method=6)
    parts.append({"n": name, "x": int(X0 + bb[0]), "y": int(Y0 + bb[1] - TOP), "w": bb[2] - bb[0], "h": bb[3] - bb[1], "ox": o[0], "oy": o[1] - TOP, "i": i})

# --- the lettering, poured into a shape like a ship's hull: BROAD flares out to the sides, SIDE sits under it like a keel
f = TTFont(FONTS + "/Almendra.ttf"); gs, cm = f.getGlyphSet(), f.getBestCmap()
from fontTools.pens.svgPathPen import SVGPathPen
def glyph(ch):
    p = SVGPathPen(gs); gs[cm[ord(ch)]].draw(p); out = []
    for q in flat(p.getCommands()):
        r = []
        for a, b in zip(q, q[1:] + q[:1]): n = max(1, int(np.hypot(b[0] - a[0], b[1] - a[1]) / 25)); r += [(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) for t in range(n)]
        out.append(r)
    return out
def run(s, x0, x1, track, warp, name, col, i0): # letters side by side from x0 to x1
    gl = []; x = 0
    for ch in s:
        g = glyph(ch); lo, hi = min(p[0] for q in g for p in q), max(p[0] for q in g for p in q); gl.append([[(p[0] - lo + x, p[1]) for p in q] for q in g]); x += hi - lo + track
    tot = x - track; top = f["OS/2"].sCapHeight or 650
    for i, g in enumerate(gl):
        q = [[warp(x0 + p[0] / tot * (x1 - x0), 1 - p[1] / top) for p in r] for r in g]; xs = [p[0] for r in q for p in r]; ys = [p[1] for r in q for p in r]
        part(f"{name}{i0 + i}", [(raster(q), col)], ((min(xs) + max(xs)) / 2, max(ys)), i0 + i)
cx = 700; U = lambda x: (x - cx) / 640
def w1(x, v): u = U(x); t, b = 330 - 92 * abs(u) ** 1.7, 628 + 36 * abs(u) ** 1.7; return (x + (.5 - v) * 26, t + (b - t) * v)
def w2(x, v): u = U(x); t, b = 696 + 26 * u * u, 1064 - 96 * abs(u) ** 1.8; return (x + (.5 - v) * 26, t + (b - t) * v)
K = 1.8; SX, SY = 706, 470; at = lambda d, dy=0: [[(SX + x * K, SY + (y + dy) * K) for x, y in q] for q in (flat(d) if isinstance(d, str) else d)]
parts_order = []
for n, side in (("bone0", -1), ("bone1", 1)): part(n, [(raster(at([[(x * 1.02, y * 1.05) for x, y in q] for q in bone()], 18), False), CREAM)], (SX, SY + 18 * K), drop=0)
run("BR", 62, 468, 60, w1, "b", CREAM, 0); run("AD", 940, 1344, 44, w1, "b", CREAM, 2); run("SIDE", 214, 1186, 95, w2, "s", RED, 0)
line = lambda x, y0, y1, w=2.2: [[(x - w / 2, y0), (x + w / 2, y0), (x + w / 2, y1), (x - w / 2, y1)]]
ov = [[(29 * s + 18.5 * np.cos(t), 8 + 21 * np.sin(t)) for t in np.linspace(0, 6.28, 60)] for s in (-1, 1)]
part("jaw", [(raster(at(JAW)), CREAM)] + [(raster(at(line(x, 60, 78))), INK) for x in (-11, 0, 11)], (SX, SY + 40 * K), drop=0)
part("skull", [(raster(at(CRAN)), CREAM), (raster(at(ov), False), INK), (raster(at(NOSE)), INK)] + [(raster(at(line(x, 44, 60))), INK) for x in (-21, -7, 7, 21)], (SX, SY + 10 * K), drop=0)
br = flat(BRIM); trim = [[(x * .9, (y + 62) * .8 - 62 + 1) for x, y in q] for q in br]
mb = raster(at(BRIM)); d = edt(mb > 127) / SS; band = ((d > 8) & (d < 18)).astype(np.uint8) * 255; up = raster(at("M-140-100C-86-70-46-72 0-104C46-72 86-70 140-100L140-62C90-48 50-52 0-80C-50-52-90-48-140-62Z")); band = np.minimum(np.asarray(Image.fromarray(band).resize(band.shape[::-1])), up)
gap = (ink(mb, 4) * 255 * (raster(at(DOME)) > 127)).astype(np.uint8); part("hat", [(raster(at(DOME)), RED), (gap, INK), (mb, RED), (band, CREAM)], (SX, SY - 60 * K), drop=0)
# the cannonball and the bang
part("ball", [(raster([[(SX + 40 * np.cos(t), 300 + 40 * np.sin(t)) for t in np.linspace(0, 6.28, 80)]]), CREAM), (raster([[(SX - 13 + 9 * np.cos(t), 286 + 9 * np.sin(t)) for t in np.linspace(0, 6.28, 40)]]), (255, 255, 255))], (SX, 300), drop=0)
star = lambda a, b, n, k=0: [[(SX + (a if i % 2 == 0 else b) * (1 + .22 * ((i // 2) % 2 == k and i % 2 == 0)) * np.cos(i * np.pi / n + .2), 300 + (a if i % 2 == 0 else b) * (1 + .22 * ((i // 2) % 2 == k and i % 2 == 0)) * np.sin(i * np.pi / n + .2)) for i in range(2 * n)]]
part("bang", [(raster(star(150, 84, 9)), RED), (raster(star(94, 48, 9)), CREAM)], (SX, 300), drop=0)
json.dump({"w": W, "h": H - TOP, "skull": [SX, SY - TOP, K], "parts": parts}, open(HERE + "/parts.json", "w")); print(len(parts), sum(os.path.getsize(f"{FX}/broadside-{p['n']}.webp") for p in parts) // 1024, "KB")
