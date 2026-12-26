# Blackjack's logo, "The Gold Panther" (Kevin's pick 2026-12-26): his tail swishes, his ruby eyes flare and light runs over the gold.
# Cuts the painting into its moving pieces and writes css/logo-panther.css. The tail is a chain of short links, each turning on the one before.
# usage: python3 logo.py <panther4.png from project files concepts/blackjack/logo/src2>, then python3 tools/logofx/build.py
import json, math, os, sys
import cv2
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = HERE + "/../../site/"; OUT = SITE + "brand/hubs/games/"
rgb = cv2.resize(cv2.imread(sys.argv[1]), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); H, W = rgb.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def outside(im, seeds=()):  # 1 where the picture is solid, 0 in the black round it; the black faces of the letters stay solid
    dark = (cv2.GaussianBlur(im, (0, 0), 1).max(2) < 30).astype(np.uint8); _, lab = cv2.connectedComponents(dark, connectivity=4)
    out = np.isin(lab, [lab[y, x] for x, y in ((0, 0), (W-1, 0), (0, H-1), (W-1, H-1), *seeds) if dark[y, x]]).astype(np.uint8)
    near = cv2.dilate(out, np.ones((7, 7), np.uint8)); soft = np.clip((im.max(2).astype(np.float32)-14)/46, 0, 1)
    return np.where(near > 0, soft*(1-cv2.erode(out, np.ones((3, 3), np.uint8))*(soft < .25)), 1).astype(np.float32)

# the tail: what belongs to it, and how far along it each spot is
LINE = np.float32([(772, 250), (787, 300), (788, 345), (785, 400), (777, 455), (770, 510), (773, 553), (787, 588), (802, 594)])
tail = np.zeros((H, W), np.uint8); cv2.fillPoly(tail, [np.int32([(702, 162), (820, 182), (834, 622), (758, 622), (756, 478), (762, 410), (772, 334), (762, 282), (742, 242)])], 1)
best = np.full((H, W), 1e9, np.float32); along = np.zeros((H, W), np.float32); s0 = 0
for i, (a, b) in enumerate(zip(LINE, LINE[1:])):
    d = b-a; L = float(np.hypot(*d)); q = ((xx-a[0])*d[0]+(yy-a[1])*d[1])/L; q = np.clip(q, -1e3 if i == 0 else 0, L if i < len(LINE)-2 else 1e3)
    e = np.hypot(xx-a[0]-d[0]*q/L, yy-a[1]-d[1]*q/L); m = e < best; best[m] = e[m]; along[m] = (s0+q)[m]; s0 += L
N, LEN = 9, s0*.9
def at(s):
    for a, b in zip(LINE, LINE[1:]):
        L = float(np.hypot(*(b-a)))
        if s <= L: return a+(b-a)*s/L
        s -= L
    return LINE[-1]
moving = (tail > 0) & (along > -400)
body = rgb.copy(); body[moving & (along > 0)] = 0
body[486:625, 748:] = 0; body[763:] = 0  # crumbs of the tail's own edge, and of the floor
A = outside(body, [(300, 300)])
K = np.zeros((H, W), np.uint8); cv2.fillPoly(K, [np.int32([(606, 240), (656, 240), (656, 332), (690, 244), (743, 244), (704, 346), (752, 462), (702, 462), (664, 392), (656, 462), (606, 462)])], 1)  # its corner touches the tail, so its black face would leak away
A = np.maximum(A, K); T = outside(np.where(moving[..., None], rgb, 0).astype(np.uint8))*moving*np.clip(np.where(along < s0*.8, 17, 40)-best, 0, 1)  # without the dark crumbs along its edge
P = []
def piece(name, im, alpha, joint=(0, 0), q=90, small=1):
    y, x = np.where(alpha > .03); x0, x1, y0, y1 = x.min(), x.max()+1, y.min(), y.max()+1
    cv2.imwrite(f"{OUT}fx/blackjack-{name}.webp", cv2.resize(np.dstack([im, alpha*255]).astype(np.uint8)[y0:y1, x0:x1], None, fx=1/small, fy=1/small, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
    P.append({"n": name, "x": int(x0), "y": int(y0), "w": int(x1-x0), "h": int(y1-y0), "ox": float(joint[0]), "oy": float(joint[1])}); return P[-1]
piece("body", rgb, np.where(moving & (along > 0), 0, A))
gold = np.clip(rgb.astype(np.float32)*1.35+np.float32([70, 105, 120])*(rgb.max(2, keepdims=True)/255.)**1.5, 0, 255)
piece("gleam", gold, np.where(moving & (along > 0), 0, A)*np.clip((rgb.max(2)-70)/90., 0, 1), q=70, small=2)
eyes = np.zeros((H, W), np.float32)
for x, y in ((131, 112), (184, 108)): eyes = np.maximum(eyes, .95*np.exp(-((xx-x)**2+(yy-y)**2)/15**2)); eyes = np.maximum(eyes, .4*np.exp(-((xx-x)**2+(yy-y)**2)/30**2))
piece("eyes", np.full((H, W, 3), (45, 35, 255), np.uint8), eyes, q=80)
links = []
for i in range(N):  # each link reaches a little under its neighbours, so the bends never open up
    a, b = LEN*i/N, LEN*(i+1)/N; m = (along > a-(5 if i else 0)) & ((along < b+5) | (i == N-1)); links.append(piece(f"tail{i}", rgb, T*m, at(a)))

# the swish: worked out link by link, then written down as keyframes
SECS, STEPS = 8, 44
def turn(i, t):
    u = (t-i*.07) % SECS; env = max(0, math.sin(math.pi*(u-1.6)/4))**1.5 if 1.6 < u < 5.6 else 0
    return -.4+(.45+.08*i)*(1.1*math.sin(2*math.pi*u/4)+4.2*env*math.sin(2*math.pi*(u-1.6)/1.6))
frames = [[] for _ in range(N)]
for k in range(STEPS+1):
    ang, pos, prev = 0, np.array(at(0), float), None
    for i in range(N):
        j = np.array(at(LEN*i/N), float)
        if i: v = j-prev; r = math.radians(ang); pos = pos+(v[0]*math.cos(r)-v[1]*math.sin(r), v[0]*math.sin(r)+v[1]*math.cos(r))
        ang += turn(i, SECS*k/STEPS); prev = j; p = links[i]
        frames[i].append(f"{100*k/STEPS:.4g}%{{transform:translate({100*(pos[0]-j[0])/p['w']:.2f}%,{100*(pos[1]-j[1])/p['h']:.2f}%) rotate({ang:.2f}deg)}}")
css = """/* Blackjack's gold panther: tail, eyes and gleam. Written by tools/blackjack/logo.py, so change it there. */
.lgx[data-logo="blackjack"] .lgx-part { position: absolute; will-change: transform; }
.pcard .lgx[data-logo="blackjack"] { scale: SCALE; } /* room round it on the menu card (Kevin likes card logos small) */
.a-bs-eyes { animation: bjl-eyes 8s var(--d) ease-in-out infinite; }
@keyframes bjl-eyes { 0%, 22%, 66%, 100% { opacity: 0; } 28%, 46% { opacity: 1; } 34% { opacity: .55; } }
.a-bs-gleam { -webkit-mask: linear-gradient(105deg, transparent 42%, #000 50%, transparent 58%) 0 0 / 300% 100% no-repeat; mask: linear-gradient(105deg, transparent 42%, #000 50%, transparent 58%) 0 0 / 300% 100% no-repeat; animation: bjl-gleam 8s var(--d) ease-in-out infinite; }
@keyframes bjl-gleam { 0%, 66% { -webkit-mask-position: 100% 0; mask-position: 100% 0; } 86%, 100% { -webkit-mask-position: 0 0; mask-position: 0 0; } }
""".replace("SCALE", ".66") + "\n".join(f".a-bs-tail{i} {{ animation: bjl-t{i} {SECS}s var(--d) linear infinite; }}\n@keyframes bjl-t{i} {{ {''.join(f)} }}" for i, f in enumerate(frames)) + "\n"
open(SITE + "css/logo-panther.css", "w").write(css)
still = np.dstack([rgb, np.maximum(np.where(moving & (along > 0), 0, A), T)*255]).astype(np.uint8)
y, x = np.where(still[..., 3] > 8); x0, x1, y0, y1 = int(x.min()), int(x.max())+1, int(y.min()), int(y.max())+1
for p in P: p["x"] -= x0; p["ox"] -= x0; p["y"] -= y0; p["oy"] -= y0
cv2.imwrite(OUT + "blackjack.webp", still[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 90]); json.dump({"w": x1-x0, "h": y1-y0, "parts": P}, open(HERE + "/logo.json", "w"))
print(x1-x0, y1-y0, len(css)//1024, "KB css", [os.path.getsize(f"{OUT}fx/blackjack-{p['n']}.webp")//1024 for p in P])
