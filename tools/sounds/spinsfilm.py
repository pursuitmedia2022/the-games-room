# Full House's winner's film, "Top of the Spins" (site/js/lib/fhwin.js): the theme song from start to finish, with light effects under it.
# usage: python3 spinsfilm.py   -> site/audio/n-topofthespins. The times are the same as in fhwin.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LEN, B = f.SR, 26.8, .4545; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-onenumberaway"); song *= .165 / np.sqrt((song ** 2).mean()); put(song, 0)
fx("stamp", .45, .5); fx("tape", 1.8, .3, .4); fx("reelstop", 6.36, .45); fx("gasp", 6.5, .2)
for t in (6.82, 17.27, 18.18, 19.09): fx("swipe", t, .35); fx("boing", t, .2)
fx("fall", 9.95, .18, .8); fx("splash", 10.72, .5); fx("ball", 12.27, .6); fx("boing", 12.3, .25)
fx("swipe", 13.2, .3); fx("splat", 13.64, .6); fx("glass", 13.66, .22); fx("slide", 13.95, .2, .6)
fx("m-rocket", 19.6, .16, 2.4); fx("reelstop", 22.05, .5); fx("stamp", 22.06, .5); fx("tick", 22.4, .2); fx("tick", 22.8, .2)
fx("fireworks", 23.18, .16, 3.4); fx("crowd", 23.18, .28, 3.5); fx("applause", 24.4, .26, 2.4)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("topofthespins", f.ends(y, .003, .5))
