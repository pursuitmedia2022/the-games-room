# Roulette's winner's film, Gaston's Turn (site/js/lib/rlwinfilm.js): the whole of One More Time with a few effects, no talking (Kevin 2026-12-26).
# usage: python3 gastonsturn.py   -> site/audio/n-gastonsturn. The times are the song's own, like in rlwinfilm.js. The take is project files sounds/roulette/raw/theme-a.npy.
import numpy as np, finalreel as f, overboardfilm as o
SR, LEN, B = f.SR, 28.0, 60 / 150.35; o.out = np.zeros((int(LEN * SR), 2)); fx = o.fx
if __name__ == "__main__":
    song = np.load("/mnt/project-files/sounds/roulette/raw/theme-a.npy").astype("f8"); o.put(song * .16 / np.sqrt((song ** 2).mean()), 0)
    fx("swipe", .1, .25); fx("fall", 3.7, .4, .8); fx("chips", 3.75, .35); fx("fall", 5.53, .4, .8); fx("chips", 5.6, .35); fx("tile", 6.77, .6)
    fx("roulette", 7.05, .3, 1.2); [fx("tile", t, .4) for t in (8.12, 8.27, 8.4)]; fx("jackpot", 8.5, .3, 1.0); fx("gasp", 8.6, .3); fx("swipe", 9.65, .3); fx("chips", 9.9, .35)
    fx("fireworks", 11.6, .16, 1.6); fx("swipe", 13.4, .4); fx("awww", 15.5, .22, 1.4); fx("ooh", 19.6, .25); fx("fireworks", 21.4, .14, 2.4); fx("fireworks", 24.45, .25, 2.2); fx("applause", 24.7, .35, 3.0); fx("stamp", 25.27, .35); fx("tile", 26.9, .4)
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("gastonsturn", f.ends(y, .005, .5))
