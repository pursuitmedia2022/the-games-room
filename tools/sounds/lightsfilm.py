# Close Call's winner's film, "Name in Lights" (site/js/lib/ccwin.js): the whole theme song, "Light the Fuse", with fireworks, and the circus band to finish.
# usage: python3 lightsfilm.py   -> site/audio/n-nameinlights. The times are the same as in ccwin.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LEN = f.SR, 24.7; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-lightthefuse"); put(song * .165 / np.sqrt((song ** 2).mean()), 0)
band = rd("n-trapeze"); band = band[:int(4.3 * SR)]; put(f.ends(band * .13 / np.sqrt((band ** 2).mean()), .5, .6), 20.4)
for k in range(7): fx("boing", .1 + k * .05, .05)
fx("burn", .5, .3); fx("burn", 2.3, .4); fx("slide", 9.45, .16); fx("slide", 10.75, .16)
for k in range(4): fx("cannon", 11.9 + k * .04, .3)
for k in range(7): fx("cannon", 12.55 + k * .65, .16, .9); fx("fireworks", 12.55 + k * .65, .2, 1.2)
fx("ooh", 12.8, .16, 1.4); fx("ooh", 14.2, .16, 1.4)
fx("burn", 17.6, .3, 1.8); fx("drum", 17.7, .12, 1.8)
fx("boom", 19.6, .45); fx("m-kaboom", 19.6, .3); fx("fireworks", 19.7, .35); fx("harp", 20.5, .3); fx("crowd", 20.3, .25, 3.8); fx("applause", 20.5, .4)
for k in range(5): fx("fireworks", 21.35 + k * .65, .14, 1.0)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("nameinlights", f.ends(y, .003, .45))
