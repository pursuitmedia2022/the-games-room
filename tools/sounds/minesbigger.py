# Mine's Bigger (Kevin 2026-12-26: "a great theme song for this game. and a cool background song"): the theme "Mine's Bigger" and the background tune "Desert Prowl".
# The takes are in project files sounds/mines-bigger/raw/ (theme-a.npy = the trimmed song, back-a.npy = the finished loop, no gap; pack.py made both). usage: python3 minesbigger.py   -> site/audio/n-minesbigger, n-desertprowl. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/mines-bigger/raw/"
f.save("minesbigger", np.load(RAW + "theme-a.npy").astype("f8"))
f.save("desertprowl", np.load(RAW + "back-a.npy").astype("f8"))
