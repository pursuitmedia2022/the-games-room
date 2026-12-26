# Odd One Out's winner's film, "Balloon Conga" (site/js/lib/obwin.js): the theme song from start to finish, with light effects under it.
# usage: python3 congafilm.py   -> site/audio/n-balloonconga. The times are the same as in obwin.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LEN, F, B = f.SR, 22.3, .078, .5831; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-overtheside"); song *= .165 / np.sqrt((song ** 2).mean()); put(song, 0)
for k in range(7): t = 2.68 + (.3 + k * .59 if k else 0); fx("swipe", t, .2); fx("snap", t + .4, .3)
for k in range(3): fx("step", F + (12 + k) * B, .4, .3)
fx("lc-biff", F + 15 * B, .25, .7); fx("crowd", F + 15 * B, .14, 1.2)
for t in (9.54, 10.14, 10.76, 11.28): fx("swipe", t, .22)
fx("splash", 11.9, .3)
for t in (12.98, 13.28, 13.58): fx("drum", t, .3, .35)
for t in (14.37, 14.97, 15.54): fx("splash", t, .32); fx("m-dunk", t + .1, .12, .5)
for k in range(28, 36): fx("splash", F + k * B, .13)
fx("crowd", 18.72, .26, 3.0); fx("applause", 18.9, .14, 3.0); fx("splash", 20.95, .5); fx("fireworks", 20.95, .12, 1.3)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("balloonconga", f.ends(y, .003, .35))
