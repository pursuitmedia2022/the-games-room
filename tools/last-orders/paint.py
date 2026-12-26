# Last Orders' pictures ("Beer Flood", Kevin's pick 2026-12-26): python paint.py <folder with the painted originals>  -> site/brand/last-orders/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/last-orders: src/ has flood = the scene, wide and tall = the scene
# carried on past its edges, phone, stool, mugempty and h-len (Leaky Len, tools/profile-chips); footer/src has s-barrel, labels/src has labels. Copy them all into one folder.
# Needs opencv-python-headless and pillow. Everything is in stage units, 1600 x 900; the numbers under "places" are written into css/flood.css too.
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/last-orders/")
K = 1.2                                   # pixels a unit
LEFT, TOP, WIDE, HIGH = 400, 200, 2296, 1372  # places: the scene runs this far past the stage
SIGN = (106, 50, 802, 372)                # the sign's frame in the scene

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")
rgb = lambda i: Image.fromarray(cv2.cvtColor(np.clip(i, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))
clear = lambda i: (i.putalpha(i.getchannel("A").point(lambda v: max(0, round((v - 24) * 255 / 231)))), i)[1]  # the cut-outs come with a faint haze round them
solid = lambda i: clear(i).crop(i.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())

def line_up(src, dst):
    s = cv2.SIFT_create(6000); g = lambda i: cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    return cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=5)[0]

gold = read("flood"); S = K / 1.28
W, H = round(WIDE * K), round(HIGH * K); out, have = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
def lay(img, M, feather):
    global out, have
    A = np.float32([[S, 0, LEFT * K], [0, S, TOP * K], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]])
    pic = cv2.warpAffine(img, A[:2], (W, H), flags=cv2.INTER_LANCZOS4); a = cv2.warpAffine(np.ones(img.shape[:2], np.float32), A[:2], (W, H))
    a = cv2.erode((a > .99).astype(np.uint8), np.ones((5, 5), np.uint8), borderType=cv2.BORDER_CONSTANT, borderValue=1)
    edge = cv2.distanceTransform(a, cv2.DIST_L2, 5); a = np.where(have > 0, np.clip(edge / feather, 0, 1), a).astype(np.float32)
    out = out * (1 - a[..., None]) + pic * a[..., None]; have = np.maximum(have, a > 0)
lay(read("tall"), line_up(read("tall"), gold), 1); lay(read("wide"), line_up(read("wide"), gold), 60); lay(gold, np.eye(3)[:2], 46)
# the four corners, which no screen shape shows: a blur of what is beside them
small = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (W // 8, H // 8), interpolation=cv2.INTER_AREA); hole = cv2.resize((have == 0).astype(np.uint8), (W // 8, H // 8)); hole = cv2.dilate(hole, np.ones((3, 3), np.uint8))
fill = cv2.resize(cv2.GaussianBlur(cv2.inpaint(small, hole, 5, cv2.INPAINT_TELEA), (0, 0), 3), (W, H)); out = np.where(have[..., None] > 0, out, fill)
save(rgb(out), "flood", 80)

# the beer in front of the players: the same picture, thin enough to see them through it. Its sides fade, so it can slide up without an edge
h, w = gold.shape[:2]; rows = np.interp(np.arange(h) / h, [0, .55, .575, .6, .63, 1], [0, 0, .55, .45, .36, .4]); sides = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / 30, 0, 1); foot = np.clip((h - np.arange(h)) / 60, 0, 1)
f = rgb(gold).convert("RGBA"); f.putalpha(Image.fromarray((rows[:, None] * foot[:, None] * sides[None] * 255).astype(np.uint8))); save(f.crop((0, 600, w, h)), "front", 82)

# the sign's frame on its own, for the phones: its bottom left corner four times, as the chains cross the top, with the pub outside it cut away
s = rgb(gold).crop([round(v * 1.28) for v in SIGN]); q = s.crop((8, s.height - 206, 448, s.height - 10)).convert("RGBA"); m = Image.new("L", (q.width * 4, q.height * 4), 0)
edge = [(0, 0), (0, 150), (3, 152), (25, 153), (42, 163), (52, 176), (57, 192), (61, 196), (440, 196), (440, 0)]; ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in edge], fill=255); q.putalpha(m.resize(q.size, Image.LANCZOS))
s = Image.new("RGBA", (q.width * 2, q.height * 2)); r = q.transpose(Image.FLIP_LEFT_RIGHT); s.paste(q, (0, q.height)); s.paste(r, (q.width, q.height)); s.paste(q.transpose(Image.FLIP_TOP_BOTTOM), (0, 0)); s.paste(r.transpose(Image.FLIP_TOP_BOTTOM), (q.width, 0)); save(s, "sign", 90)

b = Image.open(D + "s-barrel.png").convert("RGBA"); save(b, "barrel")
p = Image.open(D + "phone.png").convert("RGB"); save(p.resize((900, 1600), Image.LANCZOS), "phone", 80)
s = solid(Image.open(D + "stool.png").convert("RGBA")); c = round(s.height * .145); k = 260 / s.width  # the seat and the legs apart, so the legs can be longer
save(s.crop((0, 0, s.width, c)).resize((260, round(c * k)), Image.LANCZOS), "seat"); save(s.crop((0, c - 12, s.width, s.height)).resize((260, round((s.height - c + 12) * k)), Image.LANCZOS), "legs")
save(solid(Image.open(D + "h-len.png").convert("RGBA")), "len", 90)

# the tankard: "mug" full, "foam" only its head (which goes down with the beer), "glass" empty, on the same frame. Kevin's pick 2026-12-26: names and scores go on it
full, glass = [solid(Image.open(D + n + ".png").convert("RGBA").crop(b)) for n, b in (("l-mug", (0, 0, 587, 565)), ("mugempty", (1380, 550, 2048, 1152)))]
frame = Image.new("RGBA", full.size); frame.paste(glass.resize((full.width, round(glass.height * full.width / glass.width)), Image.LANCZOS), (0, full.height - round(glass.height * full.width / glass.width)))
foam = full.copy(); a = np.array(foam.getchannel("A")).astype(np.float32); a[:, 432:] = 0; a *= np.clip((178 - np.arange(full.height)) / 6, 0, 1)[:, None]; foam.putalpha(Image.fromarray(a.astype(np.uint8)))
for i, n in ((full, "mug"), (foam, "foam"), (frame, "glass")): save(i.resize((380, 366), Image.LANCZOS), n, 88)
