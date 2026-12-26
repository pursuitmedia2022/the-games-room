# The Daily Disgrace (Most Likely To, Kevin's pick 2026-12-26): python paint.py <folder with the painted originals> <folder with the rendered editor>  -> site/brand/disgrace/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/most-likely-to/src: press = the press hall, wide and tall = the hall carried
# on past its edges, scoop = the editor (tools/profile-chips/likely.js). Needs opencv-python-headless and pillow. Works like tools/holdem/paint.py.
# Places are in stage units, 1600 x 900 (css/disgrace.css): the scene is WIDE x HIGH and starts LEFT, TOP before the stage.
import sys, os
import cv2, numpy as np
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/disgrace/"); K = 1.28
LEFT, TOP, WIDE, HIGH = 250, 190, 2100, 1280

def save(i, n, q=84): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")
def line_up(src, dst):
    s = cv2.SIFT_create(8000, contrastThreshold=.02); g = lambda i: cv2.createCLAHE(3).apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY))
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=5)
    print("lined up on", int(ok.sum()), "of", len(m), "details", M.round(3).tolist()); return M

room = read("press"); W, H = round(WIDE * K), round(HIGH * K); out, have = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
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
hall = Image.fromarray(cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)); save(hall, "hall", 80)
x0, y0 = LEFT * K, TOP * K; t = cv2.cvtColor(read("tall"), cv2.COLOR_BGR2RGB); h = t.shape[0]; w = round(h * .5625); save(Image.fromarray(t[:, 60:60 + w]).resize((900, 1600), Image.LANCZOS), "phone", 78) # the big press on the left
i = Image.open(f"{sys.argv[2]}/scoop.png").convert("RGBA"); save(i.resize((500, round(500 * i.height / i.width)), Image.LANCZOS), "scoop", 90)
