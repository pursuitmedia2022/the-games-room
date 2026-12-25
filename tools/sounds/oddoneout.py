# Odd One Out: Kevin's picks (2026-12-25). Theme A "Chuck It Over the Side" and background 1 "Light Breeze" become app files.
# The takes are in project files sounds/odd-one-out/raw/ (back-a.npy = the finished loop he heard, no gap). usage: python3 oddoneout.py   -> site/audio/n-overtheside, n-lightbreeze. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/odd-one-out/raw/"
x = f.rd("theme-a.mp3"); p = abs(x).max(1); a, b = max(0, np.flatnonzero(p > p.max() * .01)[0] - 1500), np.flatnonzero(p > p.max() * .004)[-1] + 11025 # the take starts with four seconds of silence
f.save("overtheside", f.ends(x[a:b], .005, .3))
f.save("lightbreeze", np.load(RAW + "back-a.npy").astype("f8"))
