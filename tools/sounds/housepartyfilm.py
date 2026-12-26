# Balls Deep's winner's film, "Blast Off" (site/js/lib/bdfilm.js): the best bars of the song put end to end.
# usage: python3 housepartyfilm.py   -> site/audio/n-blastoff. (The intro's soundtrack is in shortintros.py.) All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-parentsaway"); song *= .165 / np.sqrt((song ** 2).mean());

# ---- Blast Off. The song has 4 beats of 60 / 170 s in a bar, and bar n starts at .05 + n * BAR. PARTS: from which bar, how many; the same times are in bdfilm.js
BAR = 240 / 170; PARTS = [(7, 2), (16, 5), (1, 3.5), (18.5, 2.5)]; WIN = 20.4; out = np.zeros((int(WIN * SR), 2)); t = 0
for n, long in PARTS:
    a, last = .05 + n * BAR, n == 18.5; x = song[int((a - .008) * SR):int((a + long * BAR + (.9 if last else .008)) * SR)]; put(f.ends(x, .016 if t else .003, 1.0 if last else .016), max(0, t - .008)); t += long * BAR
fx("stamp", .72, .5); fx("m-smash", .74, .18, .8); fx("boom", 1.4, .18, 1.5); fx("boom", 2.82, .55); fx("getaway", 2.85, .4); fx("m-rocket", 2.9, .35, 3.4); fx("glass", 3.0, .25); fx("crowd", 3.0, .2, 3.0)
fx("harp", 6.4, .12, 2.0); fx("splash", 8.2, .12); fx("boing", 11.5, .3); fx("gasp", 13.0, .3); fx("swipe", 12.4, .2); fx("boing", 14.2, .25)
fx("fireworks", 14.9, .3, 3.6); fx("crowd", 14.9, .3, 3.2); fx("fall", 17.3, .16, 1.1); fx("boom", 18.4, .5, 1.8); fx("glass", 18.55, .3); fx("snap", 19.2, .4)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("blastoff", f.ends(y, .003, .4))
