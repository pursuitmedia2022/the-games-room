# Lie Detector's winner's film, "The Professor's Turn" (site/js/lib/tmwin.js): "Here Comes the Gunge" with three bars left out, and light effects.
# usage: python3 proffilm.py   -> site/audio/n-professorsturn. Song times are the same as in tmwin.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LEN, IN, B = f.SR, 26.77, .53, .5355; A = "../../site/audio/"; CUTS = [(4, 8), (24, 28), (43, 47)] # the beats left out
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2)); at = lambda n: IN + n * B
def film(S): return S - sum((b - a) * B for a, b in CUTS if S >= at(b) - 1e-6) # when a moment of the song falls in the film
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, S, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, film(S), g)
song = rd("n-gunge"); song *= .165 / np.sqrt((song ** 2).mean()); X = .012; edges = [0, *[e for c in CUTS for e in c], None]
for a, b in zip(edges[::2], edges[1::2]):
    s, e = at(a) if a else 0, at(b) if b else len(song) / SR
    put(f.ends(song[int((s - (X if a else 0)) * SR):int((e + X) * SR)], 2 * X if a else .003, 2 * X), film(s) - (X if a else 0))
fx("typing", 4.85, .16, .9); fx("boing", 6.86, .14); fx("buzzer", 8.62, .16, .6); fx("boing", 11.75, .2); fx("gasp", 12.9, .16); fx("tension", 17.2, .1, 1.5)
fx("splat", 18.76, .5); fx("splash", 18.78, .35)
for k in (35, 36, 37): fx("stamp", at(k), .14); fx("splat", at(k) + .2, .34)
fx("splash", at(38.05), .4); fx("splat", at(38.05), .45); fx("laugh", 21.6, .13, 2.0); fx("crowd", at(47), .16, 3.2); fx("ooh", 29.9, .12, 1.4); fx("splat", 31.6, .5); fx("splash", 31.62, .35); fx("applause", 32.1, .2, 1.3)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("professorsturn", f.ends(y, .003, .3))
