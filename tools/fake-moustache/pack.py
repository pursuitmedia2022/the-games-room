"""Dinner with the Enemy (Kevin 2026-12-28): cuts the painted sheets in src/ into the game's pictures, site/brand/fake-moustache/*.webp.
The sheets were painted with gpt-image (flow iVU5EoKQAFdSI6NDoETc). Usage: python3 tools/fake-moustache/pack.py
Every face comes out in the same frame: 576 x 608, the middle of the chip at 288, 440 and 160 in radius, so looks swap without a jump."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

here = Path(__file__).parent; src = here / "src"; out = here.parent.parent / "site/brand/fake-moustache"; out.mkdir(parents=True, exist_ok=True)
IDS = ["brew", "buzz", "bruce", "rosie", "pierre", "maple", "morag", "norman"]
load = lambda n: Image.open(next(src.glob(n + ".*"))).convert("RGBA")
def save(im, n, q=86): im.save(out / f"{n}.webp", quality=q, alpha_quality=90, method=6)

# ---------- faces ----------
def blobs(im):
    """the eight characters: a box each, found on a small copy of the alpha"""
    al = np.array(im.getchannel("A")); rows = al[540:620, 660:900].sum(1); cut = 540 + int(rows.argmin()); al[cut - 4:cut + 4, 600:940] = 0  # the beaver all but touches the chip above him
    k = 4; a = np.array(Image.fromarray(al).resize((im.width // k, im.height // k), Image.BOX)) > 90
    seen = np.zeros(a.shape, int); boxes = []
    for y, x in zip(*np.nonzero(a)):
        if seen[y, x]: continue
        n = len(boxes) + 1; todo = [(y, x)]; seen[y, x] = n; ys, xs = [], []
        while todo:
            v, u = todo.pop(); ys.append(v); xs.append(u)
            for p, q in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                if 0 <= p < a.shape[0] and 0 <= q < a.shape[1] and a[p, q] and not seen[p, q]: seen[p, q] = n; todo.append((p, q))
        boxes.append((len(xs), n))
    big = [n for c, n in sorted(boxes, reverse=True)[:8]]
    masks = []
    for n in big:
        m = Image.fromarray(((seen == n) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3)).resize(im.size, Image.NEAREST); bb = m.getbbox(); masks.append((bb, m))
    masks.sort(key=lambda t: (t[0][3] > im.height * .7, t[0][0])); return masks

for look in ("idle", "ally", "wow", "nazi"):
    sheet = load(look)
    for who, (bb, m) in zip(IDS, blobs(sheet)):
        one = Image.new("RGBA", sheet.size); one.paste(sheet, (0, 0), m); a = np.array(one.getchannel("A")) > 128
        bottom = np.nonzero(a.any(1))[0][-1]; pts = []  # a circle through the chip's lower edge
        for d in range(30, 90, 3): c = np.nonzero(a[bottom - d])[0]; pts += [(c[0], bottom - d), (c[-1], bottom - d)]
        x, y = np.array(pts, float).T; A, B, C = np.linalg.lstsq(np.c_[x, y, np.ones(len(x))], x * x + y * y, rcond=None)[0]; cx, cy = A / 2, B / 2; r = (C + cx * cx + cy * cy) ** .5; k = 160 / r
        if (who, look) == ('buzz', 'ally'): r = 196; cx = 774; cy = bottom - r + 6; k = 160 / r  # his flaps hang down past the chip
        f = one.transform((576, 608), Image.AFFINE, (1 / k, 0, cx - 288 / k, 0, 1 / k, cy - 440 / k), Image.BICUBIC)
        print(look, who, round(cx), round(cy), round(r)); save(f, f"{who}-{look}")

L = load("leader"); L.thumbnail((560, 700), Image.LANCZOS); save(L, "leader")
# the grey cap, off Norman's head
f = Image.open(out / "norman-idle.webp"); bb = (150, 150, 450, 330)

# ---------- the hall: empty chairs, with the banners, portrait frame and cuckoo clock off the first painting ----------
W, H, PAD = 2048, 1152, 256
room = load("room").convert("RGB"); hall = load("hall").convert("RGB")
P = lambda pts: [(x / 1.5 + 440, y / 1.5) for x, y in pts]
fix = hall.crop([round(v) for v in (770 / 1.5 + 440, 690 / 1.5, 850 / 1.5 + 440, 745 / 1.5)]); hall.paste(fix, (round(655 / 1.5 + 440), round(701 / 1.5)))  # a chair knob in front of the frame
ban = hall.crop((455, 0, 670, 528)).transpose(Image.FLIP_LEFT_RIGHT); hall.paste(ban, (1378, 0))  # the right one had a beaver in front of it
things = [
    [(33, 0), (336, 0), (333, 668), (182, 780), (32, 664)], [(1417, 0), (1720, 0), (1721, 664), (1571, 780), (1420, 668)],
    [(452, 0), (1133, 0), (1150, 95), (1178, 290), (1208, 690), (1150, 706), (715, 748), (525, 764), (472, 340)],
    [(1322, 0), (1345, 4), (1494, 98), (1484, 124), (1450, 108), (1442, 200), (1424, 215), (1440, 345), (1440, 366), (1405, 398), (1337, 398), (1382, 470), (1376, 600), (1352, 610), (1334, 560), (1330, 470), (1318, 470), (1312, 560), (1290, 618), (1262, 590), (1258, 480), (1282, 440), (1278, 395), (1206, 366), (1206, 345), (1222, 335), (1212, 120), (1168, 130), (1158, 110)],
]
S, DY, MID = .92, -38, 1024
def place(im, fill): return im.transform((W, H), Image.AFFINE, (1 / S, 0, MID - MID / S - 0, 0, 1 / S, -DY / S), Image.BICUBIC, fillcolor=fill)
big = place(hall, (0, 0, 0)); base = room.copy()
for pts in things:
    m = Image.new("L", (W * 2, H * 2)); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in P(pts)], fill=255); m = place(m.resize((W, H), Image.LANCZOS), 0)
    sh = Image.new("L", (W, H)); sh.paste(m, (10, 14)); base.paste((14, 6, 4), (0, 0), sh.filter(ImageFilter.GaussianBlur(12)).point(lambda v: v * .62)); base.paste(big, (0, 0), m)
# the chairs' tops go in front of the banners' tips
def wide(im):
    o = Image.new(im.mode, (W + PAD * 2, im.height)); o.paste(im, (PAD, 0)); f = im.transpose(Image.FLIP_LEFT_RIGHT); o.paste(f.crop((W - PAD, 0, W, im.height)), (0, 0)); o.paste(f.crop((0, 0, PAD, im.height)), (W + PAD, 0)); return o
save(wide(base.crop((0, 0, W, 940))), "hall", 82)
ph = base.crop((512, 0, 1536, 900)).resize((683, 600), Image.LANCZOS); save(ph.filter(ImageFilter.GaussianBlur(3)), "phone", 70)

# ---------- the table: bare cloth, then the food between the guests ----------
T = load("table"); tab = Image.new("RGBA", (W, H)); front = 668
t = np.array(T).astype(float); rows = []
for y in range(front + 4):  # the bare cloth: every row's usual white, without the food
    px = t[y, 120:W - 120]; px = px[(px[:, 3] > 200) & (px[:, :3].min(1) > 165) & (np.ptp(px[:, :3], axis=1) < 42)]; rows.append([*np.median(px[:, :3], axis=0), 255] if len(px) > 90 else [0, 0, 0, 0])
first = next(i for i in range(570, front) if all(r[3] for r in rows[i:i + 20])); print("cloth from", first)
for i in range(first): rows[i] = rows[first] if i >= 588 else [0, 0, 0, 0]
first = 588
g = np.array(rows); ks = np.ones(9) / 9
for c in range(3): g[first:, c] = np.convolve(np.pad(g[first:, c], 4, mode="edge"), ks, "valid")
tab.paste(Image.fromarray(g.astype("uint8")[:, None, :], "RGBA").resize((W, front + 4)), (0, 0)); clo = T.crop((240, front, W - 240, 980)).resize((W, 980 - front), Image.BICUBIC); ramp = Image.new("L", (1, 980 - front)); [ramp.putpixel((0, i), min(255, i * 20)) for i in range(980 - front)]
under = tab.crop((0, front, W, front + 4)).resize((W, 980 - front)); under.paste(clo, (0, 0), ramp.resize(under.size)); tab.paste(under, (0, front))
def put(shape, cx, k, y1=front + 4, flip=False):
    """one dish, cut round its own outline (points read off a copy of the painting 1900 wide, from 380 down), so no neighbour's fork comes along"""
    pts = [(x * 2048 / 1900, y * 2048 / 1900 + 380) for x, y in shape]; xs = [x for x, _ in pts]; x0, x1 = max(0, int(min(xs)) - 12), int(max(xs)) + 12; y0 = max(0, int(min(y for _, y in pts)) - 12)
    im = T.crop((x0, y0, x1, y1)); m = Image.new("L", im.size); ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in pts], fill=255); m = m.filter(ImageFilter.GaussianBlur(3.5))
    lay = im.copy(); lay.putalpha(Image.fromarray(np.minimum(np.array(im.getchannel("A")), np.array(m))))
    if flip: lay = lay.transpose(Image.FLIP_LEFT_RIGHT)
    lay = lay.resize((round(lay.width * k), round(lay.height * k)), Image.LANCZOS); left = round(cx - lay.width / 2)
    if left < 0: lay = lay.crop((-left, 0, lay.width, lay.height)); left = 0
    tab.alpha_composite(lay, (left, y1 - lay.height))
DOME = [(294, 215), (298, 185), (325, 165), (345, 118), (403, 85), (406, 50), (434, 50), (437, 85), (490, 113), (508, 140), (512, 178), (546, 190), (546, 226), (500, 250), (340, 250)]
GRAPES = [(506, 135), (518, 85), (558, 68), (640, 66), (706, 105), (706, 145), (672, 190), (634, 200), (646, 215), (646, 236), (600, 243), (550, 237), (552, 215), (584, 190), (538, 180)]
JELLY = [(686, 165), (725, 150), (740, 100), (788, 75), (790, 48), (836, 48), (840, 75), (892, 110), (906, 150), (934, 165), (934, 186), (895, 210), (842, 214), (858, 232), (840, 243), (800, 243), (780, 235), (770, 222), (784, 213), (720, 208), (686, 186)]
PRETZEL = [(916, 200), (953, 165), (972, 125), (1030, 97), (1085, 108), (1120, 97), (1167, 122), (1174, 165), (1186, 186), (1206, 200), (1206, 222), (1160, 247), (960, 247)]
BUNS = [(1198, 215), (1226, 185), (1236, 160), (1260, 128), (1310, 120), (1348, 138), (1355, 165), (1394, 184), (1406, 212), (1370, 246), (1235, 246)]
SAUSAGES = [(1400, 205), (1420, 188), (1443, 163), (1500, 163), (1570, 166), (1607, 178), (1610, 215), (1560, 242), (1450, 242)]
CANDLE = [(-20, -340), (135, -340), (135, 118), (206, 138), (210, 200), (150, 212), (130, 222), (70, 226), (50, 240), (-20, 250)]
for shape, x, fl in zip([DOME, GRAPES, JELLY, PRETZEL, BUNS, SAUSAGES, DOME], [277, 530, 778, 1025, 1271, 1518, 1769], [0, 0, 0, 0, 0, 0, 1]): put(shape, x, .74, flip=bool(fl))
put(CANDLE, 88, .92); tab = tab.transpose(Image.FLIP_LEFT_RIGHT); put(CANDLE, 88, .92); tab = tab.transpose(Image.FLIP_LEFT_RIGHT)
r, g, b, al = tab.split(); tab = Image.merge('RGBA', [c.point(lambda v: min(255, round(v * 1.07))) for c in (r, g, b)] + [al])
save(wide(tab.crop((0, 300, W, 980))), "table", 86)

# ---------- small things ----------
for n, w in (("dome", 620), ("plan", 520), ("pretzel", 520), ("mug", 200), ("smash", 300), ("tache", 320)):
    im = load(n); bb = im.getbbox(); im = im.crop(bb)
    if n == "dome":  # the painting left a bit of its plate below it: only the biggest piece
        a = np.array(im.getchannel("A")).max(1) > 40; gap = np.nonzero(~a)[0]; gap = gap[gap > im.height * .5]; im = im.crop((0, 0, im.width, gap[0])) if len(gap) else im
    im.thumbnail((w, w), Image.LANCZOS); save(im, n); print(n, im.size)
    if n == "dome":  # the cover without its plate, for lifting off
        w4, h4 = im.width / 401, im.height / 261; m = Image.new("L", im.size); d = ImageDraw.Draw(m); d.rectangle((150 * w4, 0, 255 * w4, 90 * h4), fill=255)
        d.pieslice((52 * w4, 42 * h4, 352 * w4, 342 * h4), 180, 360, fill=255); d.ellipse((42 * w4, 146 * h4, 361 * w4, 233 * h4), fill=255); m = m.filter(ImageFilter.GaussianBlur(.8))
        lid = im.copy(); lid.putalpha(Image.fromarray(np.minimum(np.array(im.getchannel("A")), np.array(m)))); save(lid, "lid")
k = 1.024; sash = load("sash"); cut = lambda *b: sash.crop([round(v * k) for v in b])
for n, x in (("red", 413), ("ivory", 854), ("gold", 1302)):
    s = cut(x, 120, x + 283, 548); c = round(212 * k); o = Image.new("RGBA", (s.width, 315)); o.paste(s.crop((0, 0, s.width, c)).resize((s.width, 150), Image.LANCZOS), (0, 0)); o.paste(s.crop((0, c, s.width, s.height)).resize((s.width, 165), Image.LANCZOS), (0, 150)); save(o, "sash-" + n, 88)
hem = cut(97, 585, 1905, 718); hem.resize((1600, round(hem.height * 1600 / hem.width)), Image.LANCZOS).save(out / "fringe.webp", quality=88, method=6)
