# Double Bill's pictures ("Golden Hour", Kevin's pick 2026-12-25): python paint.py <folder with the painted originals>  -> site/brand/double-bill/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/double-bill/new-look/src: gold = the scene, goldx = the same with
# both bridges snapped, wide and tall = the scene carried on past its edges, phone, head and headopen = Gerald shut and open, sign1, pop = bucket and kernel.
# Needs opencv-python-headless and pillow. wide and tall are lined up with gold by their details, then gold is laid on top, so the middle is always gold.
# Everything is in stage units, 1600 x 900; the numbers under "places" are written into css/doublebill.css and lib/gorge.js too.
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/double-bill/")
K = 1.28                                  # pixels a unit
LEFT, TOP, WIDE, HIGH = 215, 180, 2030, 1260  # places: the scene runs this far past the stage
SNAP = (130, 220, 745, 800)               # places: the left bridge once it has snapped (the right is its mirror)
MID = (280, 285, 690, 610)                # places: the planks that fall on the left

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")

def line_up(src, dst):
    s = cv2.SIFT_create(6000); g = lambda i: cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=5)
    print("lined up on", int(ok.sum()), "of", len(m), "details"); return M

gold, snapped = read("gold"), read("goldx")
W, H = round(WIDE * K), round(HIGH * K); out, have = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
def lay(img, M, feather):
    global out, have
    A = np.float32([[1, 0, round(LEFT * K)], [0, 1, round(TOP * K)], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]])
    pic = cv2.warpAffine(img, A[:2], (W, H), flags=cv2.INTER_LANCZOS4); a = cv2.warpAffine(np.ones(img.shape[:2], np.float32), A[:2], (W, H))
    a = cv2.erode((a > .99).astype(np.uint8), np.ones((5, 5), np.uint8), borderType=cv2.BORDER_CONSTANT, borderValue=1)
    edge = cv2.distanceTransform(a, cv2.DIST_L2, 5); a = np.where(have > 0, np.clip(edge / feather, 0, 1), a).astype(np.float32)
    out = out * (1 - a[..., None]) + pic * a[..., None]; have = np.maximum(have, a > 0)
lay(read("tall"), line_up(read("tall"), gold), 1); lay(read("wide"), line_up(read("wide"), gold), 60); lay(gold, np.eye(3)[:2], 46)
# the four corners, which no screen shape shows: a blur of what is beside them
small = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (W // 8, H // 8), interpolation=cv2.INTER_AREA); hole = cv2.resize((have == 0).astype(np.uint8), (W // 8, H // 8)); hole = cv2.dilate(hole, np.ones((3, 3), np.uint8))
fill = cv2.resize(cv2.GaussianBlur(cv2.inpaint(small, hole, 5, cv2.INPAINT_TELEA), (0, 0), 3), (W, H)); out = np.where(have[..., None] > 0, out, fill)
save(Image.fromarray(cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)), "whole", 80)

# a snapped bridge, for each side: a soft-edged piece of goldx that goes over the scene. The two pictures line up exactly, so the edge does not show
rgb = lambda i: Image.fromarray(cv2.cvtColor(i, cv2.COLOR_BGR2RGB)); soft = lambda im, r: im.filter(ImageFilter.GaussianBlur(r)); mirror = lambda b: [1600 - b[2], b[1], 1600 - b[0], b[3]]
for side in "lr":
    box = SNAP if side == "l" else mirror(SNAP); m = Image.new("L", (2048, 1152)); ImageDraw.Draw(m).rectangle([box[0] * K + 26, box[1] * K + 26, box[2] * K - 26, box[3] * K - 26], fill=255)
    i = rgb(snapped); i.putalpha(soft(m, 9)); save(i.crop([round(v * K) for v in box]), "broken" + side)
# the planks that fall: the whole bridge, cut out, where it is about to be missing
planks = [(604, 292), (676, 292), (662, 400), (648, 470), (625, 545), (560, 600), (330, 600), (290, 575), (400, 470), (520, 372)]
for side in "lr":
    box = MID if side == "l" else mirror(MID); m = Image.new("L", (2048, 1152)); ImageDraw.Draw(m).polygon([((v if side == "l" else 1600 - v) * K, u * K) for v, u in planks], fill=255)
    i = rgb(gold); i.putalpha(soft(m, 2)); save(i.crop([round(v * K) for v in box]), "mid" + side)

p = Image.open(D + "phone.png").convert("RGB"); save(p.resize((900, 1600), Image.LANCZOS), "phone", 80)
solid = lambda i: i.crop(i.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
for n, src in (("gerald", "head"), ("geraldopen", "headopen")):  # the old river villain, only his head (Kevin's pick 2026-12-25). Both the same width with the chin in the same place, so the mouth opens without a jump
    c = solid(Image.open(D + src + ".png").convert("RGBA")); c = c.resize((588, round(588 * c.height / c.width)), Image.LANCZOS); o = Image.new("RGBA", (600, 960)); o.alpha_composite(c, (6, 851 - c.height)); save(o, n)
s = solid(Image.open(D + "sign1.png").convert("RGBA")); save(s.resize((760, 424), Image.LANCZOS), "sign", 88)
board = s.crop((0, round(s.height * .135), s.width, s.height)); c = board.crop((round(s.width * .72), round(board.height * .3), s.width, board.height)).transpose(Image.FLIP_LEFT_RIGHT); board.paste(c, (0, board.height - c.height)); save(board.resize((760, round(760 * board.height / board.width)), Image.LANCZOS), "board", 88)  # the phone's answers: the sign without its ropes, and with a plain corner where the orchid was
pop = Image.open(D + "pop.png").convert("RGBA")
for n, box, w in (("bucket", (0, 0, 660, 720), 360), ("kernel", (760, 0, 1280, 720), 110)): i = solid(pop.crop(box)); save(i.resize((w, round(w * i.height / i.width)), Image.LANCZOS), n)
