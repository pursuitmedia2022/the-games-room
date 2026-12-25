# Makes every picture in site/brand/chess/ from the painted originals: python paint.py <folder of originals> [hall pieces clash]
# hall.webp is the banquet table with the squares painted on, wide enough for any screen; flat.webp the board seen from above (phones);
# wP.webp to bK.webp the two armies; clash.webp and the x-/h- files the empty piece and the flying head for the capture scenes.
import sys, os, cv2, numpy as np
from PIL import Image
SRC = sys.argv[1]; DO = sys.argv[2:] or ["hall", "pieces", "clash"]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/chess/"); os.makedirs(OUT, exist_ok=True)
W, H = 2048, 1152
Q = [(624, 427), (1427, 427), (1632, 938), (409, 938)]   # the board's corners in hall.png; lib/feaststage.js has them in stage units
LIGHT, DARK = np.array((1.10, 1.06, 1.0)), np.array((.40, .27, .19))
load = lambda n: np.array(Image.open(f"{SRC}/{n}.png").convert("RGB"))
blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s)

def squares(img):
    M = cv2.getPerspectiveTransform(np.float32([(0, 0), (8, 0), (8, 8), (0, 8)]), np.float32(Q)); I = np.linalg.inv(M)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = I[2, 0] * xx + I[2, 1] * yy + I[2, 2]
    u, v = (I[0, 0] * xx + I[0, 1] * yy + I[0, 2]) / d, (I[1, 0] * xx + I[1, 1] * yy + I[1, 2]) / d
    on = ((u >= 0) & (u < 8) & (v >= 0) & (v < 8)).astype(np.float32); odd = ((np.floor(u) + np.floor(v)) % 2 == 0).astype(np.float32)   # a1, back left, is dark
    dark, light = blur(on * odd, .8)[..., None], blur(on * (1 - odd), .8)[..., None]; img = img.astype(np.float32)
    img = img * (1 - dark) + img * DARK * dark; img = img * (1 - light) + np.clip(img * LIGHT, 0, 250) * light
    e = np.minimum(np.abs(u - np.round(u)), np.abs(v - np.round(v))); line = (np.clip(1 - e / .02, 0, 1) * ((u > -.02) & (u < 8.02) & (v > -.02) & (v < 8.02)))[..., None]
    return np.clip(img * (1 - line * .75) + np.array([196, 142, 62]) * line * .62, 0, 255).astype(np.uint8)   # brass inlay

def hall():
    img = load("hall"); wide = load("hall-wide"); g = lambda a: cv2.cvtColor(a, cv2.COLOR_RGB2GRAY)
    s = cv2.SIFT_create(6000); ka, da = s.detectAndCompute(g(wide), None); kb, db = s.detectAndCompute(g(img), None)
    good = [m for m, n in cv2.BFMatcher().knnMatch(da, db, k=2) if m.distance < .75 * n.distance]
    A, ok = cv2.estimateAffinePartial2D(np.float32([ka[m.queryIdx].pt for m in good]), np.float32([kb[m.trainIdx].pt for m in good]), ransacReprojThreshold=4)
    h, w = wide.shape[:2]; print("wide fits with", int(ok.sum()), "points; scale", round(float(A[0, 0]), 3), "covers x", round(A[0, 2]), "to", round(A[0, 0] * w + A[0, 2]), "y", round(A[1, 2]), "to", round(A[1, 1] * h + A[1, 2]))
    pad = 330; A[0, 2] += pad; big = cv2.warpAffine(wide, A, (W + 2 * pad, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    m = np.zeros((H, W + 2 * pad, 1), np.float32); f = np.clip(np.arange(W) / 130, 0, 1); f = np.minimum(f, f[::-1]); m[:, pad:pad + W, 0] = f * f * (3 - 2 * f)
    over = np.zeros_like(big); over[:, pad:pad + W] = squares(img)
    Image.fromarray((big * (1 - m) + over * m).astype(np.uint8)).save(OUT + "hall.webp", quality=84, method=6)
    flat = cv2.warpPerspective(over[:, pad:pad + W], cv2.getPerspectiveTransform(np.float32(Q), np.float32([(0, 0), (960, 0), (960, 960), (0, 960)])), (960, 960), flags=cv2.INTER_CUBIC)
    for y, x in ((0, 0), (0, 7), (7, 0), (7, 7)): a, b = y * 120, x * 120; c = b + (240 if x == 0 else -240); flat[a:a + 120, b:b + 120] = flat[a:a + 120, c:c + 120]   # no iron corners
    Image.fromarray(flat).transpose(Image.ROTATE_90).save(OUT + "flat.webp", quality=84, method=6)
    Image.fromarray(img[60:1010, 700:1235]).save(OUT + "phone.webp", quality=74, method=6)   # the fireplace end of the hall, behind the phones

def parts(sheet, cols, least=.004):
    """The cut-outs of a sheet, left to right, top row first. One connected patch each."""
    im = np.array(Image.open(f"{SRC}/{sheet}.png").convert("RGBA")); a = (im[..., 3] > 40).astype(np.uint8); h, w = a.shape; n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    for i in range(1, n):   # a top piece touching the one below: part them where the join is thinnest
        if st[i, 3] > h * .75: c = lab == i; r = c[int(h * .46):int(h * .56)].sum(1); r = int(h * .46) + int(r.argmin()); a[r - 1:r + 1][c[r - 1:r + 1]] = 0
    n, lab, st, ce = cv2.connectedComponentsWithStats(a); out = {}
    for i in range(1, n):
        if st[i, 4] < h * w * least: continue
        x, y, ww, hh = st[i, :4]; k = min(int(ce[i][0] / (w / cols)), cols - 1) + cols * int(y + hh > h * .75); p = im[y:y + hh, x:x + ww].copy(); p[..., 3] = np.where(lab[y:y + hh, x:x + ww] == i, p[..., 3], 0)
        assert k not in out, (sheet, k); out[k] = Image.fromarray(p)
    assert len(out) == cols * 2, (sheet, sorted(out)); return [out[k] for k in sorted(out)]
def save(p, name, tall):
    """The sheets all look right; the blue army is turned round here to face the red one."""
    p = p.crop(p.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
    if name[-2] == "b": p = p.transpose(Image.FLIP_LEFT_RIGHT)   # the blue army looks left
    if p.height > tall: p = p.resize((round(p.width * tall / p.height), tall), Image.LANCZOS)
    p.save(f"{OUT}{name}.webp", quality=86, method=6)
    foot = np.array(p.getchannel("A"))[int(p.height * .9):]; xs = np.where(foot.max(0) > 100)[0]
    print(f'  "{name}": [{p.width / p.height:.3f}, {(xs[0] + xs[-1]) / 2 / p.width:.3f}, {(xs[-1] - xs[0]) / p.height:.3f}],')   # width, middle of the base, width of the base

# The riders are rendered in Blender with the player characters' own parts (tools/profile-chips/chess.js, glb.cjs, draft.sh), one picture each in
# <folder>/chips: w-king.png ... and w-king-x.png shouting. RIDE = where the middle of the chip sits on the empty piece and how wide it is, in parts of
# the piece's width and height, and whether it stands behind the piece.
RIDE = {"wP": (.46, .02, .48, 1), "wR": (.50, -.15, .56, 1), "wN": (.31, .17, .43, 0), "wB": (.53, .02, .43, 1), "wQ": (.63, -.11, .44, 0), "wK": (.60, .02, .42, 0)}
RIDE |= {"b" + k[1]: v for k, v in RIDE.items()} | {"bQ": (.62, -.09, .44, 0), "bB": (.56, .06, .43, 1)}
NAME = dict(zip("PRNBQK", ("pawn", "rook", "knight", "bishop", "queen", "king")))
trim = lambda p: p.crop(p.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
def chip(army, k, shout=""):   # the picture, and the chip's middle and width in it
    p = Image.open(f"{SRC}/chips/{army}-{NAME[k]}{shout}.png").convert("RGBA"); return p, p.width / 2, p.height * (.5 + .78 / 4.98), p.height * 2 / 4.98
def empties(army):
    """The six pieces with nobody on them, looking right."""
    got = parts("knocked" if army == "w" else "knocked-b", 5); b = np.array(got[3]); hh, ww = b.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]   # the mitre goes with the bishop's head
    b[(xx > ww * .335) & (yy < hh * ((.37 - .107 * (xx / ww - .35)) if army == "w" else .378)), 3] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((b[..., 3] > 40).astype(np.uint8)); b[lab != 1 + int(st[1:, 4].argmax()), 3] = 0; got[3] = Image.fromarray(b)
    k = parts("riders" if army == "w" else "riders-b", 3)[5]; got[5:] = [k.crop((0, round(k.height * .305), k.width, k.height))]   # the king never loses his head: his body is cut from the old one, the new head covers what is left
    return dict(zip("PRNBQK", map(trim, got)))

def pieces():
    for army in "wb":
        for k, base in empties(army).items():
            x, y, size, behind = RIDE[army + k]; c, cx, cy, wide = chip(army, k); z = base.height * size / wide; c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS); pad = base.height
            im = Image.new("RGBA", (base.width + 2 * pad, base.height + pad)); spot = (round(pad + base.width * x - cx * z), round(pad + base.height * y - cy * z)); lay = Image.new("RGBA", im.size); lay.paste(c, spot); body = Image.new("RGBA", im.size); body.paste(base, (pad, pad))
            if not behind:   # the chip's soft shadow on the piece
                sh = blur(np.roll(np.array(lay.getchannel("A")), (pad // 40, -pad // 60), (0, 1)).astype(np.float32), pad / 60) * .5 / 255; q = np.array(body).astype(np.float32); q[..., :3] *= 1 - sh[..., None]; body = Image.fromarray(q.astype(np.uint8), "RGBA")
            for q in ((lay, body) if behind else (body, lay)): im.alpha_composite(q)
            save(im, army + k, 620)
def clash():
    Image.fromarray(load("clash")).resize((1920, 1080), Image.LANCZOS).save(OUT + "clash.webp", quality=82, method=6)
    for army in "wb":
        for k, p in empties(army).items():
            if k != "K": save(p, f"x-{army}{k}", 560); save(chip(army, k, "-x")[0], f"h-{army}{k}", 420)
for d in DO: globals()[d]()
