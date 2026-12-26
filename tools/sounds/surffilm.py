# Take Your Pick's winner's film, "Crowd Surf" (site/js/lib/typwin.js): the first two bars of the theme song, then straight to "up, up, up" and on to the end, with light effects.
# usage: python3 surffilm.py   -> site/audio/n-crowdsurf. The times are the same as in typwin.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LEN, IN, BAR = f.SR, 21.7, .019, 240 / 132; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-upupup"); song *= .165 / np.sqrt((song ** 2).mean()); X, cut, on = .008, IN + 2 * BAR, IN + 8 * BAR
put(f.ends(song[:int((cut + X) * SR)], .003, 2 * X), 0); put(f.ends(song[int((on - X) * SR):], 2 * X, .05), cut - X)
fx("crowd", .0, .22, 2.0); fx("gallop", 1.9, .22, .8); fx("swipe", 2.74, .3); fx("gasp", 2.9, .3)
for k, t in enumerate((3.73, 4.21, 4.63, 5.01, 5.45, 5.79, 6.17)): fx("boing", t, .12); fx("swipe", t, .12 + k * .03)
fx("fall", 6.75, .16, .55); fx("crowd", 7.3, .16, 2.2); fx("boing", 9.11, .35); fx("m-dunk", 9.12, .16, .6)
fx("rain", 10.95, .12, 6.3); fx("splash", 12.0, .22); fx("splash", 14.56, .3)
for t in (15.0, 15.6, 16.2, 16.8): fx("splash", t, .14); fx("swipe", t, .16)
fx("m-rocket", 17.29, .16, 1.5); fx("stamp", 18.84, .4); fx("fireworks", 18.84, .16, 2.8); fx("crowd", 18.84, .3, 2.8)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("crowdsurf", f.ends(y, .003, .4))
