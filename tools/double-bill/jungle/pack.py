"""Double Bill's jungle board: turns the 3D renders into the pictures and the numbers the game uses.
Renders: jungle.py + sprites.py (project files, concepts/double-bill/board/wild-jungle/src/) write base/one/two.png, m-base.npy and geo.json.
Usage: python3 tools/double-bill/jungle/pack.py <folder with the renders> <folder with the sprites>
Out: site/brand/double-bill/board/*.webp and site/js/data/lostcity.js. Afterwards run tools/tv/shrink.py, which makes the TV's smaller copies.
base = the jungle with nothing that moves about, and the temple open. one, two = the two sets of ladders and snakes, with the temple doors shut.
Whatever differs from base is cut out as its own picture (la1, sa1, ... doors), so the game can lay any mix of them on the board."""
import sys, json
import numpy as np, cv2
from PIL import Image

R, SP = sys.argv[1:3]
OUT = "site/brand/double-bill/board/"
W, H, BX, BY = 2240, 1300, 320, 200  # the picture in stage units; the stage's 1600 x 900 sits BX, BY inside it
g = json.load(open(f"{R}/geo.json"))
cam = np.array(g["cam"])
def at(p):
    x, y, z, _ = cam @ np.array([*p, 1.0]); f = W * g["lens"] / 36 / -z
    return W / 2 + x * f - BX, H / 2 - y * f - BY, f

def grade(a):  # a little more light and colour than the renderer gives
    a = a.astype(np.float32) / 255; a = np.clip(a * 1.17, 0, None) ** .9; l = a.mean(2, keepdims=True); a = l + (a - l) * 1.12
    return (np.clip(a, 0, 1) * 255).astype(np.uint8)
load = lambda n: grade(np.array(Image.open(f"{R}/{n}.png").convert("RGB")))
base, one, two = load("base"), load("one"), load("two"); K = base.shape[1] / W
def save(a, n, q=86): Image.fromarray(a).save(f"{OUT}{n}.webp", quality=q, method=6)
save(base, "plate", 84)

def patch(img, pts, pad, n):
    """Cuts out what is different from the bare jungle round these points."""
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; x0, y0, x1, y1 = min(xs) - pad[0], min(ys) - pad[1], max(xs) + pad[0], max(ys) + pad[2]
    X0, Y0, X1, Y1 = [int(round(v * K)) for v in (x0 + BX, y0 + BY, x1 + BX, y1 + BY)]
    a, b = img[Y0:Y1, X0:X1], base[Y0:Y1, X0:X1]
    d = cv2.GaussianBlur(np.abs(a.astype(np.float32) - b).max(2), (0, 0), 1.2); m = (d > 9).astype(np.uint8)
    near = np.zeros(m.shape, np.uint8); q = [(int((x + BX) * K) - X0, int((y + BY) * K) - Y0) for x, y in pts]
    if len(q) > 2: cv2.polylines(near, [np.array(q)], False, 1, int(105 * K))
    else: cv2.line(near, q[0], q[1], 1, int(112 * K))
    if n == "doors": near[:] = 1
    m = cv2.morphologyEx(cv2.morphologyEx(m & near, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lab, [i for i in range(1, k) if st[i, 4] > 260]).astype(np.uint8)
    al = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.6)
    save(np.dstack([a, (np.clip(al, 0, 1) * 255).astype(np.uint8)]), n, 88)
    return [round(X0 / K - BX, 1), round(Y0 / K - BY, 1), round((X1 - X0) / K, 1), round((Y1 - Y0) / K, 1)]

P = [at(p) for p in g["P"]]; art = {}
for n, (a, b) in g["lads"].items(): art[n] = patch(one if n[-1] == "1" else two, [P[a - 1][:2], P[b - 1][:2]], (64, 40, 34), n)
curves = {k: [at(p)[:2] for p in v] for k, v in {**g["SL"], "sb": g["SB"]}.items()}
for n in g["snks"]: art[n] = patch(one if n[-1] == "1" else two, curves[n], (74, 66, 40), n)
tx, ty, tz = g["top"]; D, HH = 1.42, 3.1; y = 9.6
door = [at((tx - D, y - .1, tz + HH)), at((tx + D, y - .1, tz))]; art["doors"] = patch(one, [d[:2] for d in door], (6, 6, 8), "doors")

# the arches once more, to stand in front of whoever goes through them: stone -> picture. The render is only the shape, the colours are the board's own
arches = {}
for n in (13, 27, 39):
    al = np.array(Image.open(f"{R}/arch{n}.png"))[:, :, 3].copy(); mid = int((P[n - 1][0] + BX) * K); al[:, :mid - int(130 * K)] = 0; al[:, mid + int(130 * K):] = 0; ys, xs = np.where(al > 12); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    save(np.dstack([base[y0:y1, x0:x1], al[y0:y1, x0:x1]]), f"arch{n}", 88); arches[f"arch{n}"] = dict(box=[round(x0 / K - BX, 1), round(y0 / K - BY, 1), round((x1 - x0) / K, 1), round((y1 - y0) / K, 1)], z=round(P[n - 1][1]) + 16)

# what sways (red) and what flows (green), in one small picture
m = np.load(f"{R}/m-base.npy")
sway = cv2.GaussianBlur(np.clip(m[:, :, 0], 0, 1), (0, 0), 3.2); water = cv2.GaussianBlur((np.clip(m[:, :, 1] / 2, 0, 1) * (m[:, :, 2] < .5)).astype(np.float32), (0, 0), .8)  # plants are white all through, water is pure green
mp = np.dstack([sway, water, np.zeros_like(sway)]); mp = cv2.resize(mp, (1120, 650), interpolation=cv2.INTER_AREA)
save((np.clip(mp, 0, 1) * 255).astype(np.uint8), "map", 90)

# the little pictures
def sprite(n, w, q=88): i = Image.open(f"{SP}/{n}.png").convert("RGBA"); i.resize((w, round(i.height * w / i.width)), Image.LANCZOS).save(f"{OUT}{n}.webp", quality=q, method=6)
for n, w in (("boulder", 160), ("idol", 160), ("seat", 160), ("box", 520), ("bar", 1920), ("skull", 160), ("mask", 160)): sprite(n, w)

r = lambda v: round(float(v), 1)
near = lambda pts, step: [[r(x), r(y)] for x, y in pts[::step]] + [[r(pts[-1][0]), r(pts[-1][1])]]
fire = [at(t) for t in g["tor"]]
open("site/js/data/lostcity.js", "w").write(f"""// Made by tools/double-bill/jungle/pack.py: where everything lies on Double Bill's jungle board, in stage units (1600 x 900). Don't edit by hand.
/** The 48 stones: x, y, and how big a chip is there (stage units to one of the jungle's own). */
export const STONES = {json.dumps([[r(x), r(y), r(f)] for x, y, f in P])};
/** The ladders and snakes that come and go: from stone, to stone, and where the picture goes (x, y, width, height). */
export const LADDERS = {json.dumps({k: dict(from_=v[0], to=v[1], box=art[k]) for k, v in g["lads"].items()}).replace("from_", "from")};
export const SNAKES = {json.dumps({k: dict(from_=v[0], to=v[1], box=art[k], path=near(curves[k], 3)) for k, v in g["snks"].items()}).replace("from_", "from")};
/** The red snake never leaves. */
export const RED = {json.dumps(dict(from_=43, to=16, path=near(curves["sb"], 3))).replace("from_", "from")};
export const DOORS = {json.dumps(dict(box=art["doors"], gate=[r(door[0][0]), r(door[0][1]), r(door[1][0] - door[0][0]), r(door[1][1] - door[0][1])]))};
/** The stone arches over the path: z = how far down the screen they stand, like the players. */
export const ARCHES = {json.dumps(arches)};
export const FIRES = {json.dumps([[r(x), r(y)] for x, y, f in fire])};
""")
print(open("site/js/data/lostcity.js").read()[:1800])

# behind the phones: the temple side of the jungle, softened so that words read on it
k = K; ph = Image.fromarray(base).crop((int(250 * k), int(40 * k), int(900 * k), int(1240 * k))).resize((650, 1200), Image.LANCZOS)
ph.save("site/brand/double-bill/phone.webp", quality=74, method=6)
