# Balls Deep's two films (site/js/lib/bdfilm.js), one soundtrack each. The intro: the song from start to finish, light effects under it, and one more line of the song for the logo.
# The winner's film, "Blast Off": the best bars of the song put end to end.
# usage: python3 housepartyfilm.py   -> site/audio/n-quietfriends, n-blastoff. LAST and LEN are the same as in bdfilm.js. All of it is already in the app.
import subprocess, numpy as np, finalreel as f
SR, LAST, LEN = f.SR, 37.3, 40.6; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.3, long=None): x = rd("s/" + name); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
song = rd("n-parentsaway"); song *= .165 / np.sqrt((song ** 2).mean()); put(song, 0)
put(f.ends(song[int(26.05 * SR):int((26.05 + LEN - LAST) * SR)], .01, .5), LAST)
fx("swipe", 1.8, .25); fx("boing", 3.08, .22); fx("m-smash", 3.95, .4, 1.2); fx("boom", 4.45, .3, 1.2); fx("crowd", 4.2, .22, 2.0)
for t in (6.97, 7.37, 7.82, 8.17): fx("splat", t, .3, .4)
fx("splash", 8.2, .14); fx("boing", 13.2, .2); fx("boing", 13.7, .2); fx("snap", 14.12, .5); fx("boing", 14.14, .3); fx("glass", 15.62, .65); fx("gallop", 16.5, .5, 1.7)
fx("ball", 19.0, .5); fx("ball", 19.75, .5); fx("snap", 20.75, .7); fx("stamp", 21.8, .25); fx("crowd", 22.8, .14, 3.0)
for i in range(6): fx("ball", 26.1 + i * .36, .4)
fx("splash", 28.15, .35); fx("crowd", 28.2, .2, 1.7); fx("horn", 31.0, .16); fx("gasp", 31.6, .3)
fx("tick", 35.45, .35); fx("tick", 35.95, .35); fx("splat", 36.65, .5); fx("fireworks", LAST, .16, 3.0); fx("crowd", LAST, .25, 3.2)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("quietfriends", f.ends(y, .005, .4))

# ---- Blast Off. The song has 4 beats of 60 / 170 s in a bar, and bar n starts at .05 + n * BAR. PARTS: from which bar, how many; the same times are in bdfilm.js
BAR = 240 / 170; PARTS = [(7, 2), (16, 5), (1, 3.5), (18.5, 2.5)]; WIN = 20.4; out = np.zeros((int(WIN * SR), 2)); t = 0
for n, long in PARTS:
    a, last = .05 + n * BAR, n == 18.5; x = song[int((a - .008) * SR):int((a + long * BAR + (.9 if last else .008)) * SR)]; put(f.ends(x, .016 if t else .003, 1.0 if last else .016), max(0, t - .008)); t += long * BAR
fx("stamp", .72, .5); fx("m-smash", .74, .18, .8); fx("boom", 1.4, .18, 1.5); fx("boom", 2.82, .55); fx("getaway", 2.85, .4); fx("m-rocket", 2.9, .35, 3.4); fx("glass", 3.0, .25); fx("crowd", 3.0, .2, 3.0)
fx("harp", 6.4, .12, 2.0); fx("splash", 8.2, .12); fx("boing", 11.5, .3); fx("gasp", 13.0, .3); fx("swipe", 12.4, .2); fx("boing", 14.2, .25)
fx("fireworks", 14.9, .3, 3.6); fx("crowd", 14.9, .3, 3.2); fx("fall", 17.3, .16, 1.1); fx("boom", 18.4, .5, 1.8); fx("glass", 18.55, .3); fx("snap", 19.2, .4)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("blastoff", f.ends(y, .003, .4))
