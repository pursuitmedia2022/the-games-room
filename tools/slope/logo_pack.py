# Uphill Battle's logo, the ice letters (Kevin 2026-12-28: "Logo 2"), with what he asked for on the ones before it: "snow and wind coming off the top of it, flag waving".
#   python tools/slope/logo_pack.py ice.png flag-prefix     (both drawn by tools/slope/blender/icelogo.py: "rock" at 1600 wide, and "flag", 24 frames)
#   -> site/brand/games/uphill-battle.webp (all of it, standing still), fx/uphill-battle-{ice,flag,snow}.webp. The movement: summitLogo in js/lib/logofx.js, places in css/logofx.css.
# Needs opencv-python-headless, pillow and numpy.
import sys, os, cv2, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/games/")
BOX = (274, 22, 1326, 772); LW = 1000; LH = round(LW * (BOX[3] - BOX[1]) / (BOX[2] - BOX[0])); K0 = LW / (BOX[2] - BOX[0])
small = lambda i, k=1: i.resize((round(i.width * K0 * k), round(i.height * K0 * k)), Image.LANCZOS)
iceim = Image.open(sys.argv[1]).convert("RGBA").crop(BOX); flags = [Image.open(f"{sys.argv[2]}-{k:02d}.png").convert("RGBA").crop(BOX) for k in range(24)]
whole = iceim.copy(); whole.alpha_composite(flags[3]); small(whole).save(OUT + "uphill-battle.webp", quality=88, method=6); small(iceim).save(OUT + "fx/uphill-battle-ice.webp", quality=88, method=6)
bb = [f.getbbox() for f in flags]; fb = (min(b[0] for b in bb) - 2, min(b[1] for b in bb) - 2, max(b[2] for b in bb) + 2, max(b[3] for b in bb) + 2)
fl = [small(f.crop(fb), 1.4) for f in flags]; fl[0].save(OUT + "fx/uphill-battle-flag.webp", save_all=True, append_images=fl[1:], duration=50, loop=0, quality=80, method=4)
W0, H0 = BOX[2] - BOX[0], BOX[3] - BOX[1]
print("ratio", LW / LH, "| flag box, % of the logo:", [round(100 * v, 2) for v in (fb[0] / W0, fb[1] / H0, (fb[2] - fb[0]) / W0, (fb[3] - fb[1]) / H0)])

# The blowing snow: powder is torn off the snow lying on both words, carried off to the right by a gusty wind and thins out. Six seconds that loop.
art = np.asarray(small(iceim)).astype(int); al = art[..., 3] > 128; snowy = al & (art[..., 2] + 5 > art[..., 0]) & (art[..., :3].mean(2) > 150)
WIND = (0, 0, 1080, 640); K, FPS, SEC = .5, 12, 6.0 # the box of the snow in the logo's own pixels; scale; frames a second; length
r = np.random.default_rng(7); src = []
for x in range(6, 994):
    if 480 < x < 520: tops = np.flatnonzero(snowy[230:, x]) + 230 # not off the flagpole
    else: tops = np.flatnonzero(snowy[120:, x]) + 120
    tops = [y for y in tops if y < 460 and not al[y - 4, x]]
    if tops: src.append((x, tops[0], 1.))
    low = [y for y in tops if y > tops[0] + 60]
    if low: src.append((x, low[0], .7))
src = np.array(src); N = 30000; pick = src[r.choice(len(src), N, p=src[:, 2] / src[:, 2].sum())]
born, life, big, lift, own = r.uniform(0, SEC, N), r.gamma(3, .24, N).clip(.25, 1.9), r.random(N), r.normal(0, 1, N), r.uniform(.7, 1.25, N)
w = 2 * np.pi / SEC
gust = lambda t, x: .62 + .30 * np.sin(w * t - x / 170) + .20 * np.sin(2 * w * t - x / 110 + 1.3)
alive = r.random(N) < gust(born, pick[:, 0]).clip(.12, 1) # it comes off in gusts, which travel from left to right
W, H = int((WIND[2] - WIND[0]) * K), int((WIND[3] - WIND[1]) * K); STEP = 1 / (FPS * 5); frames = np.zeros((int(FPS * SEC), 2, H, W), np.float32)
px, py = pick[:, 0] + r.normal(0, 3, N), pick[:, 1] + r.uniform(-1, 5, N)
for k in range(int(1.9 / STEP)):
    age = k * STEP; t = born + age; on = alive & (age < life); g = gust(t, px).clip(.3, 1.2)
    px = px + STEP * own * (90 + 210 * min(1, age * 4)) * g
    py = py + STEP * (lift * 20 - 34 * np.exp(-age * 3) + 30 * age + 46 * np.sin(px / 34 + w * 2 * t) * min(1, age * 2) + 30 * np.sin(px / 15 - py / 22 + w * 3 * t) * min(1, age * 2))
    f = age / life; a = np.minimum(1, f * 9) * (1 - f).clip(0) ** 1.4
    fr = (np.floor((t % SEC) * FPS).astype(int)) % len(frames); X, Y = ((px - WIND[0]) * K).astype(int), ((py - WIND[1]) * K).astype(int); on &= (X >= 0) & (X < W) & (Y >= 0) & (Y < H)
    for n in (0, 1): m = on & ((big >= .07) == n); np.add.at(frames, (fr[m], n, Y[m], X[m]), a[m] * 1.5)
out = []; fade = np.minimum(1, np.arange(W)[::-1] / 45)[None, :] * np.minimum(1, np.arange(H) / 14)[:, None]
for fleck, haze in frames:
    v = cv2.GaussianBlur(fleck, (0, 0), .65) * 1.0 + cv2.GaussianBlur(haze, (0, 0), 1.9, sigmaY=1.3) * .85 + cv2.GaussianBlur(haze, (0, 0), 5, sigmaY=3.2) * .95
    a8 = ((1 - np.exp(-v)) * .92 * fade * 255).astype(np.uint8); a8[a8 < 5] = 0
    out.append(Image.fromarray(np.dstack([np.full((H, W, 3), (244, 250, 255), np.uint8), a8]), "RGBA"))
out[0].save(OUT + "fx/uphill-battle-snow.webp", save_all=True, append_images=out[1:], duration=int(1000 / FPS), loop=0, quality=40, alpha_quality=70, method=4)
print("snow box, % of the logo:", [round(100 * v, 2) for v in (WIND[0] / LW, WIND[1] / LH, (WIND[2] - WIND[0]) / LW, (WIND[3] - WIND[1]) / LH)])
