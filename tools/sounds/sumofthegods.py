# Sum of the Gods: Kevin's picks (2026-12-26). Theme C "Up in the Clouds" and background 1 "Lazy Olympus" become app files.
# The takes are in project files sounds/gods-maths/raw/ (back-a.npy = the finished loop he heard, no gap). usage: python3 sumofthegods.py   -> site/audio/n-upintheclouds, n-lazyolympus. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/gods-maths/raw/"
x = f.rd("theme-c.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); print("sound from", v[0] / f.SR, "to", v[-1] / f.SR)
f.save("upintheclouds", f.ends(x[max(0, v[0] - 400):v[-1] + 800], .03, .3))
f.save("lazyolympus", np.load(RAW + "back-a.npy").astype("f8"))
