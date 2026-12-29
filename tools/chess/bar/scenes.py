"""Chess, Night Bar: the pictures for the six scenes when a piece is taken (lib/barclash.js), into site/brand/chess/bar/s/. Run after paint.py.
Usage: python tools/chess/bar/scenes.py <project files concepts/chess/poster/src>. bgsmash.png, bgglass.png and props.png are painted; the other four rooms are drawn here.
Every room comes twice: -w for a red attacker, -b for a teal one (red and teal change places). Prints CUT for barclash.js."""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src = sys.argv[1]; bar = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/chess/bar"); out = f"{bar}/s"; os.makedirs(out, exist_ok=True)
W, H = 1600, 900; rng = np.random.default_rng(11); yy, xx = np.mgrid[0:H, 0:W].astype(float)
RED, TEAL, GOLD, CREAM, INK = [np.array(c, float) for c in ((200, 40, 26), (24, 98, 110), (214, 160, 76), (243, 222, 172), (11, 12, 14))]
def grain(h, w, s=.8): g = np.asarray(Image.fromarray(((rng.normal(0, 1, (h, w)) + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(float); return (g - g.mean()) / g.std()
def save(a, name, q=84): Image.fromarray(np.asarray(a).clip(0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", quality=q, method=6)
def smooth(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def swap(im):  # red and teal change places, gold and cream stay
    hsv = np.asarray(im.convert("RGB").convert("HSV")).astype(float); h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255; rgb = np.asarray(im.convert("RGB")).astype(float)
    near = lambda c, w: 1 - smooth(np.abs((h - c + 180) % 360 - 180), w * .55, w); r, t = near(2, 30) * smooth(s, .3, .6), near(192, 45) * smooth(s, .2, .45)
    lum = rgb.max(-1, keepdims=True) / 255; a = rgb * (1 - r[..., None] - t[..., None]) + r[..., None] * lum ** 1.1 * np.array([30, 128, 142]) + t[..., None] * np.minimum(1, lum * 1.55) * np.array([205, 40, 27]); return a

for name in ("bgsmash", "bgglass"):
    im = Image.open(f"{src}/{name}.png").convert("RGB").resize((W, H), Image.LANCZOS); a = np.asarray(im).astype(float); b = swap(im)
    red_first = name == "bgsmash"  # painted with a red attacker; the glass one with a teal attacker
    short = "smash" if red_first else "glass"; save(a, f"{short}-{'w' if red_first else 'b'}"); save(b, f"{short}-{'b' if red_first else 'w'}")
    if not red_first:  # the near side of the glass, to lie over whoever is in the drink
        m = Image.new("L", (W, H)); d = ImageDraw.Draw(m); k = .8; d.polygon([(x * k, y * k) for x, y in ((928, 292), (1000, 318), (1180, 342), (1360, 348), (1540, 342), (1720, 318), (1788, 292), (1410, 676), (1310, 676))], fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(1))) / 255
        for s, p in (("b", a), ("w", b)): lum = p.max(-1) / 255; al = m * np.clip(.34 + .75 * smooth(lum, .55, .9), 0, 1); x0, x1, y0, y1 = 740, 1434, 226, 548; save(np.dstack([p, al * 255])[y0:y1, x0:x1], f"front-{s}")

# ---- the drawn rooms: flat airbrushed planes
class Room:
    def __init__(s, base=INK): s.a = np.ones((H, W, 3)) * base; s.n = rng.random((H, W))
    def mask(s, poly): m = Image.new("L", (W * 2, H * 2)); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in poly], fill=255); return np.asarray(m.resize((W, H), Image.LANCZOS)) / 255
    def lay(s, m, col, frm, to, lo, hi, op=1):  # shaded from frm (lo) to to (hi), breaking up into dots
        d = np.array(to, float) - frm; t = np.clip(((xx - frm[0]) * d[0] + (yy - frm[1]) * d[1]) / (d @ d), 0, 1); v = lo + (hi - lo) * np.clip(t + (s.n - .5) * .3 * (t > 0) * (t < 1), 0, 1)
        c = np.where(v[..., None] > 1, col + (CREAM - col) * (v[..., None] - 1), INK + (col - INK) * v[..., None]); k = (m * op)[..., None]; s.a = s.a * (1 - k) + c * k
    def plane(s, poly, *r, **k): s.lay(s.mask(poly), *r, **k)
    def disc(s, x, y, r): return np.clip(r - np.hypot(xx - x, yy - y) + .5, 0, 1)
    def moon(s, x, y, r): s.lay(s.disc(x, y, r) * (1 - s.disc(x - r * .42, y - r * .18, r * .92)), GOLD, (x, y - r), (x, y + r), 1.35, .95)
    def bar(s, y0, y1): s.plane([(0, y0), (W, y1), (W, H), (0, H)], np.array([30, 27, 25.]), (0, y0), (0, H), 1, .2); s.plane([(0, y0 - 1.5), (W, y1 - 1.5), (W, y1 + 1.5), (0, y0 + 1.5)], GOLD, (0, 0), (W, 0), 1.3, .8)
    def done(s, name): g = grain(H, W)[..., None]; save(s.a * (1 + .055 * g) + g * 1.2, name)
def lemon(r, size):  # a slice of lemon
    n = size; y, x = np.mgrid[0:n, 0:n] - n / 2 + .5; d = np.hypot(x, y) / (n / 2); q = (np.arctan2(y, x) / (2 * np.pi) * 9) % 1; edge = np.minimum(q, 1 - q) * d * 2.2
    peel, pith = np.array([226, 158, 40.]), np.array([250, 234, 190.]); seg = np.array([240, 190, 78.]) * (.84 + .16 * (q > .5))[..., None] * (1 + .08 * np.clip(d, 0, 1))[..., None]
    c = np.where((d > .9)[..., None], peel, pith); m = smooth(edge, .10, .15) * (1 - smooth(d, .80, .82)) * smooth(d, .1, .14); c = c * (1 - m[..., None]) + seg * m[..., None]; return c, np.clip((1 - d) * n / 2 + .5, 0, 1)
for side, A, V in (("w", RED, TEAL), ("b", TEAL, RED)):
    r = Room()  # Pawn: a dark wall, the lamp is its own layer
    r.plane([(0, 0), (560, 0), (240, 690), (0, 690)], A, (300, 0), (60, 690), .5, .12); r.plane([(560, 0), (900, 0), (330, 690), (240, 690)], GOLD, (700, 0), (300, 690), .26, .05); r.plane([(1330, 0), (1600, 0), (1600, 690), (1180, 690)], V, (1500, 0), (1300, 690), .5, .1); r.bar(690, 690); r.done(f"dark-{side}")
    r = Room()  # Bishop: everything runs down the diagonal, a slice of lemon for a moon
    r.plane([(0, 0), (330, 0), (1600, 760), (1600, 900), (1200, 900), (0, 190)], A, (0, 0), (1500, 800), 1.05, .2); r.plane([(0, 190), (1200, 900), (820, 900), (0, 420)], GOLD, (0, 250), (1000, 900), 1.0, .2); r.plane([(330, 0), (560, 0), (1600, 610), (1600, 760)], CREAM, (400, 0), (1500, 700), .92, .12); r.plane([(0, 420), (820, 900), (0, 900)], A, (0, 420), (420, 900), .42, .1)
    c, al = lemon(0, 720); k = np.zeros((H, W)); lay = np.zeros((H, W, 3)); X, Y = 700, 10; k[Y:Y + 720, X:X + 720] = al; lay[Y:Y + 720, X:X + 720] = c; sh = 1.0 - .5 * np.clip(((xx - X) + (yy - Y)) / 1440 + (r.n - .5) * .12, 0, 1); r.a = r.a * (1 - k[..., None]) + lay * sh[..., None] * k[..., None]
    r.bar(735, 770); r.done(f"slice-{side}")
    r = Room()  # Queen: a fan of light behind the bar
    O = (980, 900); R = 1500; n = 15; cols = [A, INK, GOLD, INK, V, INK]
    for i in range(n): p, q = np.pi * (i / n), np.pi * ((i + 1) / n); r.plane([O, (O[0] - R * np.cos(p), O[1] - R * np.sin(p)), (O[0] - R * np.cos(q), O[1] - R * np.sin(q))], cols[i % 6] if i % 6 % 2 == 0 else np.array([26, 23, 22.]), O, (O[0] - 900 * np.cos((p + q) / 2), O[1] - 900 * np.sin((p + q) / 2)), .95, .2)
    r.lay(r.disc(980, 760, 330), INK, O, (O[0], 400), 1, 1); r.lay(r.disc(980, 760, 345) - r.disc(980, 760, 338), GOLD, (640, 0), (1320, 0), 1.2, .7); r.bar(740, 740); r.done(f"fan-{side}")
    r = Room()  # King: straight down a shaft of light
    r.plane([(0, 0), (360, 0), (130, 740), (0, 740)], A, (0, 0), (100, 740), .95, .2); r.plane([(360, 0), (560, 0), (330, 740), (130, 740)], INK, (0, 0), (0, 740), 1, 1); r.plane([(1240, 0), (1600, 0), (1600, 740), (1470, 740)], V, (1600, 0), (1500, 740), .95, .2)
    r.plane([(640, 0), (960, 0), (1240, 760), (360, 760)], GOLD, (800, 0), (800, 760), 1.0, .3); r.plane([(730, 0), (870, 0), (1010, 760), (590, 760)], CREAM, (800, 0), (800, 760), 1.0, .5); r.moon(1330, 170, 74); r.bar(740, 740)
    e = np.clip((1 - np.hypot((xx - 800) / 440, (yy - 765) / 62)) * 40, 0, 1); r.lay(e, GOLD, (800, 700), (800, 830), 1.15, .7); r.done(f"shaft-{side}")
r = Room(); m = r.mask([(170, 640), (1600, -330), (1600, 690), (1000, 690), (170, 672)]); t = np.clip((xx - 170) / 1500 + (r.n - .5) * .16, 0, 1); al = m * (.98 - .28 * t); col = CREAM * (1 - t[..., None] * .55) + GOLD * t[..., None] * .55; g = grain(H, W)[..., None]
save(np.dstack([col * (1 + .05 * g), al * 255]), "lamp")

# ---- props
men = {f"{s}{p}": Image.open(f"{bar}/{s}{p}.webp").convert("RGBA") for s in "wb" for p in "PRNBQK"}
al = np.asarray(men["wK"])[..., 3] / 255; hh, ww = al.shape; y = np.mgrid[0:hh, 0:ww][0] / hh; save(np.dstack([np.ones((hh, ww, 3)) * (13, 11, 12), al * (.96 - .1 * y) * 255]), "shadow")
pr = Image.open(f"{src}/props.png").convert("RGBA"); a = np.asarray(pr).copy(); a[..., 3][a[..., 3] < 12] = 0; K = 2048 / 2000; box = {}
def cut(name, x0, y0, x1, y1, tall):  # in a 2000 x 1125 picture
    c = Image.fromarray(a[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)]); c = c.crop(Image.fromarray(((np.asarray(c)[..., 3] > 40) * 255).astype(np.uint8)).getbbox()); f = tall / c.height; c = c.resize((round(c.width * f), tall), Image.LANCZOS); box[name] = round(c.width / c.height, 3); return c
for name, b in (("full", (740, 40, 1260, 560, 400)), ("olive", (1420, 170, 1840, 500, 130)), ("empty", (120, 585, 620, 1100, 400)), ("splash", (690, 575, 1310, 1115, 420))): save(cut(name, *b), name, 88)
sh = cut("shaker", 200, 5, 520, 560, 540); j = round(540 * (757 - 587) / (1111 - 587)); save(sh.crop((0, 0, sh.width, j)), "lid", 88); save(sh.crop((0, j, sh.width, 540)), "cup", 88); box["lidpart"] = round(j / 540, 3)
co = cut("coaster", 1340, 750, 1920, 980, 170); q = np.asarray(co).astype(float); lum = q[..., :3].max(-1); hy, wx = np.mgrid[0:q.shape[0], 0:q.shape[1]]; top = np.clip((1 - np.hypot((wx - q.shape[1] / 2) / (q.shape[1] * .46), (hy - q.shape[0] * .37) / (q.shape[0] * .325))) * 30, 0, 1) * (lum < 90)
for s, col in (("w", (196, 42, 28)), ("b", (31, 112, 122))): c = q.copy(); c[..., :3] = c[..., :3] * (1 - top[..., None]) + np.array(col) * (.72 + lum[..., None] / 110) * top[..., None]; save(c, f"mat-{s}", 88)
c, al = lemon(0, 260); save(np.dstack([c, al * 255]), "lemon", 88)
# where a slanting cut (down to the right) crosses each piece: the middle of the cut and its width, as parts of the picture's height
SL = .36; cuts = {}
for k, im in men.items():
    p = np.asarray(im)[..., 3] > 90; h, w = p.shape; at = .44 if k[1] not in "PR" else .5; x = np.arange(w); y = (at * h + (x - w / 2) * SL).astype(int); on = np.nonzero(p[np.clip(y, 0, h - 1), x] & (y >= 0) & (y < h))[0]; mid = x[np.argmin(np.abs(x - w / 2))]
    run = np.split(on, np.nonzero(np.diff(on) > 2)[0] + 1); s = max(run, key=len); cuts[k] = [round((s[0] + s[-1]) / 2 / h, 3), round((s[-1] - s[0]) / h, 3), at]
print("PROP", json.dumps(box)); print("CUT", json.dumps(cuts)); print(sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out)) // 1024, "KB")
