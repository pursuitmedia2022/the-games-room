# The Last Million's theme song and the tune under the game. The sound of its two films is in shortintros.py (dearauntgoldie, goldieslunch).
# Kevin picked the background tune "Ticking Vault" on 2026-12-26 (back-c.mp3).
# usage: python3 lastmillion.py   -> site/audio/n-onelastmillion (the song), n-tickingvault (the loop under the game). Prints the lengths music.js needs.
# The takes are in project files sounds/last-million/raw/.
import numpy as np, finalreel as f
from build import seam
f.RAW = "/mnt/project-files/sounds/last-million/raw/"
song = f.rd("theme-3.mp3"); song = f.ends(song[:np.flatnonzero(abs(song).max(1) > .004)[-1] + 11025], .005, .3); song *= .16 / np.sqrt((song ** 2).mean())

f.save("onelastmillion", song)

x = f.rd("back-c.mp3"); s, e, _ = seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1) # the two moments most alike, lined up and blended
e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2); f.save("tickingvault", y)
