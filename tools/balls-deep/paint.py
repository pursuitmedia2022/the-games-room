# Balls Deep's pictures ("The Parents Are Away", Kevin's pick 2026-12-26): python paint.py <folder with the painted originals>  -> site/brand/balls-deep/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/balls-deep/src: room, wreck = the same room with everything broken, wide and
# tall = the room carried on past its edges, strips and props = the footer, tape and cups, lid = the pizza box lid, cast/ = the hecklers (tools/profile-chips/party.js).
# Needs opencv-python-headless and pillow. Places are in stage units, 1600 x 900 (css/ballsdeep.css has the same ones; the css puts the painting 24 units up the stage).
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/balls-deep/")
K = 1.28                                      # pixels a unit, as painted
LEFT, TOP, WIDE, HIGH = 280, 180, 2160, 1290  # the scene runs this far past the painting

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")
rgb = lambda i: Image.fromarray(cv2.cvtColor(np.clip(i, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))
clear = lambda i: (i.putalpha(i.getchannel("A").point(lambda v: max(0, round((v - 24) * 255 / 231)))), i)[1]  # the cut-outs come with a faint haze round them
solid = lambda i: clear(i).crop(i.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
wide = lambda i, w: i.resize((w, round(w * i.height / i.width)), Image.LANCZOS)

def line_up(src, dst):
    s = cv2.SIFT_create(8000, contrastThreshold=.02); g = lambda i: cv2.createCLAHE(3).apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY))
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=5)
    print("lined up on", int(ok.sum()), "of", len(m), "details", M.round(3).tolist()); return M

room = read("room"); W, H = round(WIDE * K), round(HIGH * K); out, have = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
def lay(img, M, feather):
    global out, have
    A = np.float32([[1, 0, round(LEFT * K)], [0, 1, round(TOP * K)], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]])
    pic = cv2.warpAffine(img, A[:2], (W, H), flags=cv2.INTER_LANCZOS4); a = cv2.warpAffine(np.ones(img.shape[:2], np.float32), A[:2], (W, H))
    a = cv2.erode((a > .99).astype(np.uint8), np.ones((5, 5), np.uint8), borderType=cv2.BORDER_CONSTANT, borderValue=1)
    edge = cv2.distanceTransform(a, cv2.DIST_L2, 5); a = np.where(have > 0, np.clip(edge / feather, 0, 1), a).astype(np.float32)
    out = out * (1 - a[..., None]) + pic * a[..., None]; have = np.maximum(have, a > 0)
tall = read("tall"); T = line_up(tall, room)
lay(tall, T, 1); lay(read("wide"), line_up(read("wide"), room), 60); lay(room, np.eye(3)[:2], 40)
small = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (W // 8, H // 8), interpolation=cv2.INTER_AREA); hole = cv2.dilate(cv2.resize((have == 0).astype(np.uint8), (W // 8, H // 8)), np.ones((3, 3), np.uint8))
fill = cv2.resize(cv2.GaussianBlur(cv2.inpaint(small, hole, 5, cv2.INPAINT_TELEA), (0, 0), 3), (W, H)); out = np.where(have[..., None] > 0, out, fill)
save(rgb(out), "room", 82)

# what can break: a patch of the wrecked room each, soft at the edges. [x0, y0, x1, y1] in the painting's units, or several boxes; lib/bpparty.js has the outer boxes too
BREAK = {"cat": [(238, 112, 436, 332)], "lamp": [(78, 108, 236, 398)], "vase": [(0, 404, 138, 700), (100, 560, 176, 700)], "curtainl": [(434, 72, 562, 402)], "gnome": [(598, 362, 716, 440)], "sofal": [(126, 384, 648, 584)],
  "bowl": [(850, 338, 1030, 442)], "curtainr": [(1046, 72, 1172, 402)], "palm": [(1152, 194, 1482, 400), (1180, 380, 1350, 434)], "ball": [(1476, 0, 1606, 186)], "lampr": [(1478, 236, 1606, 384)], "sofar": [(972, 392, 1480, 584), (1400, 540, 1500, 612)]}
wreck, soft = read("wreck"), 9
for n, boxes in BREAK.items():
    x0, y0, x1, y1 = min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes); m = Image.new("L", (2048, 1152), 0); d = ImageDraw.Draw(m)
    for b in boxes: d.rounded_rectangle([round((v + s * soft) * K) if 0 < v < 1600 else (-50 if v <= 0 else 2100) for v, s in zip(b, (1, 1, -1, -1))], 18, fill=255)
    if n == "sofar": d.rectangle([round(v * K) for v in (1190, 380, 1340, 424)], fill=0) # the palm hangs over the back of it
    a = cv2.GaussianBlur(np.array(m), (0, 0), soft * K / 2.4, borderType=cv2.BORDER_REPLICATE); i = rgb(wreck).convert("RGBA"); i.putalpha(Image.fromarray(a))
    save(i.crop([round(v * K) for v in (x0, y0, min(1600, x1), y1)]), "x-" + n, 84)
    print("  ", n, (x0, y0, min(1600, x1) - x0, y1 - y0))

# the footer, the tape and the cups
S, P = Image.open(D + "strips.png").convert("RGBA"), Image.open(D + "props.png").convert("RGBA")
save(solid(S.crop((8, 477, 2041, 721))).resize((1920, 180), Image.LANCZOS), "box", 86)
save(wide(solid(P.crop((740, 186, 1385, 379))), 320), "tape", 88); save(wide(solid(P.crop((450, 505, 922, 1097))), 240), "cup", 88); save(wide(solid(P.crop((1112, 588, 1673, 1056))), 200), "crushed", 88)
save(wide(solid(Image.open(D + "lid.png").convert("RGBA")), 1680), "lid", 84)
# the same box without its corners' mess, for the phones: a plain piece of the lid with a cut edge is drawn by the css, this is the cardboard on it
l = Image.open(D + "lid.png").convert("RGB"); save(l.crop((420, 250, 1420, 850)), "card", 72)
# the phone: the middle of the tall picture
t = rgb(tall); h = t.height; w = round(h * .52); save(t.crop((1040 - w // 2 + 20, 0, 1040 - w // 2 + 20 + w, h)).resize((830, 1596), Image.LANCZOS), "phone", 80)
# the hecklers: cut the same way, so the middle of every chip is in the same place (50% across, 60% down)
for n in ("ref", "chad", "tina", "nanagin", "bouncer", "steve"):
    i = Image.open(f"{D}cast/bp-{n}.png").convert("RGBA"); R, cx, cy = .227 * i.width, .5 * i.width, .661 * i.height
    save(i.crop([round(v) for v in (cx - 1.62 * R, cy - 2.04 * R, cx + 1.62 * R, cy + 1.36 * R)]).resize((400, 420), Image.LANCZOS), "h-" + n, 88)
