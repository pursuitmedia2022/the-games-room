# Full House: Kevin's picks (2026-12-25). Theme B "One Number Away" and background 4 "Late Session" become app files.
# The takes are in project files sounds/full-house/raw/ (back-d.npy = the finished loop he heard, no gap). usage: python3 fullhouse.py   -> site/audio/n-onenumberaway, n-latesession. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/full-house/raw/"
x = f.rd("theme-b.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("onenumberaway", f.ends(x[a:b], .005, .3))
f.save("latesession", np.load(RAW + "back-d.npy").astype("f8"))
