# Get Off My Mountain!'s logo (Kevin 2026-12-26: "The summit... Just have the mountain with snow blowing off the peaks and letters a bit").
#   python3 tools/mountain/logo.py /mnt/project-files/concepts/mountain/logo/src/round2.png
# Cuts the top right logo of that painting off its black, with the flag as a piece of its own, and draws the blowing snow.
#   -> site/brand/games/get-off-my-mountain.webp (all of it), fx/get-off-my-mountain-{rock,flag,snow}.webp. The movement: summitLogo in lib/logofx.js.
# Needs opencv-python-headless, pillow and numpy.
import sys, os, cv2, numpy as np
OUT = os.path.join(os.path.dirname(__file__), "../../site/brand/games/")
BOX, FLAG = (1030, 60, 2030, 550), (1624, 75, 1695, 126)

im = cv2.imread(sys.argv[1])
fg = cv2.morphologyEx((im.max(axis=2) > 26).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 400]).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(1 - keep, connectivity=4)
for i in range(1, n):
    if st[i, 4] < 500: keep[lab == i] = 1
alpha = cv2.GaussianBlur(cv2.erode(keep * 255, np.ones((2, 2), np.uint8)), (3, 3), 0)
near = np.s_[76:132, 1610:1628]; alpha[near] = (alpha[near] * ((im[near].max(axis=2).astype(float) - 30) / 50).clip(0, 1)).astype(np.uint8) # no black round the flagpole
flag = np.zeros_like(alpha); flag[80:125, 1625:1700] = 255
def save(name, a, b): cv2.imwrite(OUT + name + ".webp", np.dstack([im, a])[b[1]:b[3], b[0]:b[2]], [cv2.IMWRITE_WEBP_QUALITY, 90])
save("get-off-my-mountain", alpha, BOX)
save("fx/get-off-my-mountain-rock", np.where(flag, 0, alpha), BOX)

# The flag: waves run through the cloth from the pole to the tip, bigger and bigger, with light on the folds. 1.2 seconds that loop. PAD leaves room above and below.
from PIL import Image
PAD, Z, N = 16, 3, 24
cloth = np.dstack([im, np.where(flag, alpha, 0)])[FLAG[1] - PAD:FLAG[3] + PAD, FLAG[0]:FLAG[2]].astype(np.float32)
cloth[..., 3] *= ((cloth[..., 2] - 45) / 50).clip(0, 1) # only what is red: not the black between it and the pole
cloth[..., :3] *= cloth[..., 3:] / 255; cloth = cv2.resize(cloth, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC)
gy, gx = np.mgrid[0:cloth.shape[0], 0:cloth.shape[1]].astype(np.float32); u = gx / cloth.shape[1]; grow = np.minimum(1, u * 1.5) ** .9; wav = []
for k in range(N):
    a = 2 * np.pi * (1.25 * u - k / N); b = 2 * np.pi * (2.3 * u - 2 * k / N) + 1
    dy = Z * grow * (7.5 * np.sin(a) + 2.4 * np.sin(b)); dx = Z * grow * 2.5 * (1 + np.cos(a * 1 + .6))
    f = cv2.remap(cloth, gx + dx, gy + dy, cv2.INTER_CUBIC, borderValue=0).clip(0, 255); al = f[..., 3:]
    rgb = f[..., :3] / np.maximum(al, 1) * 255 * (1 + .42 * np.minimum(1, u * 4) * np.cos(a + .5))[..., None]
    wav.append(Image.fromarray(np.dstack([rgb[..., ::-1].clip(0, 255), al]).astype(np.uint8), "RGBA").resize((cloth.shape[1] * 2 // Z, cloth.shape[0] * 2 // Z), Image.LANCZOS))
wav[0].save(OUT + "fx/get-off-my-mountain-flag.webp", save_all=True, append_images=wav[1:], duration=50, loop=0, quality=80, method=4)
print("flag box, % of the logo:", [round(v, 2) for v in ((FLAG[0] - BOX[0]) / 10, (FLAG[1] - PAD - BOX[1]) / 4.9, (FLAG[2] - FLAG[0]) / 10, (FLAG[3] - FLAG[1] + 2 * PAD) / 4.9)])

# The blowing snow: powder is torn off the snowy skyline (tips most of all), carried off to the right by a gusty wind and thins out. Six seconds that loop.
rock = np.where(flag, 0, alpha)[BOX[1]:BOX[3], BOX[0]:BOX[2]]; art = im[BOX[1]:BOX[3], BOX[0]:BOX[2]].astype(int)
rock[:70, 560:625] = 0 # no snow on the flagpole
WIND = (60, -30, 1120, 450); K, FPS, SEC = .55, 14, 6.0 # the box of the snow in the logo's own pixels; scale; frames a second; length
r = np.random.default_rng(7); src = []
for x in range(90, 912):
    col = np.flatnonzero(rock[:, x] > 128)
    if not len(col): continue
    y = col[0]; around = [np.flatnonzero(rock[:, c] > 128)[0] for c in range(x - 22, x + 23, 4)] # how far it sticks up
    if y > 400 or (x < 440 and art[y + 4, x, 0] + 25 < art[y + 4, x, 2]): continue # not the foot, and not the gold words
    src.append((x, y, (.3 + min(1.6, max(0, np.mean(around) - y) / 11)) * (2.6 if 575 < x < 610 else 1)))
# the letters under the gold words and in front of the big peak have snow of their own
src += [(x + d, y + abs(d) * .7, w) for x, y, w in [(189, 316, 1.6), (286, 276, 1.9), (378, 224, 1.9), (475, 198, 1.9), (572, 210, 1.3), (619, 213, 1.3), (703, 205, 1.6)] for d in range(-16, 17, 4)]
src = np.array(src); N = 30000
pick = src[r.choice(len(src), N, p=src[:, 2] / src[:, 2].sum())]
born, life, big, lift, own = r.uniform(0, SEC, N), r.gamma(3, .24, N).clip(.25, 1.9), r.random(N), r.normal(0, 1, N), r.uniform(.7, 1.25, N)
summit = (pick[:, 1] < 130); life[summit] *= 1.35
w = 2 * np.pi / SEC
gust = lambda t, x: .62 + .30 * np.sin(w * t - x / 170) + .20 * np.sin(2 * w * t - x / 110 + 1.3)
alive = r.random(N) < gust(born, pick[:, 0]).clip(.12, 1) # it comes off in gusts, which travel from left to right
W, H = int((WIND[2] - WIND[0]) * K), int((WIND[3] - WIND[1]) * K); STEP = 1 / (FPS * 5); frames = [[np.zeros((H, W), np.float32) for _ in range(2)] for _ in range(int(FPS * SEC))]
px, py = pick[:, 0] + r.normal(0, 3, N), pick[:, 1] + r.uniform(-1, 5, N)
for k in range(int(1.9 * 1.35 / STEP)):
    age = k * STEP; t = born + age; on = alive & (age < life); g = gust(t, px).clip(.3, 1.2)
    px = px + STEP * own * (90 + 210 * min(1, age * 4)) * g
    py = py + STEP * (lift * 20 - 34 * np.exp(-age * 3) + 30 * age + 46 * np.sin(px / 34 + w * 2 * t) * min(1, age * 2) + 30 * np.sin(px / 15 - py / 22 + w * 3 * t) * min(1, age * 2))
    f = age / life; a = np.minimum(1, f * 9) * (1 - f).clip(0) ** 1.4
    fr = (np.floor((t % SEC) * FPS).astype(int)) % len(frames); X, Y = ((px - WIND[0]) * K).astype(int), ((py - WIND[1]) * K).astype(int)
    on &= (X >= 0) & (X < W) & (Y >= 0) & (Y < H)
    for i in np.flatnonzero(on): frames[fr[i]][0 if big[i] < .07 else 1][Y[i], X[i]] += a[i]
out = []
fade = np.minimum(1, np.arange(W)[::-1] / 45)[None, :] * np.minimum(1, np.arange(H) / 14)[:, None]
for fleck, haze in frames:
    v = cv2.GaussianBlur(fleck, (0, 0), .65) * 1.0 + cv2.GaussianBlur(haze, (0, 0), 1.9, sigmaY=1.3) * .85 + cv2.GaussianBlur(haze, (0, 0), 5, sigmaY=3.2) * .95
    a8 = ((1 - np.exp(-v)) * .92 * fade * 255).astype(np.uint8); a8[a8 < 5] = 0
    out.append(Image.fromarray(np.dstack([np.full((H, W, 3), (244, 250, 255), np.uint8), a8]), "RGBA"))
out[0].save(OUT + "fx/get-off-my-mountain-snow.webp", save_all=True, append_images=out[1:], duration=int(1000 / FPS), loop=0, quality=40, alpha_quality=76, method=4)
print("snow box, % of the logo:", [round(100 * v, 2) for v in (WIND[0] / 1000, WIND[1] / 490, (WIND[2] - WIND[0]) / 1000, (WIND[3] - WIND[1]) / 490)])
