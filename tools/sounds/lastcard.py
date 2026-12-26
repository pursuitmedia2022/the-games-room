# Last Card: Kevin's theme song pick (2026-12-25), C "Brand New Cape", becomes an app file. The background tune stays Funky Felony.
# The takes are in project files sounds/last-card/raw/. usage: python3 lastcard.py   -> site/audio/n-brandnewcape. Prints the number music.js needs.
import numpy as np, finalreel as f
f.RAW = "/mnt/project-files/sounds/last-card/raw/"
x = f.rd("theme-c.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), min(len(x), v[-1] + 800)
f.save("brandnewcape", f.ends(x[a:b], .005, .15))
