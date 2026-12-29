"""Packs the painted islands of Snakes Alive!'s cut scenes (lib/junglescene.js) into site/brand/double-bill/isle/.
Run: python3 islepack.py <art-scenes/src folder with all/ and hd/> <close-ups/src/render folder with the monkey>  (both in project files, concepts/double-bill/)
Each painting is 2048 x 1360; the game's places and sizes are in those pixels. The moving things are cut out of all/sheet1.png and all/sheet2.png."""
import os, sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
S, M = sys.argv[1:3]; OUT = "site/brand/double-bill/isle/"; os.makedirs(OUT, exist_ok=True); W, H = 2048, 1360
ramp = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); y, x = np.mgrid[0:H, 0:W].astype(np.float32)
def put(im, name, size=None, q=90): (im.resize(size, Image.LANCZOS) if size else im).save(OUT + name + ".webp", quality=q, method=6, alpha_quality=95); print(name, size or im.size, os.path.getsize(OUT + name + ".webp") // 1024, "KB")
def clean(im):  # specks left in the air
    a = np.asarray(im).copy(); l, n = ndimage.label(a[..., 3] > 20); big = ndimage.sum(np.ones(l.shape), l, range(1, n + 1)); no = np.isin(l, [i + 1 for i, s in enumerate(big) if s < 400]); a[..., 3][no] = 0; a[..., 3][(l == 0) & (a[..., 3] < 6)] = 0; return a.astype(np.float32)
def isle(a, name): put(Image.fromarray(np.clip(a, 0, 255).astype("uint8")), name, (1664, 1105))
ONLY = sys.argv[3:]  # "cut" = just the moving things
if "cut" in ONLY: isle = lambda *a: None
for n in [] if "cut" in ONLY else ["boulder", "trap", "darts", "web", "room", "wall", "skull", "mask", "idol", "swing", "climb", "log", "falls", "raft", "stairs", "rain", "canopy"]:
    a = clean(Image.open(f"{S}/all/{n}.png").convert("RGBA"))
    if n == "swing": a[..., 3] *= ramp(y + 14 * np.sin(x / 47), 0, 95) * (1 - ramp(y + 16 * np.sin(x / 70), 1255, 1350))  # the tree and the river ran out of the picture
    if n in ("falls", "raft"): a[..., 3] *= 1 - ramp(y, 1290, 1352)
    isle(a, n)
for n in ["bridge", "snake", "sand", "cave", "camp", "cart"]:
    big = Image.open(f"{S}/hd/{n}.png").convert("RGBA"); a = clean(big.resize((W, H), Image.LANCZOS))
    if n == "bridge":
        a[..., 3] *= 1 - ramp(y + 50 * np.sin(x / 170) + 24 * np.sin(x / 61), 1020, 1235); isle(a, n)
        # two planks give way: what is behind them is made of the trees above the bridge, upside down, running into the water below it
        l, r, t, b = 948, 1168, 657, 752; gap = a[t:b, l:r].copy(); up = a[2 * t - b:t, l:r][::-1].copy(); post = slice(1066 - l, 1100 - l); up[:, post] = up[:, 1104 - l:1138 - l][:, ::-1]; k = ramp(np.arange(b - t), 55, b - t)[:, None, None]; low = a[b:b + b - t, l:r][::-1]; fill = up * (1 - k) + low * k; fill[..., 3] = 255
        e = np.minimum(ramp(np.arange(r - l), 0, 5), 1 - ramp(np.arange(r - l), r - l - 6, r - l - 1))[None, :] * ramp(np.arange(b - t), 0, 6)[:, None]; fill[..., 3] *= e; put(Image.fromarray(np.clip(fill, 0, 255).astype("uint8")), "p-gap")
        for i, (p, q) in enumerate([(951, 1056), (1058, 1166)]): c = Image.fromarray(np.clip(a[t:b - 2, p:q], 0, 255).astype("uint8")); m = Image.new("L", c.size, 0); ImageDraw.Draw(m).polygon([(6, 4), (c.width - 7, 4), (c.width - 2, c.height - 30), (c.width - 3, c.height - 4), (3, c.height - 4), (2, c.height - 30)], fill=255); c.putalpha(m.filter(ImageFilter.GaussianBlur(1))); put(c, f"p-plank{i + 1}")
        continue
    if n == "sand": a[..., 3] *= ramp(y, 0, 170)
    if n == "snake":
        warm = lambda q: np.dstack([np.clip(q[..., :3] * [1.05, .97, .80] + [4, 2, 0], 0, 255), q[..., 3]]); a = warm(a); f = big.width / W
        P = [(953, 665), (954, 600), (951, 560), (944, 530), (931, 505), (919, 480), (904, 455), (880, 432), (858, 408), (834, 384), (808, 358), (785, 328), (762, 298), (744, 264), (730, 233), (721, 200), (723, 168), (734, 136), (752, 110), (778, 92), (808, 78), (842, 66), (860, 55), (870, 42), (890, 29), (915, 25), (950, 27), (977, 28), (990, 12), (1013, 1), (1037, 1), (1059, 10), (1073, 22), (1097, 25), (1120, 34), (1145, 27), (1173, 26), (1197, 42), (1204, 70), (1203, 83), (1228, 90), (1266, 111), (1296, 137), (1319, 167), (1333, 204), (1328, 242), (1315, 279), (1296, 311), (1268, 341), (1238, 368), (1211, 396), (1188, 416), (1165, 442), (1148, 466), (1135, 491), (1131, 520), (1134, 560), (1141, 610), (1147, 660), (1146, 674), (1100, 663), (1050, 653), (1000, 656)]
        m = Image.new("L", big.size, 0); ImageDraw.Draw(m).polygon([(p * f, q * f) for p, q in P], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.4)); h = warm(np.asarray(big).astype(np.float32)); h[..., 3] *= np.asarray(m) / 255.; box = tuple(int(v * f) for v in (710, 0, 1350, 680)); put(Image.fromarray(h.astype("uint8")).crop(box), "p-cobra", (800, 850))
        m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(P, fill=255); hole = np.asarray(m.filter(ImageFilter.MaxFilter(5))) > 0; a[..., 3][hole & (y < 445)] = 0; low = hole & (y >= 445); rgb = cv2.inpaint(np.ascontiguousarray(a[..., :3].astype("uint8")), low.astype("uint8") * 255, 7, cv2.INPAINT_TELEA).astype(np.float32); a[..., :3] = np.where(low[..., None], rgb * .45, a[..., :3]); pass
    isle(a, n)
def cut(sheet, x0, y0, x1, y1, name, wide, soft=0):
    a = clean(Image.open(f"{S}/all/{sheet}.png").convert("RGBA"))[y0:y1, x0:x1].copy(); l, n = ndimage.label(a[..., 3] > 0); a[..., 3][l != 1 + int(np.argmax(ndimage.sum(a[..., 3], l, range(1, n + 1))))] = 0; q = a[..., 3] > 20; r, c = np.where(q.any(1))[0], np.where(q.any(0))[0]; a = a[r[0]:r[-1] + 1, c[0]:c[-1] + 1]
    if soft: a[..., 3] *= (1 - ramp(np.arange(a.shape[0]), a.shape[0] - soft, a.shape[0] - 1))[:, None]
    put(Image.fromarray(a.astype("uint8")), name, (wide, round(wide * a.shape[0] / a.shape[1])))
cut("sheet1", 0, 0, 640, 680, "p-boulder", 480); cut("sheet1", 700, 0, 1290, 680, "p-skull", 330); cut("sheet1", 1320, 0, W, 680, "p-mask", 420); cut("sheet1", 0, 680, 560, H, "p-idol", 280); cut("sheet1", 560, 680, 1440, H, "p-spider", 520); cut("sheet1", 1375, 680, W, H, "p-dart", 300)
cut("sheet2", 340, 0, 1010, 600, "p-open", 620, 26); cut("sheet2", 1030, 0, 1700, 600, "p-shut", 620, 26); cut("sheet2", 150, 600, 650, H, "p-spikes", 330); cut("sheet2", 800, 600, 1250, H, "p-slab", 340); cut("sheet2", 1400, 600, 1920, H, "p-swing", 340)
for a, b in [("monkey", "p-monkey"), ("monkey1", "p-laugh")]: im = Image.open(f"{M}/{a}.png").convert("RGBA"); put(im, b, (440, round(440 * im.height / im.width)))
