"""Puts the sky, the view, the summit and the winner together. python filmcomp.py outdir [frames,...]   WHO=nana-5 CHEER="ANN WINS!" """
import cv2, numpy as np, sys, os, json, math
from camera import cam_at, N, LAND, clamp, ease, smoother
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import map_coordinates
out = sys.argv[1]; frames = [int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(int(os.environ.get('P', 0)), N, int(os.environ.get('Q', 1))); os.makedirs(out, exist_ok=True); W, H = 1280, 720; SUN = math.radians(11)
WHO, CHEER = os.environ.get("WHO", "nana-5"), os.environ.get("CHEER", "ANN WINS!"); AV = json.loads(open("mock/av.js").read()[9:])
def pano(n): a = cv2.imread(n, -1).astype("f") / 255; a[..., :3] *= a[..., 3:]; return a
D, R = pano("pano-dawn.png"), pano("pano-sunrise.png"); PH, PW = D.shape[:2]; LAT0, LAT1 = math.radians(-50), math.radians(32)
jj, ii = np.mgrid[0:H, 0:W].astype("f"); lat_ = np.random.default_rng(40).random((64, 256))
def nz(a, b, s): return cv2.remap(np.roll(lat_, s * 7, 1).astype("f"), np.mod(a, 256).astype("f"), np.mod(b, 64).astype("f"), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP) * 2 - 1
# the sky is painted once all the way round, dark and light, then turned
AZ, EL = np.meshgrid(np.linspace(-math.pi, math.pi, 3600), np.linspace(math.radians(60), math.radians(-12), 720)); 
def grad(stops): t = np.degrees(EL); return np.stack([np.interp(t, [s[0] for s in stops], [s[1][2 - i] / 255 for s in stops]) for i in range(3)], -1).astype("f")
c = sum(.55 ** i * nz(((AZ + math.pi) / (2 * math.pi)) * 32 * 2 ** i, EL * 26 * 2 ** i + i * 5, i + 1) for i in range(5)) / 2; bank = np.clip((c - .04) * 3.2, 0, 1) * np.clip((np.degrees(EL) + 2) / 5, 0, 1) * np.clip(1 - (np.degrees(EL) - 14) / 26, 0, 1); near = np.exp(-(AZ / 1.0) ** 2)
m_ = np.clip((np.abs(AZ) - 2.5) / .6, 0, 1); bank = bank * (1 - m_) + bank[:, ::-1] * 0 + m_ * .5 * (bank + bank[:, ::-1])
def night():
    s = grad([(-12, (150, 150, 200)), (0, (138, 140, 205)), (8, (84, 100, 186)), (25, (34, 52, 130)), (60, (12, 22, 70))]); g = near[..., None] * np.exp(-(np.clip(np.degrees(EL), 0, 90) / 9))[..., None]; s = s + g * (np.array([.28, .34, .80]) - s) * .8
    r = np.random.default_rng(4); s2 = s.copy()
    for _ in range(900): y, x = int(r.integers(0, 520)), int(r.integers(2, 3598)); k = r.random() ** 3; cv2.circle(s2, (x, y), 1 if k < .6 else 2, (1, 1, 1), -1, cv2.LINE_AA) if k > .05 else None
    st = np.clip((np.degrees(EL) - 9) / 14, 0, 1)[..., None]; s = s * (1 - .8 * st) + s2 * .8 * st; return s + (np.array([.62, .46, .46]) - s) * (bank * .4)[..., None]
def day():
    s = grad([(-12, (255, 206, 150)), (0, (255, 206, 150)), (5, (250, 178, 150)), (14, (190, 158, 192)), (30, (96, 128, 206)), (60, (38, 74, 160))]); g = np.exp(-(AZ / .75) ** 2)[..., None] * np.exp(-(np.clip(np.degrees(EL), 0, 90) / 11))[..., None]; s = s + (np.array([.36, .74, 1.0]) - s) * g * .85
    lit = np.stack([.50 + .05 * near, .60 + .16 * near, .98 + 0 * near], -1); return s + (lit - s) * (bank * .72)[..., None]
SN, SD = night().astype("f"), day().astype("f")
im = Image.open(f"/home/user/the-games-room/site/img/chips/{WHO}.webp").convert("RGBA"); b = AV[WHO.split("-")[0]]; bw = im.width / (b[2] / 100); im.thumbnail((700, 700)); 
CH = np.asarray(im).astype("f") / 255; CH = CH[..., [2, 1, 0, 3]].copy(); CH[..., :3] *= CH[..., 3:]; ck = CH.shape[1] / (b[2] / 100) # the chip's own width, in picture pixels
font = lambda s: ImageFont.truetype("alfa.ttf", s)
def word(txt, size, fill, ink=(13, 33, 64)): f = font(size); w = int(f.getlength(txt)) + 80; i = Image.new("RGBA", (w, size + 90)); d = ImageDraw.Draw(i); d.text((40, 30), txt, font=f, fill=(*ink, 255), stroke_width=9, stroke_fill=(*ink, 255)); d.text((40, 24), txt, font=f, fill=(*fill, 255)); a = np.asarray(i).astype("f") / 255; a = a[..., [2, 1, 0, 3]].copy(); a[..., :3] *= a[..., 3:]; return a
WD = word(CHEER, 104, (255, 216, 115))
def put(img, spr, cx, cy, k, a=1., rot=0):
    h, w = spr.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, k); M[:, 2] += [cx - w / 2, cy - h / 2]; s = cv2.warpAffine(spr, M, (W, H), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_LINEAR) * a; return img * (1 - s[..., 3:]) + s[..., :3]
P = np.random.default_rng(9)
TRACK = {}; BARE = os.environ.get('BARE')
for f in frames:
    c = cam_at(f); t, k = c["t"], c["light"]; fw = c["fwd"]; r = np.cross(fw, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, fw); F = c["lens"] / 36 * W
    d = fw[None, None] + r * ((ii - W / 2) / F)[..., None] - u * ((jj - H / 2) / F)[..., None]; d /= np.linalg.norm(d, axis=-1, keepdims=True); az = np.arctan2(d[..., 0], d[..., 1]) - SUN; az = (az + math.pi) % (2 * math.pi) - math.pi; el = np.arcsin(d[..., 2])
    sx, sy = ((az / (2 * math.pi) + .5) * 3600).astype("f"), ((math.radians(60) - el) / math.radians(72) * 720).astype("f"); lk = lambda I, x, y: cv2.remap(I, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    sky = lk(SN, sx, np.clip(sy, 0, 718)) * (1 - k) + lk(SD, sx, np.clip(sy, 0, 718)) * k
    # the sun itself
    se = math.radians(-3.0 + 8.2 * ease((t - 6) / 8)); s = np.array([math.sin(SUN) * math.cos(se), math.cos(SUN) * math.cos(se), math.sin(se)]); ang = np.degrees(np.arccos(np.clip(d @ s, -1, 1))); rise = clamp((t - 6.5) / 3)
    disc = np.clip((1.9 - ang) / .12, 0, 1) * rise; halo = (.85 * np.exp(-ang / 3.2) + .42 * np.exp(-ang / 13)) * rise
    sky = sky + (np.array([.80, .95, 1.0]) - sky) * disc[..., None]; sky = sky + np.array([.22, .55, 1.0]) * halo[..., None] * .8
    px, py = ((az / (2 * math.pi) + .5) * PW).astype("f"), ((LAT1 - el) / (LAT1 - LAT0) * PH).astype("f"); g = lk(D, px, np.clip(py, 0, PH - 2)) * (1 - k) + lk(R, px, np.clip(py, 0, PH - 2)) * k; g[py < 0] = 0
    img = sky * (1 - g[..., 3:]) + g[..., :3]; warm = halo[..., None] * np.array([.10, .30, .62]) * .55; img = img + warm * g[..., 3:]
    top = cv2.imread(f"sm/{f:04d}.png", -1).astype("f") / 255; top[..., :3] *= top[..., 3:]; img = img * (1 - top[..., 3:]) + top[..., :3]
    # the winner, always facing us
    q = c["hero"] - c["pos"]; z = q @ fw; hx, hy = W / 2 + (q @ r) / z * F, H / 2 - (q @ u) / z * F; dia = 1.24 / z * F; kk = dia / ck; tint = np.array([1, .86, .74]) * (1 - k) * .82 + np.array([.86, .94, 1.0]) * k + (1 - k) * .0; spr = CH.copy(); spr[..., :3] *= tint
    cxs, cys = (-b[0] / 100 + .5) * ck, (-b[1] / 100 + .5) * ck; ox, oy = (CH.shape[1] / 2 - cxs) * kk, (CH.shape[0] / 2 - cys) * kk; rot = -360 * smoother(c["hop"]) * 0 + 12 * math.sin((t - LAND) * math.pi / .923) * clamp((t - LAND - .5) * 2) * (1 - .6 * ease((t - 11) / 2))
    a = math.radians(-rot); rx, ry = ox * math.cos(a) - oy * math.sin(a), ox * math.sin(a) + oy * math.cos(a)
    TRACK[f] = [round(float(v), 4) for v in (hx / W, hy / H, dia / W, rot, k)]
    if BARE: spr = spr * 0
    pic = put(img, spr, hx + rx, hy + ry, kk, 1, rot); hide = top[..., 3:] if t < .75 else 0; img = pic * (1 - hide) + img * hide if t < .75 else pic
    # snow thrown up when the flag goes in, and a little drifting past
    pq = np.array([0, 0, .1]) - c["pos"]; pz = pq @ fw; bx, by = W / 2 + (pq @ r) / pz * F, H / 2 - (pq @ u) / pz * F; tt = t - LAND; lay = np.zeros((H, W, 1), "f"); G = np.random.default_rng(5)
    if 0 <= tt < 1.3:
        for i in range(90): an = -math.pi * G.random(); v = 90 + 340 * G.random(); rr = 2 + 7 * G.random() ** 2; x, y = bx + math.cos(an) * v * tt * 1.2, by + math.sin(an) * v * tt + 520 * tt * tt; cv2.circle(lay, (int(x * 16), int(y * 16)), int(rr * 16), clamp(1.3 - tt), -1, cv2.LINE_AA, 4)
    spin = math.atan2(fw[0], fw[1])
    for i in range(70): x = (G.random() * 2400 - spin * F * (.6 + .5 * G.random()) + t * 60) % 2400 - 400; y = (G.random() * 900 + t * (40 + 60 * G.random())) % 900 - 80; cv2.circle(lay, (int(x * 16), int(y * 16)), int((1 + 2.6 * G.random()) * 16), .35 + .4 * G.random(), -1, cv2.LINE_AA, 4)
    lay = lay.reshape(H, W, 1); img = img * (1 - lay) + np.array([1, .95, .92]) * (.75 + .25 * k) * lay
    gl = cv2.GaussianBlur(cv2.resize(np.clip(img - .86, 0, None).astype("f"), (320, 180)), (0, 0), 9); img = img + cv2.resize(gl, (W, H)) * .9
    ta = clamp((t - 11.2) / .35)
    if ta > 0 and not BARE: img = put(img, WD, W / 2, 96, min(1, 1100 / WD.shape[1]) * (.6 + .4 * (1 + 2.2 * (ta - 1) ** 3 + 1.2 * (ta - 1) ** 2)), ta)
    fade = min(1, t / .3); img = img * fade + np.array([.55, .30, .16]) * .6 * (1 - fade)
    cv2.imwrite(f"{out}/{f:04d}.jpg", np.clip(img * 255, 0, 255).astype("u1"), [cv2.IMWRITE_JPEG_QUALITY, 94])

if BARE: json.dump(TRACK, open(f'{out}-track-{frames[0]}.json', 'w'))
