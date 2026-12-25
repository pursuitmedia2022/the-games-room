# Chess: Kevin's picks (2026-12-26). Theme B "One Mighty Square" and background 4 "War Council" become app files.
# The takes are in project files sounds/chess/raw/ (back-d.npy = the finished loop he heard, no gap). usage: python3 chess.py   -> site/audio/n-onemightysquare, n-warcouncil. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/chess/raw/"
x = f.rd("theme-b.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); b = v[-1] + 800
f.save("onemightysquare", f.ends(x[max(0, v[0] - 400):b], .01, .3))
f.save("warcouncil", np.load(RAW + "back-d.npy").astype("f8"))
