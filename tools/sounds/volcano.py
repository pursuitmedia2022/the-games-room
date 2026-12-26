# Let Him Sleep (Craps): Kevin's picks (2026-12-26). Theme B "He's Gonna Blow" and background 1 "Do Not Disturb" become app files.
# The takes are in project files sounds/craps/raw/ (theme-b.npy = the trimmed song, back-a.npy = the finished loop, no gap; pack.py made both). usage: python3 volcano.py   -> site/audio/n-gonnablow, n-donotdisturb. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/craps/raw/"
f.save("gonnablow", np.load(RAW + "theme-b.npy").astype("f8"))
f.save("donotdisturb", np.load(RAW + "back-a.npy").astype("f8"))
