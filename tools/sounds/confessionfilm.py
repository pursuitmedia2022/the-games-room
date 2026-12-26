# Truth or Sip's intro film "Is This Thing On?" (site/js/lib/tosfilm.js): one soundtrack with the voices, the loudspeakers, the effects and the song in it.
# usage: python3 confessionfilm.py   -> site/audio/n-thingon. Prints the length music.js needs. S = when the song starts, the same S as in tosfilm.js.
# The takes are in project files sounds/truth-or-sip/raw/film-*.mp3 (ElevenLabs: Father Pint = Cormac, whoever is in the booth = Ozzy, "That was YOU?" = Laura, the nervous one = Timmy).
# The song is "Bless Me, Father Pint" from the bar before the verse to the end, with two bars taken out (CUT to ON) of the tune before "Cheers, Father!".
import subprocess, numpy as np, finalreel as f
SR, S, LENGTH = f.SR, 30.9, 49.4; FROM, CUT, ON = 11.28, 21.57, 25.01; RAW = "/mnt/project-files/sounds/truth-or-sip/raw/film-"; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(max(0, a) * SR):int(b * SR)], i, o)
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
def even(x, loud): e = abs(x).max(1); return np.tanh(x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()) * 1.2) / 1.2
out = np.zeros((int(LENGTH * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.4, long=None): x = rd(f"{A}s/{name}.ogg"); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
def own(name, a, b, t, peak=.5): x = cut(rd(RAW + name + ".mp3"), a, b, .005, .08); put(x * peak / abs(x).max(), t)
def voice(name, a, b, t, loud=.2): put(even(cut(rd(RAW + name + ".mp3"), a - .04, b + .12), loud), t)
def speakers(name, a, b, t, loud=.24, far=1.): # the same words out of four brass horns on a church tower: no lows, no highs, a bit overloaded, and coming back off the hills
    x = even(cut(rd(RAW + name + ".mp3"), a - .04, b + .12), .2).mean(1); X = np.fft.rfft(x, len(x) + SR // 10); w = np.fft.rfftfreq(len(x) + SR // 10, 1 / SR); y = np.fft.irfft(X / ((1 + (420 / np.maximum(w, 1)) ** 6) * (1 + (w / 4300) ** 8)))
    y = np.tanh(y / abs(y).max() * 3); y = y * loud / np.sqrt((y[abs(y) > .1] ** 2).mean()); long = np.zeros((len(y) + 2 * SR, 2))
    for d, g, l in ((0, 1, .5), (.09, .3, .8), (.34, .24 * far, .15), (.68, .13 * far, .85), (1.05, .07 * far, .3)): n = int(d * SR); long[n:n + len(y)] += np.outer(y * g, (np.sqrt(2 * (1 - l)), np.sqrt(2 * l)))
    put(long, t)

tune = level(rd(A + "n-backpew.ogg"), .04); bed = lambda src, t, long: put(cut(tune, src, src + long, .25, .03), t)
# the booth: is this thing on?
bed(0, 0, 9.5); own("mic", .28, 1.25, .55, .5); voice("pint", .22, 2.75, 1.7); voice("pint", 4.45, 5.85, 4.15); fx("click", 5.75, .5); own("mic", 4.25, 5.25, 5.85, .12)
voice("pint", 6.7, 7.8, 6.4, .17); voice("p1", 2.5, 4.05, 7.85, .16)
# all over the village
own("mic", 4.25, 5.25, 9.55, .28); speakers("p1", 2.5, 4.05, 9.9)
for n, t in enumerate((10.7, 10.95, 11.15, 11.3, 11.5, 11.62, 11.75)): fx("click", t, .22)
fx("gasp", 11.5, .22)
bed(9.5, 12.3, 3.1); voice("pint", 8.6, 9.8, 12.4, .17); voice("p1", 4.85, 6.55, 13.65, .16)
# the pew hears it too
speakers("p1", 4.85, 6.55, 15.5, .2, .6); fx("gasp", 16.65, .3); voice("you", .05, 2.05, 16.75, .24); voice("chair", .12, 1.85, 18.95, .17)
own("mic", 4.25, 5.0, 20.6, .22); speakers("p1", 7.25, 9.25, 20.8, .25); voice("p1", 9.95, 10.9, 23.15, .17)
# run!
voice("chair", 3.08, 3.84, 24.1, .26); fx("gallop", 24.45, .35, 1.1); own("doors", 3.2, 5.2, 25.3, .6); own("doors", .3, 1.2, 26.5, .4)
fx("stamp", 27.15, .4); voice("pint", 11.0, 12.1, 27.35, .23); voice("pint", 13.0, 14.7, 28.85, .23)
# the song
song = level(rd(A + "n-fatherpint.ogg"), .17); n0 = int(.03 * SR); r = np.linspace(0, 1, n0)[:, None]; a, b, c = (int(v * SR) for v in (FROM, CUT, ON)); one, two = song[a:b].copy(), song[c:]
one[-n0:] = one[-n0:] * (1 - r) + song[c - n0:c] * r; put(f.ends(np.concatenate([one, two]), .01, .05), S); at = lambda v: S + v - FROM
fx("choir", at(13.0), .12, 1.6); fx("press", at(16.05), .3); fx("boing", at(17.0), .22); fx("splat", at(17.75), .3); fx("m-smash", at(18.6), .4, 1.2); fx("bell", at(19.9), .4); fx("stamp", at(21.57) + .1, .4); fx("m-glug", at(28.2) - ON + CUT, .3, 1.2)
# the village again, fast asleep
speakers("pint", 15.5, 17.1, 45.35, .17); 
for t in (47.0, 47.12, 47.2, 47.3): fx("click", t, .22)
speakers("pint", 17.92, 18.85, 47.6, .22); own("mic", 4.3, 4.9, 48.6, .2)
y = np.tanh(out / abs(out).max() * 1.6); f.save("thingon", f.ends(y, .005, .4))
