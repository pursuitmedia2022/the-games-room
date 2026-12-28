#!/usr/bin/env python3
"""Takes the picked logo apart so that it can move on its menu card (js/lib/logofx.js, chickLogo): the red board, three chicks and the
word in front of them, which keeps their wings because they hold on to it. What was behind the chicks is painted back in.
    python3 tools/chickens/logo.py [picked logo, 2001 x 852, see-through]
Prints where each chick goes, in % of the logo.
"""
import os, sys
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/concepts/box-deal/src/logo.png"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site/brand/hubs/games/fx")
im = np.array(Image.open(SRC).convert("RGBA")); H, W = im.shape[:2]; rgb = im[..., :3]; r, g, b = (rgb[..., i].astype(int) for i in range(3)); a = im[..., 3]
S = 1000 / W  # the size it is saved at

# each chick: somewhere on its head, then its two wings (middle, half width, half height, turn)
CHICKS = [((492, 330), ((400, 393, 34, 27, 15), (588, 376, 31, 28, -30))), ((985, 290), ((880, 351, 33, 26, 15), (1077, 366, 33, 25, 12))), ((1545, 350), ((1445, 388, 30, 31, 30), (1622, 401, 31, 28, -35)))]
yellow = (r > 165) & (g > 120) & (b < 150) & (r - b > 70) & (a > 90); lab, _ = nd.label(yellow)
heads, wings, chicks = [], np.zeros((H, W), bool), np.zeros((H, W), bool)
for (x, y), ws in CHICKS:
    y0, y1, x0, x1 = y - 150, y + 150, x - 150, x + 150; box = np.zeros((H, W), bool); box[y0:y1, x0:x1] = True
    n = np.bincount(lab[y - 40:y + 40, x - 60:x + 60].ravel())[1:].argmax() + 1
    m = nd.binary_fill_holes(nd.binary_closing((lab == n) & box, iterations=3)); m = nd.binary_dilation(m, iterations=2) & (a > 0)
    w = np.zeros((H, W), np.uint8)
    for cx, cy, rx, ry, t in ws: cv2.ellipse(w, (cx, cy), (rx, ry), t, 0, 360, 1, -1)
    w = (w > 0) & m; heads.append(m & ~w); wings |= w; chicks |= m

# the word: the letters and the brown behind them, and the cream edge round that, which is painted in where a chick stood in front of it
brown = (r < 150) & (g < 95) & (b < 80) & (r < g * 4 + 45) & (a > 200); brown[:330] = False
core = np.zeros((H, W), bool); lb, _ = nd.label(nd.binary_opening(brown, iterations=2) & ~chicks); core = lb == np.bincount(lb[500:].ravel())[1:].argmax() + 1
core = nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(np.pad(core, 20), iterations=9))[20:-20, 20:-20].astype(float), 5) > .5; away = nd.distance_transform_edt(~core); cream = (r > 200) & (g > 180) & (b > 140) & (a > 200)
low = np.zeros((H, W), bool); low[700:] = True; edge = np.percentile(away[cream & low], 99); word = np.clip(edge + 1 - away, 0, 1)
print(f"cream edge {edge:.1f} px wide")

def smear(px, known, blur=0):
    """Every unknown pixel gets the colour of the nearest known one."""
    at = nd.distance_transform_edt(~known, return_distances=False, return_indices=True); out = px[at[0], at[1]].astype(float)
    if blur: soft = np.stack([nd.gaussian_filter(out[..., c], blur) for c in range(3)], -1); out[~known] = soft[~known]
    return out
def save(px, al, name, box=None):
    out = Image.fromarray(np.dstack([np.clip(px, 0, 255), np.clip(al, 0, 1) * 255]).round().astype(np.uint8), "RGBA")
    # shrink with the colour weighted by how solid it is, so that nothing dark creeps in at the edges
    out = out.convert("RGBa"); x0, y0, x1, y1 = box or (0, 0, W, H)
    out = out.crop((x0, y0, x1, y1)).resize((round((x1 - x0) * S), round((y1 - y0) * S)), Image.LANCZOS).convert("RGBA"); out.save(f"{OUT}/chickens-{name}.webp", quality=90, method=6)

mine = ((away < 1) | (cream & (away <= edge + 1)) | wings) & ~np.logical_or.reduce(heads); mine &= nd.binary_erosion(mine | (a < 5), iterations=1) | wings
front = smear(rgb, mine & (a > 240)); band = (away > 1) & ~mine; front[band] = (247, 234, 210)
save(front, np.maximum(word, nd.gaussian_filter(wings.astype(float), .8) * (a / 255)), "word")

# the chicks: smooth yellow where the wings were and further down, so that they can stretch up
spots = []
for k, ((x, y), ws) in enumerate(CHICKS):
    m = nd.binary_erosion(heads[k], iterations=2); ys, xs = np.nonzero(heads[k] | (wings & (abs(np.arange(W)[None] - x) < 160))); top = ys.min()
    hs = [np.nonzero(heads[k][yy])[0] for yy in range(top, y + 60)]; wide = max(range(len(hs)), key=lambda n: np.ptp(hs[n]) if len(hs[n]) else 0); l, rr = hs[wide].min(), hs[wide].max(); shoulder = top + wide
    lh, _ = nd.label(nd.binary_opening(heads[k], iterations=3)); body = nd.binary_dilation(lh == lh[y, x], iterations=2) & heads[k]
    inner = np.zeros((H, W), bool); inner[:, l + 1:rr] = True; body |= wings & inner; body[shoulder:shoulder + 130, l + 9:rr - 8] = True
    px = smear(rgb, nd.binary_erosion(m, iterations=4) & (r > 228) & (g > 185) & (b < 110), 9)
    keep = m[..., None]; px = np.where(keep, rgb, px); box = (l - 12, top - 8, rr + 13, shoulder + 130)
    save(px, nd.gaussian_filter(body.astype(float), .8), f"chick{k}", box); spots.append([round(box[0] / W * 100, 3), round(box[1] / H * 100, 3), round((box[2] - box[0]) / W * 100, 3), round((box[3] - box[1]) / H * 100, 3)])
print("chicks: left, top, width, height in %:", spots)

# the board: part of a ring. What is hidden comes from further along the same ring.
gone = np.logical_or.reduce(heads) | wings | (word > 0); board = (a > 200) & ~nd.binary_dilation(gone, iterations=3); board &= (r > g * 2) | (np.arange(H)[:, None] < 290)
pts = []; yy, xx = np.mgrid[:H, :W]
for x in list(range(660, 840, 6)) + list(range(1130, 1390, 6)):  # its lower edge, where it can be seen
    col = np.nonzero(board[:, x] & (r > g * 2)[:, x] & (yy < 330)[:, x])[0]; pts.append((x, col.max()))
A = np.array([[2 * x, 2 * y, 1] for x, y in pts], float); cx, cy, c = np.linalg.lstsq(A, np.array([x * x + y * y for x, y in pts], float), rcond=None)[0]; R = np.sqrt(c + cx * cx + cy * cy)
print(f"board: ring round {cx:.0f},{cy:.0f}, lower edge {R:.0f}, off by at most {max(abs(np.hypot(x - cx, y - cy) - R) for x, y in pts):.1f}")
rad = np.hypot(xx - cx, yy - cy); ang = np.arctan2(xx - cx, cy - yy)
px, al = rgb.astype(float), np.where(board | ((a > 0) & ~gone & (yy < 290)), a / 255, 0); left, right = ang[board].min(), ang[board].max()
todo = nd.binary_dilation(gone, iterations=3) & (rad >= R - 1) & (rad < R + 260) & (ang > left + .004) & (ang < right - .004)
for turn in (.075, -.075, .1, -.1, .13, -.13, .16, -.16, .2, -.2):
    sx, sy = cx + rad * np.sin(ang + turn), cy - rad * np.cos(ang + turn); ix, iy = np.clip(sx.round().astype(int), 0, W - 1), np.clip(sy.round().astype(int), 0, H - 1)
    wood = nd.binary_erosion(board & (r > g * 1.9), iterations=3)
    ok = todo & wood[iy, ix]
    for ch in range(3): px[..., ch][ok] = nd.map_coordinates(rgb[..., ch].astype(float), [sy[ok], sx[ok]], order=1)
    todo &= ~ok
print("left to smear", todo.sum())
full = (rad >= R - 1) & (ang > left + .004) & (ang < right - .004) & (rad < R + 260) & gone
known = (al > .95) & ~nd.binary_dilation(gone, iterations=3) | (full & ~todo); px = np.where(todo[..., None], smear(px, known, 2), px)
al = np.where(full | (nd.binary_dilation(gone, iterations=6) & (rad >= R - 1) & (ang > left + .004) & (ang < right - .004)), np.clip(rad - R + 1, 0, 1), al)
save(px, al, "board")
