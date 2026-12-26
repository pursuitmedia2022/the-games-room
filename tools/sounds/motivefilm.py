# Motive's intro film (site/js/lib/mofilm.js): the whole of "It Wasn't Me" with the film's sound effects in it, and its first bars again under the logo.
# usage: python3 motivefilm.py   -> site/audio/n-motivefilm. Prints the length music.js needs. The times are the same as in mofilm.js.
import numpy as np, finalreel as f, overboardfilm as o
SR, END = f.SR, 53.; f.RAW = "/mnt/project-files/sounds/motive/raw/"; o.out = np.zeros((int(END * SR), 2)); fx, put = o.fx, o.put
if __name__ == "__main__":
    song = f.rd("theme-c.mp3")[:int(47.55 * SR)]; song = song * .16 / np.sqrt((song[:int(43 * SR)] ** 2).mean())
    a, b = int(43.05 * SR), int(45.4 * SR); g = np.ones(len(song)); g[a:b] = 1.9; g = np.convolve(g, np.ones(2000) / 2000, "same"); g[:2000] = 1; put(f.ends(song * g[:, None], .005, .5), 0) # Hunch owns up very quietly
    fx("rain", 0, .3, 2.0); fx("boom", .25, .5, 1.7)
    # lights out, and everything happens at once
    fx("power", 3.72, .6); fx("slap", 4.25, .8); fx("splat", 4.43, .6, .5); fx("boom", 4.61, .7, .6); fx("bell", 4.75, .6); fx("m-piano", 4.87, .6, 1.2); fx("gasp", 5.36, .7)
    for t in (6.75, 7.1, 7.45, 7.8): fx("swipe", t, .2)
    fx("dun", 10.95, .4, .9); fx("slide", 14.5, .3, .5)
    for t in (15.98, 17.54, 19.1): fx("lights", t, .4, .4)
    fx("swipe", 20.75, .5); fx("swipe", 26.22, .4); fx("splat", 26.36, .7, .8); fx("fall", 27.6, .4); fx("m-piano", 27.98, .75, 1.6)
    fx("boom", 36.05, .4, 1.5); fx("power", 40.33, .5)
    # the trifle
    fx("tension", 48.15, .35, 1.1); fx("fall", 49.05, .4, .4); fx("stamp", 49.45, .9); fx("bell", 49.5, .4)
    put(f.ends(song[:int(2.7 * SR)], .005, .9), 50.1, 1.); fx("bell", 50.1, .6); fx("applause", 50.5, .25, 2.4)
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("motivefilm", f.ends(y, .005, .4))
