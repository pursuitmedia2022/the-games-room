# Doodle Duel, Before Words: Kevin's pick (2026-12-26) "Ooga Ooga Draw" and the background tune made to match it.
# The takes are in project files sounds/doodle-duel/raw/ (theme-a.mp3 = the song, back.mp3 = the tune, cut here into a loop of whole bars).
# usage: python3 beforewords.py   -> site/audio/n-oogadraw, n-firesidestomp. Prints the numbers music.js needs.
import os
import numpy as np
import finalreel as f
from build import feats
RAW = "/mnt/project-files/sounds/doodle-duel/raw/"; SR = f.SR
f.RAW = RAW; rd = f.rd
x = rd("theme-a.mp3"); v = np.flatnonzero(abs(x).max(1) > .004); f.save("oogadraw", f.ends(x[max(0, v[0] - 400):v[-1] + 800], .003, .3))
if os.path.exists(RAW + "back.mp3"):
    x = rd("back.mp3"); BAR = 60 / 100 * 4; fe, _ = feats(x); w, best = 60, (9, 0, 0)
    for m in range(int(np.ceil(26 / BAR)), int(46 / BAR) + 1):  # the best-sounding join that is a whole number of bars
        L = m * BAR / .02
        for s in range(30, int(len(fe) - w - L - 25)):
            e = int(round(s + L)); c = ((fe[s - 30:s + 30] - fe[e - 30:e + 30]) ** 2).sum() / w - .1 * L / len(fe)
            if c < best[0]: best = (c, s * 882, s * 882 + int(round(m * BAR * SR)))
    c, s, e = best; A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
    e += max(range(-1300, 1300, 2), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
    y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2)
    f.save("firesidestomp", y); print("%.2f bars from %.2f s, match %.3f" % (len(y) / SR / BAR, s / SR, c), "levels", (np.sqrt((y[:len(y) // SR * SR] ** 2).mean(1).reshape(-1, SR).mean(1)) * 100).round().astype(int).tolist())
