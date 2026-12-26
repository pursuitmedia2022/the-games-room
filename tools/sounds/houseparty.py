# Balls Deep, The Parents Are Away: Kevin's song (2026-12-26), A "The Parents Are Away", and the tune under the game, "Act Normal".
# The takes are in project files sounds/balls-deep/raw/. usage: python3 houseparty.py   -> site/audio/n-parentsaway, n-actnormal. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = "/mnt/project-files/sounds/balls-deep/raw/"
x = f.rd("theme-a.mp3"); v = np.flatnonzero(abs(x).max(1) > .01)
f.save("parentsaway", f.ends(x[max(0, v[0] - 400):v[-1] + 800], .005, .3))
x = f.rd("back.mp3"); s, e, d = f.seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2)
f.save("actnormal", y); print("seam", round(d, 3))
print("loudness by second", (np.sqrt((y[:len(y) // f.SR * f.SR] ** 2).mean(1).reshape(-1, f.SR).mean(1)) * 100).round(1).tolist())
