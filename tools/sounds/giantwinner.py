# Final Reel's winner's film, Attack of the Giant Winner (site/js/lib/reelwinfilm.js): three pieces of In a World, joined on the beat (120 bpm), with a few effects and no talking.
# usage: python3 giantwinner.py   -> site/audio/n-giantwinner. The take is project files sounds/final-reel/raw/theme-b.mp3.
import numpy as np, finalreel as f, overboardfilm as o
SR, LEN = f.SR, 28.8; o.out = np.zeros((int(LEN * SR), 2)); fx = o.fx; f.RAW = "/mnt/project-files/sounds/final-reel/raw/"
CUTS = [(0, 14.18), (42.18, 49.0), (57.0, 64.8)]  # "In a world... Roll the dice!" / "the snacks. Snacks! Glorious snacks!" / "Final Reel! Final Reel!" to the end
if __name__ == "__main__":
    song, t, F = f.rd("theme-b.mp3"), 0, int(.012 * SR)
    for a, b in CUTS:
        c = song[int(a * SR):int(b * SR) + F].copy()
        if a: c[:F] *= np.linspace(0, 1, F)[:, None]
        if b < 64: c[-F:] *= np.linspace(1, 0, F)[:, None]
        o.put(c * .16 / np.sqrt((song ** 2).mean()), t); t += b - a
    for k in range(9): fx("tile", 3.714 + k * .5, .25)
    fx("gasp", 9.3, .3); fx("boom", 10.06, .4, 1.2); fx("boom", 11.0, .55, 1.4); fx("roulette", 12.1, .3, 2.0); fx("swipe", 13.9, .4)
    for k in range(5): fx("tile", 14.6 + k * .5, .35)
    fx("swipe", 17.0, .3); fx("swipe", 18.1, .25); fx("boom", 20.12, .45, 1.2); fx("gasp", 20.3, .3); fx("fireworks", 21.1, .2, 1.8); fx("fireworks", 23.2, .18, 1.8); fx("stamp", 25.75, .4); fx("applause", 26.0, .35, 2.6); fx("tile", 28.12, .5)
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("giantwinner", f.ends(y, .005, .4))
