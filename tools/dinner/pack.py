"""Dinner with the Enemy's pictures for the game: the sets, the snow, the guests and the small things, cut down to the size they are shown at on a
1920 x 1080 stage, in site/brand/dinner/. Where each piece goes on the stage is printed at the end and lives in site/js/lib/dinnerstage.js.
The sources are in the project files (concepts/inside-job/new-look/src): the guests are made by tools/profile-chips/dinner.js, the snow by snow/snow.py.
Usage: python3 tools/dinner/pack.py <src folder>"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageDraw

SRC = Path(sys.argv[1]); SITE = Path(__file__).resolve().parents[2] / "site"; OUT = SITE / "brand/dinner"; OUT.mkdir(exist_ok=True); AT = {}
op = lambda p: Image.open(SRC / p).convert("RGBA")
def save(im, name, q=84): im.save(OUT / f"{name}.webp", quality=q, alpha_quality=90, method=6)
def size(im, w): return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def cut(a, name):  # a picture as big as the stage: keep the part with something in it, and remember where that was
    box = a.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); save(a.crop(box), name); AT[name] = [box[0], box[1], box[2] - box[0], box[3] - box[1]]
def placed(im, k, x, y):
    W = Image.new("RGBA", (1920, 1080)); s = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); W.paste(s, (round(x), round(y))); return W
def masked(im, pts):  # smooth edges: drawn four times too big
    m = Image.new("L", (1920 * 2, 1080 * 2)); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in pts], fill=255); m = m.resize((1920, 1080), Image.LANCZOS)
    a = np.array(im); a[..., 3] = (a[..., 3] * (np.array(m) / 255.)).astype(np.uint8); return Image.fromarray(a)
def curve(*p): return [tuple(sum(c * q[i] for c, q in zip(((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3), p)) for i in (0, 1)) for t in np.linspace(0, 1, 16)]

# the table, without its painted chairs: they come as a loose picture, so five guests can sit in the middle just as well as eight
t = np.array(op("sets/tables.png")); chair = Image.fromarray(t[536:640, 876:1004])
m = Image.new("L", (128 * 4, 104 * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in [(4, 104), (1, 27), (4, 24), (12, 23), (20, 24), (30, 20), (42, 11), (54, 6), (62, 3), (71, 6), (82, 11), (94, 19), (104, 24), (116, 24), (121, 27), (119, 60), (118, 104)]], fill=255)
chair.putalpha(m.resize((128, 104), Image.LANCZOS)); save(chair, "chair", 88)
hole = np.zeros(t.shape[:2], np.uint8)
for i in range(8):
    x = [423, 577, 728, 882, 1035, 1188, 1341, 1500][i]; hole[532:628, x - 8:x + 130] = 255
wall = t[386:470, 668:856, :3]; tile = np.concatenate([wall, wall[:, ::-1]], 1); tile = np.concatenate([tile, tile[::-1]], 0); tile = np.tile(tile, (1, 6, 1))
soft = cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 5)[532:628]; soft[:, :][hole[532:628] == 0] *= .9
band = t[532:628, :, :3].astype(float); new = tile[:96, :2048].astype(float) * .92; solid = t[532:628, :, 3:] > 250
t[532:628, :, :3] = np.where(solid, band * (1 - soft[..., None]) + new * soft[..., None], band).astype(np.uint8)
t[532:624, :408] *= (t[532:624, :408, 3:] > 0) ; K, SX, SY = .72, 960 - 1024 * .72, 832 - 808 * .72; table = placed(Image.fromarray(t), K, SX, SY)
D = .98814; c = lambda x, y: (SX + (x / D - 6) * 2.048 * K, SY + (y / D - 682.3) * 2.048 * K)
cut(masked(table, [(0, 0), (1920, 0), (1920, 700), (1622, 700), (1622, 798)] + curve((1622, 798), (1645, 808), (1655, 850), (1700, 874)) + [(1700, 1000), (200, 1000), (200, 874)] + curve((200, 874), (262, 850), (270, 806), (318, 797)) + [(300, 700), (0, 700)]), "table")
cut(masked(table, [c(*p) for p in [(100, 1000), (118, 979), (890, 979), (900, 1000), (950, 1300), (20, 1300)]]), "table-front")

# the other sets, and the part of each that hides whoever stands behind it
def room(name, k, floor, m, front):
    x0, y0 = 960 - 1229 * k / 2, 850 - floor * k; im = placed(op(f"sets/{name}s.png"), k, x0, y0); cut(im, name)
    if front: cut(masked(im, [(x0 + x * m * k, y0 + y * m * k) for x, y in front]), name + "-front")
room("door", .9, 717, 1, None)
room("kitchen", .86, 714, 1.3656, [[255,388],[313,386],[318,355],[340,333],[361,327],[361,316],[373,316],[373,327],[396,335],[414,356],[418,386],[445,386],[449,355],[470,335],[492,327],[492,316],[505,316],[505,327],[527,335],[546,356],[550,386],[577,386],[581,355],[602,335],[621,327],[621,316],[634,316],[634,327],[656,335],[676,356],[682,386],[742,388],[742,412],[700,420],[712,526],[636,526],[645,446],[345,446],[350,526],[283,526],[296,420],[255,412]])
room("check", .84, 684, 1.229, [[340,430],[358,430],[356,418],[372,400],[366,370],[392,340],[440,340],[444,364],[400,368],[384,366],[390,400],[402,418],[414,408],[446,408],[450,425],[465,424],[474,408],[472,388],[494,388],[492,408],[500,424],[503,400],[577,398],[578,430],[596,430],[596,446],[582,448],[583,560],[558,560],[556,474],[378,474],[376,560],[352,560],[354,448],[340,446]])

# the snow. Every drift carries the light its set throws on it
Y, X = np.mgrid[740:920, 0:1920].astype(float); GLOW = {"door": [(960, 330, (255, 150, 50), .5)], "table": [(520, 260, (255, 170, 80), .3), (1400, 260, (255, 170, 80), .3)], "kitchen": [(640, 240, (255, 130, 40), .45)], "check": [(1400, 230, (255, 200, 110), .45), (640, 170, (255, 170, 80), .3)]}
for n in ["door", "table", "kitchen", "check", "pick"]:
    d = np.array(op(f"snow/d-{n}.png")).astype(float); a = d[..., 3:] / 255; ga = np.zeros((180, 1920)); gc = np.zeros((180, 1920, 3)) + (255, 160, 70)
    for x, w, col, o in GLOW.get(n, []):
        g = o * .75 * np.clip(1 - np.hypot((X - x) / w, (Y - 838) / 78), 0, 1); gc = np.where(g[..., None] > ga[..., None], col, gc); ga = np.maximum(ga, g)
    top = np.array(json.load(open(SRC / "snow/snow.json"))["bank"])[0]; ga *= np.clip((Y - top) / 3, 0, 1) * np.clip((900 - Y) / 20, 0, 1); ga = ga[..., None] * .5
    al = a + ga * (1 - a); rgb = (d[..., :3] * a + gc * ga * (1 - a)) / np.maximum(al, 1e-4); save(Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8)), f"snow-{n}")
foot = np.array(op("snow/foot.png")).astype(float); sh = np.clip((np.arange(300) - 144) / 26, 0, 1)[:, None, None] * .5; foot[..., :3] = foot[..., :3] * (1 - sh) + np.array([22, 3, 8]) * sh; save(Image.fromarray(foot.astype(np.uint8)), "foot", 86); rope = foot[96:].copy(); rope[:18, :, 3] *= np.linspace(0, 1, 18)[:, None]; save(Image.fromarray(rope.astype(np.uint8)), "rope", 86)  # the rope goes on top of the drifts
tex = np.array(op("snow/tex.png")).astype(float); tex[..., 3] *= np.array(op("snow/mask.png"))[..., 3].mean(1)[:, None] / 255; save(Image.fromarray(tex.astype(np.uint8)), "snow-grain")
bg = cv2.GaussianBlur(np.array(Image.open(SRC / "sets/bg.png").convert("RGB")), (0, 0), 1.8); Image.fromarray((bg * .85).astype(np.uint8)).resize((1600, 900), Image.LANCZOS).save(OUT / "sky.webp", quality=78, method=6)

# the guests: 480 wide, the middle of the chip at 240, 450 and its radius 120
for f in sorted((SRC / "faces").glob("*.png")): save(size(Image.open(f).convert("RGBA"), 480), f.stem)
# the two kinds of envelope, and one that doesn't say which it is
for n in ["plan", "order"]: save(size(op(f"sets/{n}.png"), 320), n, 88)
e = np.array(op("sets/plan.png")).astype(float); l = e[..., :3] @ [.3, .5, .2]; l = (l - l.min()) / (np.percentile(l[e[..., 3] > 200], 97) - l.min())
e[..., :3] = np.array([120, 84, 46]) * (1 - np.clip(l * 1.5, 0, 1))[..., None] * .35 + np.array([255, 236, 196]) * np.clip(.7 + l * .42, 0, 1)[..., None]; save(Image.fromarray(e.clip(0, 255).astype(np.uint8)), "sealed", 88)
if (SRC / "small").exists():
    for f in (SRC / "small").glob("*.webp"): save(Image.open(f).convert("RGBA"), f.stem, 88)
    r = np.array(Image.open(SRC / "small/sash-red.webp").convert("RGBA")).astype(int); red = (r[..., 0] > r[..., 1] * 3) & (r[..., 1] < 60); b = r.copy(); b[..., 0], b[..., 1], b[..., 2] = r[..., 2] * .9, r[..., 1] + r[..., 0] * .33, r[..., 0] * .95
    save(Image.fromarray(np.where(red[..., None], b, r).clip(0, 255).astype(np.uint8)), "sash-blue", 88)
tops = json.load(open(SRC / "snow/snow.json")); print(json.dumps(AT)); print(json.dumps({k: [round(868 - v) for v in tops[k][::5]] for k in ["door", "table", "kitchen", "check", "pick"]}).replace(" ", ""))
