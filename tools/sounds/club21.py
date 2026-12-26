# Blackjack, Club 21: Kevin's pick (2026-12-26) "Hit Me!" and the background tune made to match it.
# The takes are in project files sounds/blackjack/raw/ (theme.npy = the song, back.npy = the finished loop; pack.py made them).
# usage: python3 club21.py   -> site/audio/n-hitme, n-viproom. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/blackjack/raw/"
f.save("hitme", np.load(RAW + "theme.npy").astype("f8"))
f.save("viproom", np.load(RAW + "back.npy").astype("f8"))
