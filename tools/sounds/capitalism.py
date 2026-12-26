# Capitalism: Kevin's picks (2026-12-26). Welcome to Greedwich song D "Darling, Sit Down" and backing tune D "Penthouse Hours" become app files.
# The takes are in project files sounds/capitalism/raw/ (theme-i.mp3 = the song, whose long band intro is cut to two bars here;
# back-d.npy = the finished loop he heard, no gap). usage: python3 capitalism.py
#   -> site/audio/n-greedwich, n-penthousehours. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = "/mnt/project-files/sounds/capitalism/raw/"
x = f.rd("theme-i.mp3")[int(6.41 * f.SR):]; v = np.flatnonzero(abs(x).max(1) > abs(x).max() * .004)
f.save("greedwich", f.ends(x[:v[-1] + f.SR // 4], .02, .2))
f.save("penthousehours", np.load(f.RAW + "back-d.npy").astype("f8"))
