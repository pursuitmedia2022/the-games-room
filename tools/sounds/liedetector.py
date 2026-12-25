# Lie Detector: Kevin's picks (2026-12-25). Theme C "Here Comes the Gunge" and background 1 "Bubble and Tick" become app files.
# The takes are in project files sounds/lie-detector/raw/ (back-a.npy = the finished loop he heard, no gap). usage: python3 liedetector.py   -> site/audio/n-gunge, n-bubbleandtick. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/lie-detector/raw/"
x = f.rd("theme-c.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("gunge", f.ends(x[a:b], .005, .3))
f.save("bubbleandtick", np.load(RAW + "back-a.npy").astype("f8"))
