# Wordsmith (Kevin 2026-12-26): the girl group song "Spell It Out" and the vibraphone tune "Triple Letter Lounge" become app files.
# The takes are in project files sounds/wordsmith/raw/ (theme-a.npy = the song, back.npy = the finished loop, no gap; pack.py and loop.py made them).
# usage: python3 spellitout.py   -> site/audio/n-spellitout, n-letterlounge. Prints the numbers music.js needs.
import numpy as np, finalreel as f
RAW = "/mnt/project-files/sounds/wordsmith/raw/"
f.save("spellitout", np.load(RAW + "theme-a.npy").astype("f8"))
f.save("letterlounge", np.load(RAW + "back.npy").astype("f8"))
