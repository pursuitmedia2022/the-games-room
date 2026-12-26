# Motive's winner's film, Cell Block Shuffle (site/js/lib/mowinfilm.js): It Wasn't Me from 15.9 seconds to the end in one piece, with a few effects, no talking (Kevin 2026-12-26).
# usage: python3 cellblock.py   -> site/audio/n-cellblock. The times are the song's own, like in mowinfilm.js.
import numpy as np, finalreel as f, overboardfilm as o
SR, FROM, LEN, B = f.SR, 15.9, 31.6, .3947; f.RAW = "/mnt/project-files/sounds/motive/raw/"; o.out = np.zeros((int(LEN * SR), 2)); fx = lambda n, t, *a: o.fx(n, t - FROM, *a)
if __name__ == "__main__":
    song = f.rd("theme-c.mp3")[:int(47.5 * SR)]; song = song * .16 / np.sqrt((song[:int(43 * SR)] ** 2).mean())
    a, b = int(43.05 * SR), int(45.4 * SR); g = np.ones(len(song)); g[a:b] = 1.9; g = np.convolve(g, np.ones(2000) / 2000, "same"); g[:2000] = 1 # the confession is very quiet
    o.put(f.ends((song * g[:, None])[int(FROM * SR):], .01, .4), 0)
    for t in (16.4, 17.95, 19.5, 21.12): fx("stamp", t, .35)
    fx("slide", 21.3, .3, .4); fx("jail", 22.37 - 2 * B, .6, 1.2)
    fx("slap", 33.95, .4); fx("boom", 34.96, .75, 1.4); fx("clash", 34.98, .3)
    fx("lights", 22.37 + 35 * B, .4, .4); fx("applause", 22.37 + 48 * B, .3, 1.7); fx("fireworks", 41.4, .18, 1.4); fx("power", 42.95, .4, .5)
    fx("gasp", 46.02, .4); fx("cage", 46.5, .7); fx("applause", 46.7, .25)
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("cellblock", f.ends(y, .005, .3))
