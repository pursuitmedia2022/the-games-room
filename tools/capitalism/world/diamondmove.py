# The moving Welcome to Greedwich logo: the black diamond rocks like the ruby did (jewelspin.py: 15 degrees round, 7 up and down), the light slides over its facets
# and the gold, and logomove.py's little stars twinkle on it. Made from the finished picture (Kevin's pick 2026-12-28), no Blender. A four second loop.
# usage: python3 diamondmove.py <logo.png, 2048 x 1360>   -> site/brand/hubs/games/capitalism.webp and fx/capitalism-moving.webp   (the picture: project files concepts/capitalism/logo-greedwich/round-14/logo-2.png)
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
W, H, F, SECONDS, WIDE = 1208, 776, 80, 4, 1122       # drawn at twice the size; WIDE = the jewel's width in it
a = np.asarray(Image.open(sys.argv[1]).convert("RGBA")).astype("f4"); full = a.shape[1]
# the gold letters, lifted off the stone
g = (a[..., 0] > 85) & (a[..., 0] - a[..., 2] > 45); box = np.zeros_like(g); box[440:990, 205:1935] = 1; box[:700, 1798:] = 0; lab, n = nd.label(g & box); size = nd.sum(g, lab, range(1, n + 1)); L = np.zeros_like(g)
for i in np.where(size > 1500)[0]:
    if np.where(lab == i + 1)[0].min() < 950: L |= lab == i + 1
L = nd.binary_dilation(nd.binary_fill_holes(nd.binary_closing(L, iterations=3)) & (nd.binary_closing(L, iterations=7)), iterations=3)
hole = nd.binary_dilation(L, iterations=9); m = (~hole).astype("f4"); fill = sum(nd.gaussian_filter(a[..., :3] * m[..., None], (s, s, 0)) / (nd.gaussian_filter(m, s)[..., None] + 1e-4) * k for s, k in ((14, .5), (40, .5)))
soft = nd.gaussian_filter(hole.astype("f4"), 3)[..., None]; plate = a[..., :3] * (1 - soft) + np.minimum(fill, 60) * soft
A = np.clip((a[..., 3] - 60) / 150, 0, 1)
ys, xs = np.where(A > .5); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); k = WIDE / (x1 - x0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
def small(v): im = Image.fromarray(np.clip(v, 0, 255).astype("u1")); return np.asarray(im.transform((W, H), Image.AFFINE, (1 / k, 0, cx - W / 2 / k, 0, 1 / k, cy - H / 2 / k), Image.BICUBIC)).astype("f4") if k >= 1 else np.asarray(im.resize((round(full * k), round(a.shape[0] * k)), Image.LANCZOS).crop((round(cx * k - W / 2), round(cy * k - H / 2), round(cx * k - W / 2) + W, round(cy * k - H / 2) + H))).astype("f4")
plate, face, A, LA = small(plate), small(a[..., :3]), small(A * 255) / 255, small(nd.gaussian_filter(L.astype("f4"), 1) * 255) / 255
# the facets: which side of the stone they lie along, and which step of the cut they are on
d, (iy, ix) = nd.distance_transform_edt(A > .5, return_indices=True); Y, X = np.mgrid[:H, :W].astype("f4"); ang = np.round(np.arctan2(iy - Y, ix - X) / (np.pi / 4)) * np.pi / 4; nx, ny = np.cos(ang), np.sin(ang)
step = np.digitize(d, (17, 52, 92, 134)); side = np.where(step % 2, 1, -1); u = ((X - W / 2) * -ny + (Y - H / 2) * nx) / W
soften = lambda v: nd.gaussian_filter(v, 1.2)
rim = soften((d < 17).astype("f4")); x, y = (X - W / 2) / W, (Y - H / 2) / W
def lit(rgb, light): return 255 - (255 - rgb) * (1 - np.clip(light, 0, 1)[..., None] * np.array([1, .93, .78]))
def gold(rgb, yaw, pitch): band = np.clip(np.cos(2 * np.pi * (x * 1.15 + y * .8 - yaw * .62 - pitch * .1)), 0, 1) ** 9; return lit(rgb * (.93 + .1 * band[..., None]), band * .5 * (rgb.max(2) / 255) ** 1.5)
def stone(yaw, pitch):
    s = nx * yaw + ny * pitch * .7; band = np.exp(-(((u * 2.2 + side * (yaw * .55 + pitch * .35) + step * .37 + ang * .21) % 1 - .5) / .13) ** 2)
    light = soften(1 + .5 * side * s + 1.25 * band * (step < 5) - .15); v = plate * light[..., None]; v = lit(v, soften(band) * .20 * (plate.max(2) / 255) ** .7)
    r = rim[..., None]; return v * (1 - r) + gold(plate, yaw, pitch) * r
def turned(rgba, yaw, pitch, z):       # a flat sheet z in front of the turning point, seen from D away
    cyaw, sy, cp, sp, D = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch), 3000
    M = np.array([[cyaw, 0, sy * z], [sp * sy, cp, -sp * cyaw * z], [-(cp * sy) / D * -1, sp / D * -1, 1 - cp * cyaw * z / D]])       # sheet to screen; the last row is the distance
    I = np.array([[1, 0, W / 2], [0, 1, H / 2], [0, 0, 1.]]) @ np.linalg.inv(M) @ np.array([[1, 0, -W / 2], [0, 1, -H / 2], [0, 0, 1.]]); I /= I[2, 2]
    return Image.fromarray(rgba).transform((W, H), Image.PERSPECTIVE, I.ravel()[:8], Image.BICUBIC)
def pack(rgb, al): return np.dstack([rgb, al * 255]).clip(0, 255).astype("u1")
def frame(yaw, pitch):       # both as parts of the full turn, -1 to 1
    Yw, P = np.radians(15) * yaw, np.radians(7) * pitch; im = turned(pack(stone(yaw, pitch), A), Yw, P, 0); wall = pack(np.ones((H, W, 3)) * (104, 56, 12), LA)
    im.alpha_composite(turned(pack(np.zeros((H, W, 3)), nd.gaussian_filter(LA, 5) * .55), Yw, P, 0))
    for z in range(3, 21, 3): im.alpha_composite(turned(wall, Yw, P, z))
    im.alpha_composite(turned(pack(gold(face, yaw, pitch), LA), Yw, P, 22)); return im
STARS = [(98, 52, 62, .94, .18), (520, 92, 58, .05, .16), (150, 176, 44, .24, .17), (497, 178, 54, .36, .18), (330, 178, 40, .5, .17), (92, 316, 54, .62, .18), (548, 250, 44, .78, .17)] # x, y, size, when, for how long (parts of the loop)
def star(r, a):
    y, x = np.mgrid[-1:1:4 * r * 1j, -1:1:4 * r * 1j]; ax, ay, q = abs(x), abs(y), x * x + y * y
    v = np.exp(-(ax / .03) * (.25 + ay * 3)) * (1 - ay) ** 1.5 + np.exp(-(ay / .03) * (.25 + ax * 3)) * (1 - ax) ** 1.5 + .9 * np.exp(-q / .012) + .35 * np.exp(-q / .09) * (1 - np.clip(np.sqrt(q), 0, 1))
    o = np.zeros((*v.shape, 4), "u1"); o[..., :3] = 255, 250, 232; o[..., 3] = np.clip(v, 0, 1) * 255 * a; return Image.fromarray(o).resize((2 * r, 2 * r), Image.LANCZOS)
def moving(i):
    t = 2 * np.pi * i / F; im = frame(np.sin(t), np.sin(t + .9)).resize((W // 2, H // 2), Image.LANCZOS)
    for x, y, size, start, long in STARS:
        v = ((i / F - start) % 1) / long
        if 0 < v < 1: b = np.sin(v * np.pi) ** 1.4; r = max(4, int(size * (.45 + .55 * b))); s = Image.new("RGBA", im.size); s.paste(star(r, b).rotate(35 * (v - .5), Image.BICUBIC), (x - r, y - r)); im.alpha_composite(s)
    return im
if __name__ == "__main__":
    to = os.path.dirname(os.path.abspath(__file__)) + "/../../../site/brand/hubs/games/"
    Image.fromarray(pack(face, A)).resize((W // 2, H // 2), Image.LANCZOS).save(to + "capitalism.webp", quality=92, method=6)
    from multiprocessing import Pool
    with Pool(3) as p: out = p.map(moving, range(F))
    f = to + "fx/capitalism-moving.webp"; out[0].save(f, save_all=True, append_images=out[1:], duration=SECONDS * 1000 // F, loop=0, quality=58, method=4); print(F, "frames", os.path.getsize(f) // 1024, "KB")
