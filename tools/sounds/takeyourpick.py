# Take Your Pick: Kevin's picks (2026-12-25). Theme B "Up, Up, Up" and background 4 "Backstage Pass" become app files.
# The takes are in project files sounds/take-your-pick/raw/ (back-d.npy = the finished loop he heard, no gap). usage: python3 takeyourpick.py   -> site/audio/n-upupup, n-backstagepass. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/take-your-pick/raw/"
x = f.rd("theme-b.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("upupup", f.ends(x[a:b], .005, .3))
f.save("backstagepass", np.load(RAW + "back-d.npy").astype("f8"))
