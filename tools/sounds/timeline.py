# Timeline: Kevin's picks (2026-12-25). Theme C "Back to Today" and background 2 "Inside the Clock" become app files.
# The takes are in project files sounds/timeline/raw/ (back-b.npy = the finished loop he heard, no gap). usage: python3 timeline.py   -> site/audio/n-backtotoday, n-insidetheclock. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/timeline/raw/"
x = f.rd("theme-c.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("backtotoday", f.ends(x[a:b], .005, .3))
f.save("insidetheclock", np.load(RAW + "back-b.npy").astype("f8"))
