# Sound Check's winner's film, "Swing from the Chandelier" (site/js/lib/opwin.js): the Phantom's song cut to 21 seconds, with light effects.
# usage: python3 swingfilm.py   -> site/audio/n-chandelierswing. The times are the same as in opwin.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LEN, IN, B = f.SR, 20.7, .441, 60 / 126; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-phantomsong"); song *= .165 / np.sqrt((song ** 2).mean()); X = .01; t = 0
for k, n in ((7, 8), (63, 8), (79, 4), (79, 4), (79, 22)): # from which beat of the song, how many: a bit of the overture, "Lose all three", the band's bar twice, then the band to the end
    a = IN + k * B; put(f.ends(song[int((a - (X if t else 0)) * SR):int((a + n * B + X) * SR)], 2 * X if t else .003, 2 * X), max(0, t - X)); t += n * B
fx("bulbs", 1.9, .16, 1.0); fx("harp", 2.3, .1, 1.2)
for k in range(7): fx("lights", 3.93 + k * 5 * B / 6, .1, .4)
fx("boing", 6.72, .22); fx("swipe", 6.75, .3); fx("crowd", 7.62, .16, 1.8)
for k in range(8): fx("swipe", 7.62 + k * 2 * B * .98, .2)
fx("gasp", 9.6, .2); fx("lc-biff", 10.476, .45, .7); fx("fall", 10.55, .12, .8)
for k in range(8): fx("boing", 11.6 + k * B * .75, .08)
fx("applause", 14.9, .1, 2.2); fx("crowd", 17.05, .22, 3.4); fx("applause", 17.1, .2, 3.5); fx("stamp", 19.11, .3); fx("fireworks", 19.11, .1, 1.5)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("chandelierswing", f.ends(y, .003, .3))
