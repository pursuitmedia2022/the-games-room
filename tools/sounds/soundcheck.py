# Sound Check: the song the Phantom sings in the intro film (site/js/lib/opfilm.js), 2026-12-25. The take is in project files sounds/sound-check/film/.
# Background 2 "Phantom Funk" loops under the game (sounds/sound-check/raw/back-b.npy = the finished loop, no gap).
# usage: python3 soundcheck.py   -> site/audio/n-phantomsong, n-phantomfunk. Prints the lengths music.js needs. Nothing is cut off the front: the film is timed to it.
import numpy as np, finalreel as f
f.RAW = "/mnt/project-files/sounds/sound-check/film/"
x = f.rd("song-1.mp3"); v = np.flatnonzero(abs(x).max(1) > .01)
f.save("phantomsong", f.ends(x[:v[-1] + 800], .005, .3))
f.save("phantomfunk", np.load("/mnt/project-files/sounds/sound-check/raw/back-b.npy").astype("f8"))
