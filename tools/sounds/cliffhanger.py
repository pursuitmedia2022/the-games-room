# Ride the Bus, Cliffhanger: Kevin's pick (2026-12-26) "Next Stop, Down" and the background tune made to match it.
# The takes are in project files sounds/ride-the-bus/raw/ (theme-b.npy = the song, back.npy = the finished loop, no gap; pack.py and loop.py made them).
# usage: python3 cliffhanger.py   -> site/audio/n-nextstopdown, n-cliffroad. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/ride-the-bus/raw/"
f.save("nextstopdown", np.load(RAW + "theme-b.npy").astype("f8"))
f.save("cliffroad", np.load(RAW + "back.npy").astype("f8"))
