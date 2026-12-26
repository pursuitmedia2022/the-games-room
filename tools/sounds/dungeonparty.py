# Outrank's winner's film, The Dungeon Party (site/js/lib/orwinfilm.js): the second half of The Empty Throne, with no talking (Kevin 2026-12-26). Up in the hall the song only comes through the floor.
# usage: python3 dungeonparty.py   -> site/audio/n-dungeonparty. Everything is counted in beats of the film, like f in orwinfilm.js. The take is project files sounds/outrank/raw/theme.mp3.
import numpy as np, finalreel as f, overboardfilm as o
SR, B, IN, LEN = f.SR, 60 / 126, .09, 31.0; f.RAW = "/mnt/project-files/sounds/outrank/raw/"; o.out = np.zeros((int(LEN * SR), 2))
def under(x): # through a stone floor: only what is below about 170 Hz is left, and a little air
    n = len(x); F = np.fft.rfftfreq(n, 1 / SR); g = 1 / (1 + (F / 170) ** 4) + .015 / (1 + (F / 900) ** 2); return np.fft.irfft(np.fft.rfft(x, axis=0) * g[:, None], n, axis=0)
if __name__ == "__main__":
    song = f.rd("theme.mp3")[:int(30.8 * SR)]; song = song * .16 / np.sqrt((song[int(15 * SR):int(28 * SR)] ** 2).mean()); fx = lambda n, at, *a: o.fx(n, at * B, *a)
    def part(a, b, at, low=False, g=1.): # beats a to b of the song, at beat "at" of the film
        x = song[int((IN + a * B) * SR):int((IN + b * B) * SR) if b else None]; o.put(f.ends(under(x) if low else x, .012, .03 if b else .4), at * B, g)
    part(40, 48, 0, True, 1.7); part(31, 48, 8); part(48, 53, 25, True, 1.9); part(29, None, 30)
    fx("trapdoor", 7.6, .3); [fx("boing", n, .22) for n in range(14, 19)]
    [o.fx("bell", 9.06 + i * .19, .1, .5) for i in range(7)]
    fx("trapdoor", 27.6, .5); fx("swipe", 29, .4); fx("fall", 30, .3, .5); fx("boom", 30.75, .6, 1.2); fx("applause", 30.9, .3, 1.6)
    [fx("bell", 43 + n / 2, .22, .5) for n in range(12)]; [fx("swipe", 49.7 + n / 2, .14) for n in range(11)]
    fx("gasp", 55.9, .35); fx("stamp", 57.6, .5); fx("laugh", 57.8, .3, 1.0); fx("applause", 60.7, .3)
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("dungeonparty", f.ends(y, .005, .3))
