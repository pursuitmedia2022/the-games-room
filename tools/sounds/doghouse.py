# The Doghouse (Texas Hold'em): Kevin's picks (2026-12-26). Theme D "Bad, Bad Dog" and background 2 "Members Only" become app files.
# The takes are in project files sounds/holdem/raw/ (back-b.npy = the finished loop he heard, no gap). usage: python3 doghouse.py   -> site/audio/n-badbaddog, n-membersonly. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/holdem/raw/"
x = f.rd("theme-d.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); b = v[-1] + 800
f.save("badbaddog", f.ends(x[max(0, v[0] - 400):b], .01, .3))
f.save("membersonly", np.load(RAW + "back-b.npy").astype("f8"))
