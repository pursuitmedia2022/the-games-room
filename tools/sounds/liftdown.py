# Never Have I Ever, The Lift Down: Kevin's picks (2026-12-26), song B "Come On Down" and background tune 1, the hotel lift music.
# The takes are in project files sounds/never-have-i-ever/raw/ (the .npy files are the finished versions he heard; pack.py makes them). usage: python3 liftdown.py   -> site/audio/n-comeondown, n-liftmusic. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/never-have-i-ever/raw/"
f.save("comeondown", np.load(RAW + "theme-b.npy").astype("f8"))
f.save("liftmusic", np.load(RAW + "back-a.npy").astype("f8"))
