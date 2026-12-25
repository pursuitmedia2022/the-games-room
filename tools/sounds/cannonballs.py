# Close Call, The Human Cannonballs: Kevin's picks (2026-12-25). Background 4 "Night on the Trapeze" becomes an app file.
# The takes are in project files sounds/cannonballs/raw/ (back-d.npy = the finished loop he heard, no gap). usage: python3 cannonballs.py   -> site/audio/n-trapeze. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/cannonballs/raw/"
f.save("trapeze", np.load(RAW + "back-d.npy").astype("f8"))
