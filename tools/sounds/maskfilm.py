# Phony's theme song, Everybody's Lovely (Kevin's pick 2026-12-26), and its winner's film, Mask Under a Mask (site/js/lib/pnwinfilm.js): the same song with a few effects, no talking.
# usage: python3 maskfilm.py   -> site/audio/n-everybodyslovely, n-maskfilm. The times are the song's own, like in pnwinfilm.js. The take is project files sounds/phony/raw/theme-b.mp3.
import numpy as np, finalreel as f, overboardfilm as o
SR, LEN, beat = f.SR, 27.6, lambda n: .44 + n * 60 / 117.6; f.RAW = "/mnt/project-files/sounds/phony/raw/"; o.out = np.zeros((int(LEN * SR), 2))
if __name__ == "__main__":
    song = f.rd("theme-b.mp3"); song = song * .16 / np.sqrt((song[:int(26 * SR)] ** 2).mean())
    f.save("everybodyslovely", f.ends(np.tanh(song[:int(27.4 * SR)] / abs(song).max() * 1.4), .005, .4))
    o.put(f.ends(song[:int(LEN * SR)], .005, .4), 0)
    for t in (2.1, 2.7, 3.3): o.fx("swipe", t, .22)
    o.fx("lights", 6.62, .4, .4); o.fx("gasp", 6.8, .4)
    for n in (15, 17, *range(19, 26), 35, 37, 39): o.fx("swipe", beat(n), .35)
    o.fx("gasp", beat(15) + .15, .35); o.fx("gasp", beat(17) + .15, .35)
    for i in range(6): o.fx("fall", beat(31) + i * .3, .22, .5)
    o.fx("boom", beat(41), .6, 1.2); o.fx("applause", beat(41) + .1, .3, 1.4)
    o.fx("swipe", beat(43), .4); o.fx("fireworks", beat(49), .2, 1.6); o.fx("slap", 26.77, .4); o.fx("applause", 26.0, .25)
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("maskfilm", f.ends(y, .005, .3))
