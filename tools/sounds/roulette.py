# Roulette: Kevin's picks (2026-12-26). Theme A "One More Time" and background 1 "Riviera" become app files.
# The takes are in project files sounds/roulette/raw/ (theme-a.npy = the song without its long band intro, back-a.npy = the finished
# 16-bar loop he heard, no gap; pack.py made both). usage: python3 roulette.py   -> site/audio/n-onemoretime, n-riviera. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/roulette/raw/"
f.save("onemoretime", np.load(RAW + "theme-a.npy").astype("f8"))
f.save("riviera", np.load(RAW + "back-a.npy").astype("f8"))
