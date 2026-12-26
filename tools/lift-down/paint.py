# The Lift Down (Never Have I Ever, Kevin's pick 2026-12-26): python paint.py <concepts/never-have-i-ever/src>  -> site/brand/liftdown/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files: lifts = the hotel, lifts-tall = the same hotel carried on up into heaven for
# squarer screens, lift-phone = the inside of a lift, pieces/ = the lift cage, the two name plates and the footer, cut out.
# Needs opencv-python-headless and pillow. Places are in stage units, 1600 x 900 (css/liftdown.css).
import sys, os
import cv2, numpy as np
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/liftdown/")
K = 1.28           # pixels a unit: the painting is 2048 wide, the stage 1600
DOWN, UP = 52, 320 # the painting sits 52 units down the stage (its marble sign clears the header), and heaven runs 320 units above the stage

def save(i, n, q): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def read(n): return cv2.imread(D + n + ".png")
def line_up(src, dst):
    s = cv2.SIFT_create(8000, contrastThreshold=.02); g = lambda i: cv2.createCLAHE(3).apply(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY))
    (a, da), (b, db) = s.detectAndCompute(g(src), None), s.detectAndCompute(g(dst), None)
    m = [p for p, q in cv2.BFMatcher().knnMatch(da, db, k=2) if p.distance < .75 * q.distance]
    M, ok = cv2.estimateAffine2D(np.float32([a[p.queryIdx].pt for p in m]), np.float32([b[p.trainIdx].pt for p in m]), ransacReprojThreshold=6)
    print("lined up on", int(ok.sum()), "of", len(m), "details", M.round(3).tolist()); return M

room, tall = read("lifts"), read("lifts-tall")
top = round((UP + DOWN) * K); W, H = 2048, round((UP + 900) * K)
M = line_up(tall, room); M[1, 2] += top
out = cv2.warpAffine(tall, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
part = room[:H - top].astype(np.float32); a = np.clip(np.arange(part.shape[0]) / 60, 0, 1)[:, None, None]  # the first painting fades in below its own top edge
out[top:] = out[top:] * (1 - a) + part * a
save(Image.fromarray(cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)), "hotel", 84)
p = Image.open(D + "lift-phone.png").convert("RGB"); save(p.resize((720, 1280), Image.LANCZOS), "phone", 78)
for n, w in ("cage", 268), ("saint", 352), ("sinner", 352), ("footer", 2028):
    i = Image.open(D + "pieces/" + n + ".png").convert("RGBA"); i = i.crop((57, 0, 490, 207)) if n == "saint" else i  # a stray bit of its neighbour sits to the left of it
    save(i.resize((w, round(w * i.height / i.width)), Image.LANCZOS) if w != i.width else i, n, 88)
