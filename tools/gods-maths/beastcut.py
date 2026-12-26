"""Cuts the Classic Beast's seven heads out of its picture, so that each one can move by itself.
python beastcut.py <hydra/src folder> <out folder> [scale]   (the game: site/brand/gods, .6; prints the numbers lib/gods.js needs)
The outlines are drawn by hand, in the pixels of two zoomed crops (see ORIGIN); a head is only cut closely where a neck is behind it."""
import sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
S = float(sys.argv[3]) if len(sys.argv) > 3 else 1
KA, KB = 1.7 * 2000 / 2567, 1.7 * 2000 / 3022
ORIGIN = {"smug": (0, 280, 150, KA), "fury": (609, 730, 0, KA), "laugh": (1364, 1330, 110, KA), "terror": (0, 0, 520, KB), "sleepy": (495, 430, 690, KB), "cross": (979, 1140, 610, KB), "hungry": (1541, 1640, 540, KB)}
LINE = {
    "smug": [(512, 453), (500, 436), (476, 406), (457, 397), (447, 425), (437, 455), (415, 485), (390, 508), (355, 530), (315, 550), (270, 590), (205, 630), (100, 570), (20, 480), (0, 350), (60, 200), (160, 60), (260, 120), (330, 5), (460, 60), (480, 170), (560, 130), (600, 280), (560, 384), (530, 383), (512, 396), (508, 420)],
    "fury": [(775, 502), (790, 535), (815, 565), (840, 590), (860, 620), (872, 660), (880, 710), (885, 760), (890, 800), (905, 835), (930, 865), (960, 882), (990, 887), (1025, 882), (1060, 862), (1080, 835), (1090, 800), (1092, 750), (1098, 700), (1108, 660), (1122, 620), (1145, 595), (1180, 560), (1205, 520), (1215, 490), (1240, 560), (1255, 580), (1310, 505), (1355, 380), (1362, 200), (1300, 3), (1190, 3), (1050, 90), (960, 120), (820, 3), (700, 60), (636, 190), (612, 360), (660, 508), (742, 580)],
    "laugh": [(1400, 432), (1415, 420), (1432, 405), (1450, 412), (1465, 435), (1478, 480), (1490, 457), (1502, 438), (1524, 417), (1530, 435), (1545, 460), (1565, 490), (1580, 520), (1590, 570), (1592, 620), (1597, 660), (1612, 700), (1640, 735), (1685, 755), (1800, 700), (1820, 580), (1870, 625), (1998, 500), (1998, 360), (1960, 200), (1890, 120), (1780, 150), (1640, 140), (1500, 5), (1400, 170), (1366, 310)],
    "terror": [(440, 384), (428, 362), (412, 340), (394, 325), (394, 350), (398, 390), (405, 430), (419, 478), (415, 495), (395, 500), (360, 499), (320, 508), (290, 522), (262, 542), (235, 565), (205, 595), (120, 520), (0, 450), (0, 50), (90, 60), (160, 90), (205, 2), (300, 2), (340, 100), (420, 105), (480, 235)],
    "sleepy": [(803, 17), (820, 35), (828, 55), (815, 70), (790, 80), (755, 95), (735, 110), (720, 122), (700, 122), (692, 95), (660, 80), (640, 90), (610, 20), (560, 20), (522, 120), (530, 250), (508, 284), (530, 312), (540, 340), (537, 362), (540, 392), (560, 380), (578, 395), (588, 425), (612, 468), (640, 455), (690, 488), (712, 510), (730, 535), (745, 570), (756, 605), (772, 630), (795, 642), (820, 643), (850, 632), (872, 608), (884, 575), (886, 540), (880, 470), (880, 420), (885, 380), (895, 345), (893, 310), (905, 330), (927, 351), (922, 330), (923, 310), (932, 293), (950, 292), (968, 300), (950, 270), (941, 245), (940, 225), (950, 208), (967, 200), (935, 175), (920, 150), (913, 125), (920, 96), (882, 125), (855, 148), (840, 160), (829, 153), (843, 122), (857, 85), (855, 50), (835, 25)],
    "cross": [(1130, 16), (1110, 45), (1082, 80), (1075, 115), (1085, 155), (1105, 190), (1118, 210), (1112, 232), (1085, 205), (1060, 178), (1040, 153), (1042, 180), (1040, 210), (1028, 235), (1010, 255), (992, 273), (1010, 276), (1024, 290), (1018, 318), (1008, 340), (999, 357), (1020, 345), (1038, 347), (1044, 365), (1043, 394), (1066, 365), (1075, 410), (1095, 440), (1115, 465), (1135, 490), (1165, 512), (1200, 525), (1240, 526), (1290, 517), (1330, 512), (1355, 510), (1370, 505), (1390, 490), (1401, 468), (1410, 512), (1465, 485), (1480, 440), (1515, 408), (1530, 265), (1500, 240), (1535, 150), (1500, 90), (1480, 140), (1390, 183), (1365, 190), (1345, 179), (1330, 169), (1314, 160), (1308, 135), (1298, 114), (1285, 99), (1270, 91), (1262, 95), (1261, 125), (1256, 140), (1247, 145), (1238, 143), (1226, 126), (1213, 112), (1198, 107), (1203, 145), (1190, 142), (1160, 130), (1135, 105), (1128, 75), (1137, 45), (1137, 18)],
    "hungry": [(1555, 335), (1570, 325), (1590, 325), (1605, 362), (1615, 335), (1633, 315), (1637, 340), (1650, 365), (1668, 400), (1675, 450), (1680, 500), (1695, 540), (1720, 570), (1748, 580), (1748, 640), (1790, 720), (1840, 745), (1870, 600), (1900, 530), (1998, 430), (1998, 60), (1930, 80), (1850, 100), (1780, 2), (1680, 60), (1660, 130), (1580, 100), (1541, 230)],
}
im = np.array(Image.open(f"{SRC}/dragon.png").convert("RGBA")); H, W = im.shape[:2]


def smooth(p):
    """Chaikin's corner cutting, once: takes the corners off the hand-drawn line but keeps the tips."""
    return np.array([q for a, b in zip(p, np.roll(p, -1, 0)) for q in (a * .88 + b * .12, a * .12 + b * .88)])


def save(i, n):
    i.resize((round(i.width * S), round(i.height * S)), Image.LANCZOS).save(f"{OUT}/{n}.webp", quality=86, method=6)


info = {}
for n, line in LINE.items():
    ox, x0, y0, k = ORIGIN[n]
    p = smooth(np.array([(x0 + (x - ox) / k, y0 + y / k) for x, y in line], float))
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(p * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    m = cv2.GaussianBlur(m, (0, 0), 1.1)
    a = (im[..., 3].astype(np.uint16) * m // 255).astype(np.uint8)
    num, lab, st, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8))   # crumbs of the neighbours go
    if num > 1: a[(lab != 1 + st[1:, 4].argmax()) & (lab > 0)] = 0
    ys, xs = np.nonzero(a > 8); b = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    o = im.copy(); o[..., 3] = a
    save(Image.fromarray(o).crop(b), f"hy-{n}"); info[n] = b

# the necks on their own: the ends turn green and get a sticking plaster
nk = np.array(Image.open(f"{SRC}/necks.png").convert("RGBA")); r, g, bl = [nk[..., i].astype(int) for i in range(3)]
pink = cv2.morphologyEx(((r - g > 30) & (bl > 58) & (r > 140) & (nk[..., 3] > 100)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9)))
num, lab, st, mid = cv2.connectedComponentsWithStats(pink); ends = [i for i in range(1, num) if st[i, 4] > 3000]
cap = np.zeros(lab.shape, np.uint8)
for i in ends: cv2.fillConvexPoly(cap, cv2.convexHull(cv2.findContours((lab == i).astype(np.uint8), 0, 2)[0][0]), 255)
m = cv2.GaussianBlur(cv2.dilate(cap, np.ones((5, 5))), (0, 0), 1.5)[..., None] / 255.
light = (nk[..., :3].mean(2) / 175.)[..., None]; green = np.clip(np.array([92, 146, 62]) * light ** 1.5, 0, 255)
nk[..., :3] = (nk[..., :3] * (1 - m) + green * m).astype(np.uint8); body = Image.fromarray(nk)


def plaster(w=126, t=42):
    k = 4; i = Image.new("RGBA", (w * k, w * k)); 
    for turn in (0, 90):
        j = Image.new("RGBA", i.size); d = ImageDraw.Draw(j); y0, y1 = (w - t) * k // 2, (w + t) * k // 2
        d.rounded_rectangle((0, y0, w * k - 1, y1), t * k // 2, (238, 190, 140, 255), (190, 135, 88, 255), 6)
        d.rounded_rectangle((w * k * .33, y0 + 14, w * k * .67, y1 - 14), 24, (250, 218, 178, 255))
        for x in (.12, .2, .8, .88):
            for y in (-.22, .22): d.ellipse((w * k * x - 7, w * k * (.5 + y * t / w) - 7, w * k * x + 7, w * k * (.5 + y * t / w) + 7), fill=(176, 122, 78, 255))
        i.alpha_composite(j.rotate(turn))
    return i.resize((w, w), Image.LANCZOS)


root = {}
for i in ends:
    c = mid[i]; n = min(info, key=lambda n: np.hypot((info[n][0] + info[n][2]) / 2 - c[0], (info[n][1] + info[n][3]) / 2 - c[1])); root[n] = [round(float(v)) for v in c]
    a = 45 + (c[0] - 1024) / -40; q = plaster().rotate(a, Image.BICUBIC); sh = Image.new("RGBA", q.size, (20, 50, 20, 255)); sh.putalpha(q.getchannel("A").point(lambda v: v * 0.45).filter(ImageFilter.GaussianBlur(3)))
    p = (round(c[0] - q.width / 2), round(c[1] - q.height / 2)); body.alpha_composite(sh, (p[0] + 2, p[1] + 5)); body.alpha_composite(q, p)
save(body, "hy-body")
print({n: [*info[n], *root[n]] for n in info})
