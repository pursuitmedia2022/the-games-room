# Kings Cup, The King's Bathwater (2026-12-26): the song "Who's Drinking the Tub?" and the tune "Rubber Duck Lounge" become app files.
# The takes are in project files sounds/kings-cup/raw/ (theme-a.npy and back-a.npy are the finished ones Kevin heard; pack.py made both).
# usage: python3 bathwater.py   -> site/audio/n-drinkingthetub, n-rubberduck. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/kings-cup/raw/"
f.save("drinkingthetub", np.load(RAW + "theme-a.npy").astype("f8"))
f.save("rubberduck", np.load(RAW + "back-a.npy").astype("f8"))
