# Double Bill: Kevin's picks (2026-12-25). Theme Q "Gerald's Gold" (it replaced H, Temple of Popcorn, the same day) and background 1 "Jungle Tiptoe" become app files.
# The takes are in project files sounds/double-bill/raw/ (back-a.npy = the finished loop he heard, no gap). usage: python3 doublebill.py   -> site/audio/n-geraldsgold, n-jungletiptoe. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/double-bill/raw/"
x = f.rd("theme-q.mp3"); v = np.flatnonzero(abs(x).max(1) > .004); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("geraldsgold", f.ends(x[a:b], .005, .3))
f.save("jungletiptoe", np.load(RAW + "back-a.npy").astype("f8"))
