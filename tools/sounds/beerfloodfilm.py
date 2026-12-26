# Last Orders' intro film (site/js/lib/lofilm.js): one soundtrack with the voices, the effects and the song in it.
# usage: python3 beerfloodfilm.py   -> site/audio/n-quietbeer. Prints the length music.js needs. S = when the song starts, the same S as in lofilm.js.
# The takes are in project files sounds/last-orders/raw/film/ (ElevenLabs: the one who wants a quiet beer = Rafe, Leaky Len = Ralph).
import subprocess, numpy as np, finalreel as f
SR, S = f.SR, 6.1; RAW = "/mnt/project-files/sounds/last-orders/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int((S + 33.4) * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.5, long=None, af="anull"): x = rd(f"{A}s/{name}.ogg", af); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
def voice(name, a, b, t, loud=.2): x = f.ends(rd(RAW + name + ".mp3")[int(max(0, a - .04) * SR):int((b + .12) * SR)], .01, .05); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); put(np.tanh(x * 1.2) / 1.2, t)
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())

put(f.ends(level(rd("/mnt/project-files/sounds/five-dice/raw/film/night.mp3"), .03)[:int(5.6 * SR)], .4, .2), 0)
for t in (.35, .73, 1.11, 1.49, 1.85, 4.72, 5.08): fx("step", t, .2)
voice("hero", .45, 1.0, .5, .1); voice("hero", 1.12, 2.44, 1.2); voice("hero", 2.80, 3.96, 2.95); voice("hero", 4.16, 5.6, 4.3)
fx("swipe", 5.25, .3); fx("crowd", 5.3, .22, 2.4)
song = level(rd(A + "n-crazypub.ogg"), .17); t = np.arange(len(song)) / SR; put(song * np.interp(t, [25.3, 25.7], [1, .4])[:, None], S) # quieter under Len
fx("boing", S + 1.45, .3); fx("swipe", S + 2.35, .25); voice("goat", 0, 1.9, S + 5.45, .13); fx("applause", S + 7.4, .13, 1.4)
fx("m-wreck", S + 8.8, .22, .9); fx("drum", S + 8.85, .2, .6)
fx("ripple", S + 10.2, .3, .7); fx("boom", S + 10.95, .45, 1.2); fx("splash", S + 11.0, .45)
for t in (11.75, 12.2, 12.65, 13.05): fx("splash", S + t, .45, None, "asetrate=36000,aresample=48000")
fx("gasp", S + 12.0, .2); fx("splash", S + 13.6, .4); fx("splash", S + 14.24, .4)
for t in (17.2, 17.9, 18.6): fx("m-glug", S + t, .2)
fx("splash", S + 19.6, .35); fx("splash", S + 20.24, .35); fx("glass", S + 21.72, .5)
fx("slide", S + 24.3, .3); fx("splash", S + 24.75, .45); fx("m-glug", S + 25.0, .4)
voice("len", .40, 1.28, S + 25.65, .24); voice("len", 1.52, 2.28, S + 26.75, .24); fx("boing", S + 27.75, .4); fx("splash", S + 27.85, .4)
voice("len", 3.28, 4.40, S + 28.0, .24); voice("len", 4.56, 6.3, S + 29.25, .24); fx("glass", S + 29.1, .2)
voice("hero", 2.80, 3.96, S + 31.55); fx("m-glug", S + 32.6, .4)
y = np.tanh(out / abs(out).max() * 1.6); f.save("quietbeer", f.ends(y, .005, .5))
