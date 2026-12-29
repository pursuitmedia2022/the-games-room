# Final Reel's New York hotel (2026-12-30): the theme song "Going Up", "Marble Lobby" under the game, and one short jazzy sound for each cut scene.
# usage: python3 finalhotel.py    reads project files concepts/final-reel/new-york/hotel/music/, writes site/audio/n-goingup, n-marblelobby and s/ho-<scene>. Prints the lengths music.js needs.
import numpy as np, glob, os
import finalreel as f; from build import wr; from quietgames import loop
f.RAW = "/mnt/project-files/concepts/final-reel/new-york/hotel/music/"; SR = f.SR
x = f.rd("going-up.mp3"); v = np.flatnonzero(abs(x).max(1) > .008); f.save("goingup", f.ends(x[max(0, v[0] - 400):v[-1] + 800], .005, .3))
loop(("marblelobby", "marble-lobby.mp3"))
for p in sorted(glob.glob(f.RAW + "scenes/*.mp3")):
    n = os.path.basename(p)[:-4]; x = f.rd("scenes/" + n + ".mp3"); m = abs(x).max(1); a = max(0, np.flatnonzero(m > m.max() * .02)[0] - 300); y = f.ends(x[a:int(4.95 * SR)], .004, .7)
    w = SR // 2; e = np.concatenate([[0], np.cumsum((y ** 2).mean(1))]); loudest = np.sqrt((e[w::2000] - e[:-w:2000]).max() / w)
    y = y * (.17 / loudest); y = np.tanh(y / .9) * .9 # every scene as loud as the next
    wr(y, f.SITE + "s/ho-" + n, ("3", "96k")); print("ho-" + n, round(len(y) / SR, 2), "peak", round(abs(y).max(), 2))
