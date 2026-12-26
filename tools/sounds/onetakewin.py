# Live at Eight's winner's film, "Trapdoor Boogie" (site/js/lib/laewin.js): two bars of the big band's opening, then straight to "Down you go!" and on to the end, with light effects.
# usage: python3 onetakewin.py   -> site/audio/n-trapdoorboogie. The times are the same as in laewin.js. It starts from n-liveateightcut: make that first with python3 onetake.py film.
import subprocess, numpy as np, finalreel as f
SR, LEN = f.SR, 22.6; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-liveateightcut"); song *= .165 / np.sqrt((song ** 2).mean()); X = .008
put(f.ends(song[int(3.11 * SR):int((6.31 + X) * SR)], .003, 2 * X), 0); put(f.ends(song[int((14.31 - X) * SR):], 2 * X, .3), 3.2 - X)
fx("drum", .02, .16, 2.3); fx("crowd", 2.4, .2, 1.2)
for k in range(7): fx("trapdoor", 3.28 + k * .1, .16, .5)
fx("fall", 3.4, .12, .9)
for t in (4.8, 5.6, 6.4, 7.2, 10.0, 10.8, 11.6): fx("boing", t, .13)
for a in (7.58, 8.58):
    for k in range(1, 8): fx("step", a + k / 8 * .86, .3, .2)
fx("gasp", 12.6, .4); fx("trapdoor", 13.2, .5); fx("boing", 13.8, .4); fx("m-rocket", 14.24, .16, 1.0)
for k in range(7): fx("stamp", 15.5 + k * 2.4 / 7, .16, .3)
fx("fall", 17.3, .1, .6); fx("stamp", 17.94, .4); fx("stamp", 18.51, .3); fx("crowd", 17.94, .3, 3.4); fx("applause", 19.2, .14, 2.4)
fx("trapdoor", 21.55, .5); fx("stamp", 22.07, .35)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("trapdoorboogie", f.ends(y, .003, .45))
