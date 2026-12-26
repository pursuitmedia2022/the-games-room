# The King's Bathwater (Kings Cup, Kevin's pick 2026-12-26): python paint.py <project files>/concepts/kings-cup  -> site/brand/kings-cup/bath-*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in src: bath-bare = the bathroom with no cards on the floor, bath-wide = the same room carried on past its
# edges; kbath = the King (tools/profile-chips/cast.js). footer/src = the little gold bath, the foam, the marble and the rail along the bottom.
# Needs opencv-python-headless and pillow. Places are in stage units, 1600 x 900 (lib/bathstage.js); the painting sits 118 units up the stage.
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/kings-cup/")
K = 1.28                                       # pixels a unit
LEFT, TOP, WIDE, HIGH = 560, 310, 2580, 1530   # the room runs this far past the painting

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def rgb(i): return Image.fromarray(cv2.cvtColor(np.clip(i, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))
bare, wide = cv2.imread(D + "/src/bath-bare.png"), cv2.imread(D + "/src/bath-wide.png")

# line the wide room up with the painting, then lay the painting over it
s = cv2.SIFT_create(8000); g = lambda i: cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)
(a, da), (b, db) = s.detectAndCompute(g(wide), None), s.detectAndCompute(g(bare), None)
m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=5)
print("lined up on", int(ok.sum()), "of", len(m), "details", M.round(3).tolist())
W, H = round(WIDE * K), round(HIGH * K); A = np.float32([[1, 0, round(LEFT * K)], [0, 1, round(TOP * K)], [0, 0, 1]])
room = cv2.warpAffine(wide, (A @ np.vstack([M, [0, 0, 1]]))[:2], (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
x, y, h, w = round(LEFT * K), round(TOP * K), *bare.shape[:2]

# cut the bath out of the painting. Points are pixels of the painting's middle, from 240, 260.
P = lambda pts, k=1: np.int32([[(px + 240) * k, (py + 260) * k] for px, py in pts])
half = cv2.resize(bare, (w // 2, h // 2), interpolation=cv2.INTER_AREA); m = np.full(half.shape[:2], cv2.GC_BGD, np.uint8)
cv2.fillPoly(m, [P([(20, 120), (60, 75), (160, 40), (290, 20), (420, 10), (480, 55), (640, 85), (780, 45), (880, 60), (1000, 60), (1110, 110), (1120, 230), (1070, 370), (900, 470), (700, 510), (690, 530), (780, 560), (840, 600), (840, 660), (700, 700), (440, 700), (310, 650), (310, 590), (400, 550), (460, 540), (450, 500), (250, 440), (100, 360), (40, 250)], .5)], cv2.GC_PR_FGD)
cv2.fillPoly(m, [P([(80, 180), (200, 100), (420, 80), (780, 100), (1050, 140), (1060, 200), (980, 350), (850, 430), (660, 480), (640, 560), (780, 620), (700, 665), (450, 665), (350, 620), (470, 560), (500, 490), (300, 430), (130, 320)], .5)], cv2.GC_FGD)
cv2.ellipse(m, ((573 + 240) // 2, (613 + 260) // 2), (124, 36), 0, 0, 360, cv2.GC_FGD, -1)
cv2.grabCut(half, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
_, l, st, _ = cv2.connectedComponentsWithStats((m & 1).astype(np.uint8)); cut = np.where(l == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
cut = np.clip((cv2.GaussianBlur(cv2.resize(cut, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 2).astype(float) - 90) * 1.8, 0, 255)

# the sharp bath goes back into the wide room, which is the same room but painted smaller
soft = cv2.GaussianBlur(cv2.dilate(cut.astype(np.uint8), np.ones((25, 25), np.uint8)), (0, 0), 7)[..., None] / 255
part = room[y:y + h, x:x + w]; room[y:y + h, x:x + w] = (part * (1 - soft) + bare * soft).astype(np.uint8)
save(rgb(room), "bath-room", 82)

def piece(alpha, n):
    """A cut-out, and where it goes on the stage (for css/bathstage.css)."""
    i = rgb(bare).convert("RGBA"); i.putalpha(Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8))); b = i.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox()
    print("  left %.1f top %.1f width %.1f height %.1f" % (b[0] / K, b[1] / K - 118, (b[2] - b[0]) / K, (b[3] - b[1]) / K)); save(i.crop(b), n, 88)
piece(cut, "bath-tub")
front = np.zeros((h, w), np.uint8); cv2.fillPoly(front, [P([(330, 200), (385, 180), (430, 166), (475, 176), (515, 192), (560, 190), (605, 194), (640, 174), (690, 171), (740, 190), (790, 180), (800, 330), (330, 330)])], 255)
piece(cut * (cv2.GaussianBlur(front, (0, 0), 3) / 255.), "bath-front")
water = np.zeros((h, w), np.uint8); cv2.fillPoly(water, [P([(362, 150), (400, 139), (440, 131), (600, 123), (700, 123), (870, 142), (880, 152), (840, 160), (780, 180), (745, 190), (700, 172), (640, 175), (600, 195), (560, 188), (520, 190), (470, 178), (440, 168), (400, 165)])], 255)
piece(cv2.GaussianBlur(water, (0, 0), 4), "bath-water")

save(rgb(wide[:, 1290:1938]).resize((900, 1600), Image.LANCZOS), "bath-phone", 80)
def small(f, n, wd, q=88): i = Image.open(D + f).convert("RGBA"); i = i.crop(i.getchannel("A").point(lambda v: 255 * (v > 12)).getbbox()); save(i.resize((wd, round(wd * i.height / i.width)), Image.LANCZOS), n, q)
small("/src/kbath.png", "bath-king", 440); small("/footer/src/tub.png", "bath-little", 380); small("/footer/src/rail.png", "bath-rail", 1600); small("/footer/src/marble.png", "bath-marble", 1600, 82)
foam = Image.open(D + "/footer/src/foam.png").convert("RGBA") # three heaps of it, for the bath to fill up with
for n, (l, r) in enumerate(((0, 560), (960, 1480), (1480, 2002))): i = foam.crop((l, 0, r, foam.height)); a = np.array(i).astype(np.float32); u = np.arange(a.shape[1]); a[..., 3] *= np.clip(np.minimum(u / (1 if l == 0 else 60), (len(u) - u) / (1 if r == 2002 else 60)), 0, 1); a[..., 1] *= .955; a[..., 2] *= .945; i = Image.fromarray(a.astype(np.uint8)); save(i.crop(i.getbbox()), f"bath-foam{n}", 86)
