# Most Likely To, The Daily Disgrace: Kevin's picks (2026-12-26). Song A "Extra! Extra!" and tune 1 "The Gossip" become app files.
# The takes are in project files sounds/most-likely-to/raw/ (theme-a.npy = the trimmed song, back-a.npy = the finished 14-bar loop he heard, no gap;
# pack.py made both). usage: python3 disgrace.py   -> site/audio/n-extraextra, n-thegossip. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/most-likely-to/raw/"
f.save("extraextra", np.load(RAW + "theme-a.npy").astype("f8"))
f.save("thegossip", np.load(RAW + "back-a.npy").astype("f8"))
