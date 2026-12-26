# Uphill Battle's logo (Kevin 2026-12-26: "Ok uphill battle i like. get the snow coming off the edges like the old logo and the flag waving"; of the old one: "Just have the mountain with snow blowing off the peaks and letters a bit").
#   python tools/slope/logo_pack.py rock.png flag-prefix     (both rendered by tools/slope/blender/logo.py: "rock" at 1600 wide, and "flag", 24 frames)
#   -> site/brand/games/uphill-battle.webp (all of it, standing still), fx/uphill-battle-{rock,flag,snow}.webp. The movement: summitLogo in js/lib/logofx.js, places in css/logofx.css.
# Needs opencv-python-headless, pillow and numpy.
import sys, os, cv2, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/games/")
BOX = (96, 8, 1506, 794); LW = 1000; LH = round(LW * (BOX[3] - BOX[1]) / (BOX[2] - BOX[0])); K0 = LW / (BOX[2] - BOX[0])
small = lambda i, k=1: i.resize((round(i.width * K0 * k), round(i.height * K0 * k)), Image.LANCZOS)
rockim = Image.open(sys.argv[1]).convert("RGBA").crop(BOX); flags = [Image.open(f"{sys.argv[2]}-{k:02d}.png").convert("RGBA").crop(BOX) for k in range(24)]
whole = rockim.copy(); whole.alpha_composite(flags[3]); small(whole).save(OUT + "uphill-battle.webp", quality=88, method=6); small(rockim).save(OUT + "fx/uphill-battle-rock.webp", quality=88, method=6)
bb = [f.getbbox() for f in flags]; fb = (min(b[0] for b in bb) - 2, min(b[1] for b in bb) - 2, max(b[2] for b in bb) + 2, max(b[3] for b in bb) + 2)
fl = [small(f.crop(fb), 1.4) for f in flags]; fl[0].save(OUT + "fx/uphill-battle-flag.webp", save_all=True, append_images=fl[1:], duration=50, loop=0, quality=80, method=4)
W0, H0 = BOX[2] - BOX[0], BOX[3] - BOX[1]
print("ratio", LW / LH, "| flag box, % of the logo:", [round(100 * v, 2) for v in (fb[0] / W0, fb[1] / H0, (fb[2] - fb[0]) / W0, (fb[3] - fb[1]) / H0)])

# The blowing snow: powder is torn off the snowy skyline (tips most of all), carried off to the right by a gusty wind and thins out. Six seconds that loop.
art = np.asarray(small(rockim)).astype(int); rock = art[..., 3].copy(); rock[:86, 500:560] = 0 # no snow on the flagpole
WIND = (60, 0, 1080, 540); K, FPS, SEC = .5, 12, 6.0 # the box of the snow in the logo's own pixels; scale; frames a second; length
r = np.random.default_rng(7); src = []
for x in range(30, 970):
    col = np.flatnonzero(rock[:, x] > 128)
    if not len(col): continue
    y = col[0]; tops = [np.flatnonzero(rock[:, c] > 128) for c in range(max(0, x - 22), min(LW, x + 23), 4)]; around = [t[0] for t in tops if len(t)]
    if y > 500 or art[y + 4, x, 2] + 25 < art[y + 4, x, 0]: continue # not the foot, and not the gold words
    src.append((x, y, (.3 + min(1.6, max(0, np.mean(around) - y) / 11)) * (2.6 if 515 < x < 550 else 1)))
src += [(x + d, y + abs(d) * .4, w) for x, y, w in [(174, 355, 1.6), (322, 312, 1.6), (427, 264, 1.6), (551, 242, 1.7), (649, 285, 1.5), (829, 350, 1.6)] for d in range(-24, 25, 4)] # the letters have snow of their own
src = np.array(src); N = 26000; pick = src[r.choice(len(src), N, p=src[:, 2] / src[:, 2].sum())]
born, life, big, lift, own = r.uniform(0, SEC, N), r.gamma(3, .24, N).clip(.25, 1.9), r.random(N), r.normal(0, 1, N), r.uniform(.7, 1.25, N)
summit = (pick[:, 1] < 150); life[summit] *= 1.35; w = 2 * np.pi / SEC
gust = lambda t, x: .62 + .30 * np.sin(w * t - x / 170) + .20 * np.sin(2 * w * t - x / 110 + 1.3)
alive = r.random(N) < gust(born, pick[:, 0]).clip(.12, 1) # it comes off in gusts, which travel from left to right
W, H = int((WIND[2] - WIND[0]) * K), int((WIND[3] - WIND[1]) * K); STEP = 1 / (FPS * 5); frames = [[np.zeros((H, W), np.float32) for _ in range(2)] for _ in range(int(FPS * SEC))]
px, py = pick[:, 0] + r.normal(0, 3, N), pick[:, 1] + r.uniform(-1, 5, N)
for k in range(int(1.9 * 1.35 / STEP)):
    age = k * STEP; t = born + age; on = alive & (age < life); g = gust(t, px).clip(.3, 1.2)
    px = px + STEP * own * (90 + 210 * min(1, age * 4)) * g
    py = py + STEP * (lift * 20 - 34 * np.exp(-age * 3) + 30 * age + 46 * np.sin(px / 34 + w * 2 * t) * min(1, age * 2) + 30 * np.sin(px / 15 - py / 22 + w * 3 * t) * min(1, age * 2))
    f = age / life; a = np.minimum(1, f * 9) * (1 - f).clip(0) ** 1.4
    fr = (np.floor((t % SEC) * FPS).astype(int)) % len(frames); X, Y = ((px - WIND[0]) * K).astype(int), ((py - WIND[1]) * K).astype(int); on &= (X >= 0) & (X < W) & (Y >= 0) & (Y < H)
    for i in np.flatnonzero(on): frames[fr[i]][0 if big[i] < .07 else 1][Y[i], X[i]] += a[i]
out = []; fade = np.minimum(1, np.arange(W)[::-1] / 45)[None, :] * np.minimum(1, np.arange(H) / 14)[:, None]
for fleck, haze in frames:
    v = cv2.GaussianBlur(fleck, (0, 0), .65) * 1.0 + cv2.GaussianBlur(haze, (0, 0), 1.9, sigmaY=1.3) * .85 + cv2.GaussianBlur(haze, (0, 0), 5, sigmaY=3.2) * .95
    a8 = ((1 - np.exp(-v)) * .92 * fade * 255).astype(np.uint8); a8[a8 < 5] = 0
    out.append(Image.fromarray(np.dstack([np.full((H, W, 3), (244, 250, 255), np.uint8), a8]), "RGBA"))
out[0].save(OUT + "fx/uphill-battle-snow.webp", save_all=True, append_images=out[1:], duration=int(1000 / FPS), loop=0, quality=40, alpha_quality=70, method=4)
print("snow box, % of the logo:", [round(100 * v, 2) for v in (WIND[0] / LW, WIND[1] / LH, (WIND[2] - WIND[0]) / LW, (WIND[3] - WIND[1]) / LH)])
