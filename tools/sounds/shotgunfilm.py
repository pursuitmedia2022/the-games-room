# Ride the Bus's intro film (site/js/lib/rbfilm.js) as one soundtrack: the voices, the effects and the song. usage: python3 shotgunfilm.py   -> site/audio/n-shotgun
# S is when the song starts, the same S as in rbfilm.js. The takes are in project files sounds/ride-the-bus/raw/film/ (ElevenLabs: the driver = Wade, Southern Backwoods Neighbor,
# gramps = Grampa Werthers, jen = Jen Frankie, ozzy = Ozzy, and three effects made for it: arrive, creak and runaway).
import subprocess, numpy as np, finalreel as f
SR, S, LEN = f.SR, 34.2, 66.0; RAW = "/mnt/project-files/sounds/ride-the-bus/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
def voice(name, a, b, t, loud=.2, *af): x = f.ends(rd(RAW + name + ".mp3", *af)[int(max(0, a - .03) * SR):int((b + .1) * SR)], .01, .05); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); put(np.tanh(x * 1.2) / 1.2, t)
def mob(a, t): # everybody shouts at once: the same two shouts at different heights
    for i, (who, s, e) in enumerate(a):
        for k, (p, d) in enumerate(((1, 0), (1.18, .05), (.84, .03), (1.32, .09))): voice(who, s, e, t + d + i * .04, .15 if k else .2, f"asetrate=44100*{p}", "aresample=44100", f"atempo={1 / p:.4f}")

put(level(rd(RAW + "arrive.mp3"), .1), 0)
voice("driver", .16, 2.7, 3.6)
fx("tension", 6.4, .12, 1.4); voice("gramps", .3, .95, 7.15, .17); mob((("jen", .16, .98), ("ozzy", .16, .9)), 8.45)
for i in range(8): fx("step", 9.35 + i * .16, .35)
fx("chaos", 9.6, .2, 3.0); voice("driver", 3.88, 6.45, 9.95, .24); voice("driver", 6.6, 7.2, 12.6, .26); fx("boing", 12.6, .45); fx("splat", 13.3, .3, .5)
voice("jen", 2.52, 3.75, 13.55, .22); voice("ozzy", 2.55, 4.05, 15.0, .2, "lowpass=f=2600")
run = rd(RAW + "runaway.mp3"); hum = f.ends(level(run[int(1.0 * SR):int(2.75 * SR)], .035), .15, .15)
for i in range(7): put(hum, 13.4 + i * 1.55, 1.5 if i > 3 else 1)
voice("driver", 8.15, 10.1, 17.15)
voice("jen", 5.1, 6.65, 19.5); voice("ozzy", 5.42, 7.5, 21.2, .22); voice("ozzy", 9.0, 10.5, 23.7, .2); put(run[int(2.75 * SR):], 24.1, .7); fx("m-wreck", 24.2, .3, 1.2)
cr = level(rd(RAW + "creak.mp3", "highpass=f=90"), .05); put(f.ends(cr, .3, .3), 26.0); put(f.ends(cr[:int(5 * SR)], .3, .3), 31.0, .6)
voice("gramps", 3.12, 3.8, 27.6, .15); voice("gramps", 5.28, 8.7, 29.75, .17); mob((("jen", 7.9, 8.75), ("ozzy", 11.9, 12.85)), 33.25)
song = level(rd(A + "n-nextstopdown.ogg"), .165); put(song, S)
for t, n, g in ((3.3, "slide", .3), (7.75, "slide", .3), (11.9, "tick", .4), (12.15, "tick", .4), (12.42, "tick", .4), (12.95, "boing", .3), (21.2, "fall", .3), (24.3, "stamp", .4), (26.75, "slide", .35), (27.35, "m-smash", .4)): fx(n, S + t, g, 1.8)
put(f.ends(cr[:int(4 * SR)], .2, .4), S + 27.6, .9); voice("driver", 11.72, 13.7, S + 28.9, .2)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("shotgun", f.ends(y, .005, .4))
