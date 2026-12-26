# The two films of Sum of the Gods (site/js/lib/sgfilm.js): each film is one soundtrack with the effects and the song in it.
# usage: python3 godsfilm.py [intro]   -> site/audio/n-boredgods (the intro) and n-thunderbolt (the winner's film). Prints the lengths music.js needs.
# The times are the same as in sgfilm.js.
import sys; ONLY = sys.argv[1:]
import subprocess, numpy as np, finalreel as f
SR, SHOCK, FOLK, DARE, NAME, CUT = f.SR, 4.4, 5.85, 7.15, 8.95, 22.1; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None, *af): x = rd(f"{A}s/{name}.ogg", *af); s.put(f.ends(x[:int(long * SR)], .002, min(.12, long / 2)) if long else x, t, g)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
song = level(rd(A + "n-upintheclouds.ogg"), .16); lazy = level(rd(A + "n-lazyolympus.ogg"), .075)
sec = lambda x, a, b: x[int(a * SR):int(b * SR)]

m = Mix(11.6) # Zeus gets a shock: no words, only the chorus. "Multiply!" is his shock, "MULTIPLY!" the mortals, and the name of the game comes with the logo
m.put(f.ends(sec(lazy, 0, 4.45), .25, .12), 0, 1.1); m.fx("harp", .5, .22); m.put(f.ends(sec(song, CUT, CUT + 7.2), .02, .7), SHOCK)
m.fx("gasp", SHOCK - .02, .3, .8); m.fx("boing", SHOCK + .42, .22, .7); m.fx("g-swallow", FOLK + .3, .4, .6); m.fx("bell", DARE + 1.0, .12, .8); m.fx("stamp", NAME + .5, .3)
m.done("boredgods")

if "intro" in ONLY: raise SystemExit # python3 godsfilm.py intro: only the first film
STRIKE, SAD, REIGN = 2.4, 4.15, 5.95
m = Mix(9.8) # the winner takes Zeus's thunderbolt: creeping about, then "Multiply!" is the lightning, "MULTIPLY!" is Zeus finding out, and the name of the game comes with the new boss on the throne
m.put(f.ends(sec(lazy, 0, 1.95), .1, .1), 0, 1.1); m.fx("step", .25, .25); m.fx("step", 1.05, .25); m.fx("boing", 1.7, .3, .6); m.put(f.ends(sec(song, CUT, CUT + 7.4), .02, .6), STRIKE)
m.fx("lc-kaboom", STRIKE - .05, .5, 1.6); m.fx("gasp", SAD + .02, .3, .6); m.fx("g-swallow", SAD + .85, .4, .5); m.fx("rain", SAD + .95, .22, 1.2); m.fx("m-strike", REIGN, .2, 1.); m.fx("rain", REIGN + .3, .1, 3.2)
m.done("thunderbolt")
