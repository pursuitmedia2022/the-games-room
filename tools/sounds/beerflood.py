# Last Orders (Beer Flood): Kevin picked song B, a stomping folk song (2026-12-26), then asked for its words to be about walking into a crazy pub. One matching background tune.
# The takes are in project files sounds/last-orders/raw/. usage: python3 beerflood.py   -> site/audio/n-crazypub, n-pubsession. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = "/mnt/project-files/sounds/last-orders/raw/"
x = f.rd("theme-crazy.mp3"); v = np.flatnonzero(abs(x).max(1) > .01)
f.save("crazypub", f.ends(x[max(0, v[0] - 400):v[-1] + 800], .005, .3))
x = f.rd("back.mp3")
# the whole band comes in after about 34 s and is twice as loud: bring that part down to the level of the start
lv = lambda a, b: np.sqrt((x[int(a * f.SR):int(b * f.SR)] ** 2).mean())
at = next(i for i in range(int(32 * f.SR), int(36 * f.SR), 441) if np.sqrt((x[i:i + 4410] ** 2).mean()) > 1.6 * lv(1, 32)); w = 1300
g = np.ones(len(x)); g[at:] = lv(1, 32) / lv(35, 54); g[at - w:at] = np.linspace(1, g[-1], w); x = x * g[:, None]
s, e, d = f.seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum())) # line the waves up, then blend the join
y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2)
f.save("pubsession", y); print("loop from %.2f s, score %.3f" % (s / f.SR, d))
