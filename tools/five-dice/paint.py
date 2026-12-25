# Five Dice's pictures ("Wanted!", Kevin's pick 2026-12-25): python paint.py <folder with the painted originals> [folder of rendered dice]  -> site/brand/five-dice/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/five-dice/src: empty = the saloon, saloon2 = the same with the papers and
# dice on it, wide and tall = the saloon carried on past its edges, phone, poster = a blank sheet. The dice come from tools/game-looks/r3/rolls.js.
# Needs opencv-python-headless and pillow. Lined up the way Double Bill's are (tools/double-bill/paint.py). Places are in stage units, 1600 x 900 (css/fivedice.css).
import sys, os, glob
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/five-dice/")
K = 1.28                                      # pixels a unit
LEFT, TOP, WIDE, HIGH = 215, 180, 2030, 1260  # the scene runs this far past the stage

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")
def line_up(src, dst):
    s = cv2.SIFT_create(8000, contrastThreshold=.02); g = lambda i: cv2.createCLAHE(3).apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)) # it is a dark room: lift it first
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=5)
    print("lined up on", int(ok.sum()), "of", len(m), "details", M.round(3).tolist()); return M

room = read("empty")
W, H = round(WIDE * K), round(HIGH * K); out, have = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
def lay(img, M, feather):
    global out, have
    A = np.float32([[1, 0, round(LEFT * K)], [0, 1, round(TOP * K)], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]])
    pic = cv2.warpAffine(img, A[:2], (W, H), flags=cv2.INTER_LANCZOS4); a = cv2.warpAffine(np.ones(img.shape[:2], np.float32), A[:2], (W, H))
    a = cv2.erode((a > .99).astype(np.uint8), np.ones((5, 5), np.uint8), borderType=cv2.BORDER_CONSTANT, borderValue=1)
    edge = cv2.distanceTransform(a, cv2.DIST_L2, 5); a = np.where(have > 0, np.clip(edge / feather, 0, 1), a).astype(np.float32)
    out = out * (1 - a[..., None]) + pic * a[..., None]; have = np.maximum(have, a > 0)
lay(read("tall"), line_up(read("tall"), room), 1); lay(read("wide"), line_up(read("wide"), room), 60); lay(room, np.eye(3)[:2], 46)
small = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (W // 8, H // 8), interpolation=cv2.INTER_AREA); hole = cv2.dilate(cv2.resize((have == 0).astype(np.uint8), (W // 8, H // 8)), np.ones((3, 3), np.uint8))
fill = cv2.resize(cv2.GaussianBlur(cv2.inpaint(small, hole, 5, cv2.INPAINT_TELEA), (0, 0), 3), (W, H)); out = np.where(have[..., None] > 0, out, fill)
save(Image.fromarray(cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)), "saloon", 82)

# the score card's paper, cut out of the scene it was painted into: whatever is much lighter than the bare wall there
box = [round(v * K) for v in (1166, 96, 1566, 706)]; big = Image.open(D + "saloon2.png").convert("RGB").crop(box); bare = Image.open(D + "empty.png").convert("RGB").crop(box)
diff = (np.asarray(big, np.int16) - np.asarray(bare, np.int16)).max(2); m = (diff > 34).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
f = cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT); cv2.floodFill(f, None, (0, 0), 2); m = np.where(f[1:-1, 1:-1] == 2, 0, 255).astype(np.uint8)
card = big.copy(); card.putalpha(Image.fromarray(cv2.erode(m, np.ones((2, 2), np.uint8))).filter(ImageFilter.GaussianBlur(.7))); card = card.crop(card.getchannel("A").getbbox()); save(card, "card", 88)

# a poster: the blank sheet, in the card's colour, with a tack
p = Image.open(D + "poster.png").convert("RGBA"); p = p.crop(p.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox()); a = p.getchannel("A")
want, got = [np.asarray(i.convert("RGB"), np.float32)[np.asarray(i.getchannel("A")) > 250].mean(0) for i in (card, p)]
rgb = np.clip(np.asarray(p.convert("RGB"), np.float32) * (want / got) * 1.04, 0, 255).astype(np.uint8); p = Image.fromarray(rgb); p.putalpha(a); p = p.resize((480, 580), Image.LANCZOS)
t = Image.new("RGBA", (120, 120)); d = ImageDraw.Draw(t)
d.ellipse((34, 44, 96, 106), fill=(30, 12, 2, 130)); t = t.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(t); d.ellipse((32, 30, 88, 86), fill=(38, 27, 22, 255)); d.ellipse((36, 33, 82, 78), fill=(66, 50, 42, 255)); d.ellipse((44, 39, 60, 53), fill=(168, 140, 118, 255))
t = t.resize((60, 60), Image.LANCZOS); p.alpha_composite(t, (211, 14)); save(p, "poster", 86)

p = Image.open(D + "phone.png").convert("RGB"); save(p.resize((900, 1600), Image.LANCZOS), "phone", 80)
for f in sorted(glob.glob(sys.argv[2] + "/*[1-6]*.png")) if len(sys.argv) > 2 else []:
    i = Image.open(f).convert("RGBA"); i.save(OUT + os.path.basename(f)[:-4] + ".webp", quality=82, method=6)
