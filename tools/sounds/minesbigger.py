# Mine's Bigger (Kevin 2026-12-26 picked the theme song "The Mighty Choir"; the background tune is still being picked). The takes are in project files
# sounds/mines-bigger/raw/ (theme-b.npy = the trimmed song, back-*.npy = finished loops, no gap; pack.py made them all).
# usage: python3 minesbigger.py   -> site/audio/n-mightychoir. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/mines-bigger/raw/"
f.save("mightychoir", np.load(RAW + "theme-b.npy").astype("f8"))
