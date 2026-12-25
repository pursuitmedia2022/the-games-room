# Five Dice: Kevin's picks (2026-12-26). Theme A "There's a Price Upon My Soul" and background 1 "Upright Piano" become app files.
# The takes are in project files sounds/five-dice/raw/ (back-a.npy = the finished loop he heard, no gap). usage: python3 fivedice.py   -> site/audio/n-priceonmysoul, n-uprightpiano. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/five-dice/raw/"
x = f.rd("theme-a.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); b = v[-1] + 800
f.save("priceonmysoul", f.ends(x[int(3.75 * f.SR):b], .03, .3)) # it has a long, nearly silent start
f.save("uprightpiano", np.load(RAW + "back-a.npy").astype("f8"))
