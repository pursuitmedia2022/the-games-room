# The Last Confession (Truth or Sip, Kevin's pick 2026-12-26): python paint.py <concepts/truth-or-sip/src>  -> site/brand/confession/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files: chapel-wide-board = the chapel turned pub, chapel-tall = the same room carried
# on up to its ceiling for squarer screens. Father Pint is a render of tools/profile-chips/cast.js ("pint"), saved in src/hosts.
# Needs opencv-python-headless and pillow. Places are in stage units, 1600 x 900 (css/confession.css).
import sys, os
import cv2, numpy as np
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/confession/")
K = 1.28          # pixels a unit: the painting is 2048 wide, the stage 1600
DOWN, UP = 40, 360  # the painting sits 40 units down the stage, and the ceiling runs 360 units above it

def save(i, n, q): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")
def line_up(src, dst):
    s = cv2.SIFT_create(8000, contrastThreshold=.02); g = lambda i: cv2.createCLAHE(3).apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY))
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=6)
    print("lined up on", int(ok.sum()), "of", len(m), "details", M.round(3).tolist()); return M

room, tall = read("chapel-wide-board"), read("chapel-tall")
top = round((UP + DOWN) * K); W, H = 2048, round((UP + 900) * K)
M = line_up(tall, room); M[1, 2] += top
out = cv2.warpAffine(tall, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
part = room[:H - top].astype(np.float32); a = np.clip(np.arange(part.shape[0]) / 90, 0, 1)[:, None, None]  # the sharper wide painting fades in below its own top edge
out[top:] = out[top:] * (1 - a) + part * a
pic = Image.fromarray(cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))
save(pic, "room", 84)
save(pic.crop((0, H - 1120, 500, H)), "phone", 78)  # the priest's booth, for the phones
i = Image.open(D + "hosts/pint.png").convert("RGBA"); save(i.resize((420, round(420 * i.height / i.width)), Image.LANCZOS), "pint", 88)
