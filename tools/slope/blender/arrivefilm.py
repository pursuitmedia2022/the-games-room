"""The 10-second intro. python arrivefilm.py outdir [frames]   (the chorus starts with it; a beat is .4615 s)"""
import cv2, numpy as np, sys, os, json, math
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; FPS, LEN = 30, 10; frames = [int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(int(os.environ.get('P', 0)), FPS * LEN, int(os.environ.get('Q', 1))); os.makedirs(out, exist_ok=True); W, H = 1280, 720; BEAT = 60 / 130.01
SAY = "First one to the top wins"; CHIPS = "/home/user/the-games-room/site/img/chips/"; AV = json.loads(open("mock/av.js").read()[9:])
clamp = lambda v, a=0., b=1.: max(a, min(b, v)); ease = lambda t: (lambda t: t ** 3 * (t * (6 * t - 15) + 10))(clamp(t)); back = lambda t: 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
BG = cv2.imread("ar-bg.png"); m = cv2.imread("ar-meadow.png", -1); FG = m.copy(); FG[..., :3] = (m[..., :3].astype("f") * (m[..., 3:].astype("f") / 255)).astype("u1"); PH, PW = BG.shape[:2]
# who arrives: chip, where they stand, how big, when they land
WHO = [("dave-4", 985, 652, 158, 2.95), ("bea-3", 800, 634, 184, 3.35), ("nana-5", 610, 660, 172, 3.75), ("pete-2", 425, 636, 196, 4.15), ("fuzz-6", 245, 656, 160, 4.55)]
def pre(a): a = np.asarray(a).astype("f") / 255; a = a[..., [2, 1, 0, 3]].copy(); a[..., :3] *= a[..., 3:]; return a
def chip(n):
    im = Image.open(CHIPS + n + ".webp").convert("RGBA"); im.thumbnail((640, 640)); b = AV[n.split("-")[0]]; ck = im.width / (b[2] / 100); return pre(im), ck, im.width / 2 - (-b[0] / 100 + .5) * ck, im.height / 2 - (-b[1] / 100 + .5) * ck
CH = {w[0]: chip(w[0]) for w in WHO}
def bubble():
    f = ImageFont.truetype("fredoka.ttf", 84); tw = f.getlength(SAY); w, h = int(tw) + 140, 260; i = Image.new("RGBA", (w, h)); d = ImageDraw.Draw(i); ink = (18, 40, 78, 255)
    d.rounded_rectangle((10, 10, w - 10, 170), 80, fill=ink); d.polygon([(w / 2 - 52, 150), (w / 2 + 44, 150), (w / 2 - 14, 250)], fill=ink); d.rounded_rectangle((19, 19, w - 19, 161), 71, fill=(255, 253, 246, 255)); d.polygon([(w / 2 - 38, 155), (w / 2 + 30, 155), (w / 2 - 11, 228)], fill=(255, 253, 246, 255)); d.text((w / 2, 90), SAY, font=f, fill=ink, anchor="mm"); return pre(i)
BB = bubble()
def put(img, spr, cx, cy, kx, ky, rot=0, a=1.):
    h, w = spr.shape[:2]; r = math.radians(rot); c, s = math.cos(r), math.sin(r); A = np.array([[c * kx, s * ky], [-s * kx, c * ky]]); t = np.array([cx, cy]) - A @ [w / 2, h / 2]; R = 1.1 * max(w * kx, h * ky); x0, x1, y0, y1 = max(0, int(cx - R)), min(W, int(cx + R)), max(0, int(cy - R)), min(H, int(cy + R))
    if x1 <= x0 or y1 <= y0: return
    M = np.c_[A, t - [x0, y0]]; k = max(kx, ky); q = spr
    p = cv2.warpAffine(q, M, (x1 - x0, y1 - y0), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_LINEAR) * a; img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - p[..., 3:]) + p[..., :3] * 255
# halve the chips once, so that shrinking them stays smooth
def half(s, n): return cv2.resize(s, None, fx=n, fy=n, interpolation=cv2.INTER_AREA)
for k, (s, ck, ox, oy) in list(CH.items()): n = 260 / ck if ck > 260 else 1; CH[k] = (half(s, n), ck * n, ox * n, oy * n)
def view(I, x, y, vw, flags): s = W / (vw * PW); return cv2.warpAffine(I, np.array([[s, 0, W / 2 - x * PW * s], [0, s, H / 2 - y * PH * s]]), (W, H), flags=flags, borderMode=cv2.BORDER_REPLICATE)
G = np.random.default_rng(3); FL = [(G.random() * 1500, G.random() * 800, .8 + 2.2 * G.random(), .3 + .5 * G.random(), 30 + 50 * G.random()) for _ in range(90)]
for f in frames:
    t = f / FPS; u = ease((t - .1) / 2.4); vw = .40 + .59 * u - .03 * ease((t - 3.2) / 6.8); x, y = .578 + (.5 - .578) * u, .22 + (.5 - .22) * u + .012 * ease((t - 3.2) / 6.8); vis = lambda v, yy: yy
    e = ease((t - 8.9) / 2.2); vw *= 1 - .5 * e; x += (.578 - x) * e; y += (.24 - y) * e
    lim = vw / 2; x = clamp(x, lim, 1 - lim); y = clamp(y, lim, 1 - lim); img = view(BG, x, y, vw, cv2.INTER_AREA).astype("f"); near = 1 + .22 * (1 - u); fy = y - .07 * (1 - u); g = view(FG, x, fy, vw / near, cv2.INTER_AREA).astype("f"); a = g[..., 3:] / 255; img = img * (1 - a) + g[..., :3]
    # snow blowing off the peak
    s = W / (vw * PW); px, py = W / 2 + (.588 - x) * PW * s, H / 2 + (.135 - y) * PH * s; pl = np.zeros((H // 4, W // 4), "f"); r = np.random.default_rng(12)
    for i in range(60): q = (r.random() + t * (.16 + .1 * r.random())) % 1; cv2.circle(pl, (int((px + q * 300 * s * 1.6) / 4), int((py + (r.random() - .3) * 60 * s * (q + .15) * 2.2 + q * 50 * s) / 4)), max(1, int((5 + 20 * q) * s / 4)), 1., -1) if r.random() < .8 else None
    pl = cv2.resize(cv2.GaussianBlur(pl, (0, 0), 3.2 * s + 1), (W, H))[..., None] * .34 * np.clip(1 - (np.arange(W)[None, :, None] - px) / (520 * s), 0, 1) * (np.arange(W)[None, :, None] > px - 20 * s); img = img * (1 - pl) + 252 * pl
    for X, Y, r_, a_, v in FL: xx, yy = (X + t * v * 1.6) % 1500 - 100, (Y + t * v) % 800 - 40; o = np.array([255, 252, 248.]); x0, y0 = int(xx), int(yy); (3 < x0 < W - 4 and 3 < y0 < H - 4) and cv2.circle(img, (int(xx * 16), int(yy * 16)), int(r_ * 16), (255, 250, 246), -1, cv2.LINE_AA, 4)
    # the friends hop in, look up, listen, and race off
    for n, (nm, gx, gy, size, land) in sorted(enumerate(WHO), key=lambda q: q[1][2]):
        spr, ck, ox, oy = CH[nm]; k = size / ck; go = 8.55 + (.0, .1, .3, .18, .26)[n]; hop, sx, dy, rot = 0, 1, 0, 0; X = gx; st = land - 3 * BEAT
        if t < st: continue
        if t < land: q = (t - st) / (land - st); X = gx - (gx + 220) * (1 - q); p = (q * 3) % 1; dy = -math.sin(math.pi * p) * 62; hop = 1 - .10 * math.cos(2 * math.pi * p) ** 3; rot = -7 * math.cos(math.pi * p)
        elif t > go: q = t - go; X = gx + 1500 * q ** 1.7; p = (q / .30) % 1; dy = -math.sin(math.pi * p) * 46; rot = -13 * clamp(q * 5); hop = 1 - .08 * math.cos(2 * math.pi * p)
        else:
            q = t - land; hop = 1 - .16 * math.exp(-q * 7) * math.cos(q * 20); wow = ease((t - 4.75) / .45) * (1 - ease((t - 5.6) / .4)); b = abs(math.sin((t - land) * math.pi / BEAT)); talk = ease((t - 5.75) / .3) * (1 - ease((t - 8.1) / .3)); dy = -b * (7 + (12 * talk if n == 2 else 0)) * clamp(q * 2) * (1 - .8 * wow); rot = (5 if gx < 700 else -5) * wow * 1.6 + 2.2 * math.sin(q * math.pi / BEAT) * (1 - wow)
            if n != 2: rot += (6 if gx < 610 else -6) * -1 * talk * .8
            if t > 8.2: p = clamp((t - 8.2) / .3); hop *= 1 - .14 * math.sin(math.pi * p) # they crouch before they run
        zz = 1 - .10 * (-dy / 62); sh = np.zeros((90, 260), "f"); cv2.ellipse(sh, (130, 45), (int(size * .40 * zz), int(size * .085 * zz)), 0, 0, 360, 1., -1); sh = cv2.GaussianBlur(sh, (0, 0), 6) * .46; x0, y0 = int(X - 130 + size * .10), int(gy - 45 + size * .01); a0, a1, b0, b1 = max(0, x0), min(W, x0 + 260), max(0, y0), min(H, y0 + 90)
        if a1 > a0: q_ = sh[b0 - y0:b1 - y0, a0 - x0:a1 - x0, None]; img[b0:b1, a0:a1] = img[b0:b1, a0:a1] * (1 - q_) + np.array([120, 78, 58.]) * q_
        kx, ky = k * (2 - hop) , k * hop; cy = gy - size / 2 * hop + dy; r_ = math.radians(-rot); put(img, spr, X + (ox * math.cos(r_) - oy * math.sin(r_)) * k, cy + (ox * math.sin(r_) + oy * math.cos(r_)) * k, kx, ky, rot)
        # snow kicked up on landing and at the start of the run
        for t0, nn, sp in [(st + (land - st) * j / 3, 9, 70) for j in range(1, 4)] + [(go + .02, 26, 170), (go + .3, 18, 130)]:
            q = t - t0
            if 0 <= q < .55:
                r = np.random.default_rng(int(t0 * 100) + n); xx = X if t < land + .6 else gx + 1500 * max(0, t0 - go) ** 1.7; Lx = np.zeros((H, W), "u1")
                for _ in range(nn): an = -math.pi * r.random(); v = sp * (.4 + r.random()); cv2.circle(Lx, (int(16 * (xx + math.cos(an) * v * q * 1.7)), int(16 * (gy + math.sin(an) * v * q + 260 * q * q))), int(16 * (2 + 5 * r.random())), 255, -1, cv2.LINE_AA, 4)
                l_ = Lx[..., None] / 255. * (1 - q / .55) * .95; img = img * (1 - l_) + np.array([255, 250, 246.]) * l_
    tb = (t - 5.75) / .32; te = clamp((t - 8.35) / .18)
    if tb > 0 and te < 1: k = .60 * (back(clamp(tb)) if tb < 1 else 1) * (1 - te); put(img, BB, WHO[2][1] + 4, 660 - 172 - 74 - 40 * (1 - clamp(tb)) - 4 * math.sin(t * 3), max(k, .01), max(k, .01))
    cv2.imwrite(f"{out}/{f:04d}.jpg", np.clip(img, 0, 255).astype("u1"), [cv2.IMWRITE_JPEG_QUALITY, 94])
