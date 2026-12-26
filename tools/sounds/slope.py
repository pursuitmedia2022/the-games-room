# Uphill Battle: the yodelling song Kevin picked 2026-12-26 ("Yep. Better. Love it") and its chorus for the two films (site/js/lib/slopefilm.js).
# usage: python3 slope.py   -> site/audio/n-offmymountain, n-slopeintro (10 s), n-slopewin (14.17 s)
# The song is project files sounds/mountain/raw/theme-c.npy (packc.py made it): 130 beats a minute, solo yodel from 0.15 s, "Boom!" at 8.9 s, and the chorus is three lines from 9.38 s.
import numpy as np, finalreel as f
SR = f.SR; C = 9.384 # where the crowd comes in
song = np.load("/mnt/project-files/sounds/mountain/raw/theme-c.npy").astype("f8"); f.save("offmymountain", f.ends(song, .002, .2)); song *= .165 / np.sqrt((song ** 2).mean())
part = lambda name, sec, out: f.save(name, f.ends(song[int(C * SR):int((C + sec) * SR)].copy(), .01, out))
part("slopeintro", 10, .6); part("slopewin", 14.17, .4)
