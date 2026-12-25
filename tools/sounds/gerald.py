# Gerald's sounds for the scenes in Double Bill (lib/dbscenes.js), Kevin 2026-12-25. The takes are in project files concepts/double-bill/scenes/src/.
# usage: python3 gerald.py   -> site/audio/s/g-*. Each one is cut so that it starts on the bite (or the burp) itself.
import numpy as np, finalreel as f
from build import wr
f.RAW = "/mnt/project-files/concepts/double-bill/scenes/src/"
for name, take, a, peak in (("lurk", "lurk", 0, .45), ("erupt", "erupt", 0, .85), ("crunch", "crunch", .8, .95), ("munch", "munch", .45, .6), ("swallow", "munch", 1.62, .7), ("burp", "burp", .16, .7), ("kapop", "kapop", 0, .8)):
    x = f.rd(take + ".mp3")[int(a * f.SR):]; x = f.ends(x, .004, .15); wr(x * peak / abs(x).max(), "../../site/audio/s/g-" + name, ("4", "112k")); print(name, round(len(x) / f.SR, 2))
