"""Mine's Bigger, the logo: marble letters, a cobra and a striped pyramid (Kevin 2026-12-26: "i like the headdress one, but i think i want the headdress to be a pyramid").
Cuts the painting into the pieces that move (css/logofx.css, pyramidLogo in js/lib/logofx.js) and fills in what was hidden behind them.
usage: python3 tools/pyramid/logo.py <project files concepts/pyramid/redo/logos/src/9.png>
  -> site/brand/hubs/games/mines-bigger.webp (all of it) and site/brand/pyramid/logo/{base,cap,hood,head,word,gold}.webp"""
import os, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand"); OUT = SITE + "/pyramid/logo"; os.makedirs(OUT, exist_ok=True)
src = Image.open(sys.argv[1]).convert("RGBA"); W, H = src.size; px = np.array(src); px[px[..., 3] < 24] = 0; X0, Y0, X1, Y1 = 8, 2, 2044, 1340; K = 1000 / (X1 - X0)
def poly(pts, soft=1.2):
    m = Image.new("L", (W, H)); ImageDraw.Draw(m).polygon(pts, fill=255); return np.array(m.filter(ImageFilter.GaussianBlur(soft))).astype(np.float32) / 255
def grow(m, n): return cv2.dilate((m > .03).astype(np.uint8), np.ones((n, n), np.uint8))
def fill(rgb, hole):
    """paints over a hole from its edges, at a quarter of the size because none of it is ever quite in view"""
    s = cv2.resize(rgb, (W // 4, H // 4), interpolation=cv2.INTER_AREA); h = cv2.resize(hole, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST); s = cv2.resize(cv2.inpaint(s, cv2.dilate(h, np.ones((3, 3), np.uint8)), 6, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
    m = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2)[..., None]; return (rgb * (1 - m) + s * m).astype(np.uint8)
def piece(name, rgb, alpha, box=None, q=88, k=K):
    im = Image.fromarray(np.dstack([rgb, np.clip(alpha, 0, 255).astype(np.uint8)])); b = box or Image.fromarray((alpha > 6).astype(np.uint8) * 255).getbbox()
    im = im.crop(b); im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(f"{OUT}/{name}.webp", quality=q, method=4)
    print(f"{name}: left: {(b[0] - X0) / (X1 - X0) * 100:.2f}%; top: {(b[1] - Y0) / (Y1 - Y0) * 100:.2f}%; width: {(b[2] - b[0]) / (X1 - X0) * 100:.2f}%;")

COBRA = [(937, 548), (937, 510), (938, 480), (925, 452), (905, 425), (880, 398), (850, 365), (822, 335), (800, 300), (790, 265), (792, 240), (802, 215), (820, 198), (845, 189), (900, 187), (915, 173), (928, 163), (931, 150), (934, 135), (945, 128), (970, 124), (1040, 123), (1075, 126), (1092, 135), (1100, 150), (1103, 163), (1118, 175), (1133, 187), (1170, 187), (1198, 196), (1222, 214), (1236, 238), (1241, 262), (1236, 290), (1222, 320), (1195, 355), (1160, 392), (1125, 425), (1100, 455), (1092, 480), (1092, 505), (1097, 548)]
HEAD = [(934, 135), (945, 128), (970, 124), (1040, 123), (1075, 126), (1092, 135), (1100, 150), (1099, 165), (1092, 185), (1093, 205), (1080, 218), (1070, 232), (1058, 255), (1050, 278), (1040, 298), (1025, 305), (1018, 325), (1014, 325), (1010, 306), (995, 300), (985, 280), (972, 255), (960, 232), (948, 215), (940, 205), (941, 185), (933, 165), (931, 150)]
WORD = [(34, 825), (60, 809), (270, 794), (340, 804), (400, 841), (436, 898), (438, 853), (455, 841), (620, 833), (648, 853), (652, 921), (700, 869), (770, 839), (850, 829), (910, 839), (938, 839), (944, 883), (975, 923), (1030, 865), (1100, 835), (1180, 827), (1250, 841), (1292, 841), (1302, 865), (1312, 851), (1325, 839), (1560, 837), (1582, 819), (1600, 793), (1650, 789), (1850, 803), (1935, 851), (1984, 913), (1994, 953), (1980, 1003), (1930, 1055), (2004, 1161), (2047, 1263), (2047, 1299), (1975, 1343), (1828, 1305), (1795, 1305), (1700, 1281), (1620, 1267), (1600, 1247), (1310, 1243), (1302, 1219), (1200, 1247), (1130, 1243), (1050, 1217), (1000, 1183), (978, 1161), (984, 1195), (900, 1231), (820, 1247), (740, 1233), (690, 1203), (642, 1231), (430, 1261), (400, 1243), (300, 1287), (90, 1339), (48, 1333), (4, 1285)]
CAP = [(1021, -14), (850, 159), (1039, 108), (1212, 178)]
rgb, A = px[..., :3], px[..., 3].astype(np.float32); cobra, head, word, cap = poly(COBRA), poly(HEAD), poly(WORD), poly(CAP, .7)
yy, xx = np.mgrid[0:H, 0:W]

# the pyramid on its own: its stones go on behind the snake, and where the golden tip sits there is a flat top
solid = np.where((A > 200)[..., None], rgb, 0).astype(np.uint8); hole = grow(cobra, 9); under = fill(solid, hole | (A < 200).astype(np.uint8)); base = np.where((hole > 0)[..., None], under, rgb).astype(np.uint8)
side = (yy > 1.03 * np.abs(xx - 1021)); piece("base", base, np.where(hole > 0, np.where(side, 255, A), A) * (1 - cap), (X0, Y0, X1, Y1))
piece("cap", rgb, A * cap); piece("word", rgb, A * word)
body = fill(solid, grow(head, 9) | (A < 200).astype(np.uint8)); hood = np.where((grow(head, 9) > 0)[..., None], body, rgb).astype(np.uint8); ha = A * cobra; ha = np.where((head > .03) & (yy < 184), 0, ha)
B = Image.fromarray(((A * cobra) > 6).astype(np.uint8) * 255).getbbox(); piece("hood", hood, ha, B); piece("head", rgb, A * head, k=1) # it grows when it strikes
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV); gold = ((hsv[..., 0] > 14) & (hsv[..., 0] < 34) & (hsv[..., 1] > 90) & (hsv[..., 2] > 110)).astype(np.float32); gold = cv2.GaussianBlur(gold, (0, 0), 1.5) * (1 - grow(word, 5)) * (1 - grow(cobra, 9)) * (1 - grow(cap, 3))
piece("gold", np.clip(rgb.astype(np.float32) * 1.25 + 60, 0, 255).astype(np.uint8), A * gold, (X0, Y0, X1, Y1), 70)
whole = Image.fromarray(px).crop((X0, Y0, X1, Y1)); whole.resize((1000, round(whole.height * K)), Image.LANCZOS).save(f"{SITE}/hubs/games/mines-bigger.webp", quality=90, method=4); print("box", 1000, round(whole.height * K))
