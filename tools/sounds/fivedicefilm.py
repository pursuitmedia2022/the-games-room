# Five Dice's winner's film (site/js/lib/fdfilm.js trainFilm; the intro's sound is shortintros.py thequeue): the saloon piano, then the last chorus of the song, with the effects in it.
# usage: python3 fivedicefilm.py   -> site/audio/n-firstclass. Prints the length music.js needs.
# C is when the song starts, the same as GO in fdfilm.js. LAST = the last chorus's place in the song.
import subprocess, numpy as np, finalreel as f
SR, C, LAST = f.SR, 3.3, 15.0; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
song = level(rd(A + "n-priceonmysoul.ogg"), .16)

w = lambda sung: C + sung - LAST; m = Mix(C + 11.6) # first class
piano = level(rd(A + "n-uprightpiano.ogg"), .13); m.put(f.ends(piano[:int(C * SR)], .01, .06), 0); m.fx("coinstep", .4, .35, 1.0); m.fx("stamp", 1.55, .7); m.fx("ooh", 1.65, .3, .9)
m.put(f.ends(song[int(LAST * SR):], .01, .3), C); m.fx("boom", C, .25, 1.2)
m.fx("bubbly", C + .2, .5, 1.6)
m.fx("gallop", w(17.15), .3, 1.9)
for t in (19.1, 20.1): m.fx("cannon", w(t) + .18, .4, .7); m.fx("boing", w(t) + .25, .3)
m.fx("coins", w(20.7), .35, 1.6); m.fx("coins", w(22.0), .25, 1.4); m.fx("splat", w(23.2), .3, .5); m.fx("applause", w(23.5), .3, 3.2)
m.done("firstclass")
