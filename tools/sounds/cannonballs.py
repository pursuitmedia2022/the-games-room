# Close Call, The Human Cannonballs: Kevin's picks (2026-12-25). Theme A2 "The Whole Tent Sings" and background 4 "Night on the Trapeze" become app files.
# The takes are in project files sounds/cannonballs/raw/ (back-d.npy = the finished loop he heard, no gap). usage: python3 cannonballs.py   -> site/audio/n-trapeze, n-lightthefuse. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/cannonballs/raw/"
f.save("trapeze", np.load(RAW + "back-d.npy").astype("f8"))
# Theme A2 "The Whole Tent Sings" (Light the Fuse as a waltz) -> n-lightthefuse
x = f.rd("theme-a2.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("lightthefuse", f.ends(x[a:b], .005, .3))
