# Doghouse Poker's winner's film (site/js/lib/dhfilm.js; the intro is in shortintros.py): one soundtrack with the voices, the effects and the song in it.
# usage: python3 doghousefilm.py   -> site/audio/n-walkies. Prints the length music.js needs.
# The takes are in project files sounds/holdem/raw/film/ (ElevenLabs: the owner = Quibble, Brutus = Jacob L.,
# Lucky = Georgee). The song is "Bad, Bad Dog", with four bars taken out (CUT + BARS) before the last "Bad, bad dog".
import subprocess, numpy as np, finalreel as f
SR = f.SR; CUT, BARS = 20.55, 8.14; RAW = "/mnt/project-files/sounds/holdem/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
def duck(x, t0, a, b, by): t = np.arange(len(x)) / SR + t0; return x * (1 - by * np.clip((t - a) / .08 + 1, 0, 1) * np.clip((b - t) / .1 + 1, 0, 1))[:, None] # x starts at t0; quieter from a to b, while somebody talks
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def own(s, name, a, b, t, peak=.6): x = cut(rd(RAW + name + ".mp3"), a, b, .005, .08); s.put(x * peak / abs(x).max(), t)
    def voice(s, name, a, b, t, loud=.2): x = cut(rd(RAW + name + ".mp3"), max(0, a - .04), b + .12); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .4))

n0 = int(.03 * SR); r = np.linspace(0, 1, n0)[:, None]; C = 14.6; m = Mix(26.8) # walkies!
m.fx("victory", 0, .4); m.voice("owner-win", .08, 1.08, .35, .24); m.fx("chips", 1.3, .35); m.fx("awww", 1.75, .4)
m.fx("slide", 3.2, .35, .6); m.voice("owner-win", 1.76, 2.6, 3.25); m.fx("slide", 4.05, .35, .6); m.voice("owner-win", 3.28, 4.2, 4.08)
m.voice("owner", 10.72, 12.56, 5.1); m.voice("brutus", 3.34, 3.84, 7.1, .22); m.fx("swipe", 7.65, .4)
m.voice("owner-win", 5.44, 6.04, 8.6); m.voice("owner-win", 6.96, 7.72, 9.5, .23); m.fx("gasp", 10.6, .4)
for n, t in enumerate((11.15, 11.6, 11.95, 12.2, 12.4, 12.55, 12.68, 12.79, 12.89)): m.fx("stamp", t, .22 + n * .03, .3)
m.own("keys", 3.18, 3.75, 13.0, .85); m.fx("gallop", 13.15, .4, 1.4); m.own("barks", 0, 1.6, 13.0, .3); m.voice("owner-win", 8.88, 10.52, 13.1, .25)
a, b, c = (int(v * SR) for v in (16.38, CUT, CUT + BARS)); song = level(rd(A + "n-badbaddog.ogg"), .16); one, two = song[a:b].copy(), song[c:]; one[-n0:] = one[-n0:] * (1 - r) + song[c - n0:c] * r; song = f.ends(np.concatenate([one, two]), .01, .05)
for q in ((15.05, 16.0), (17.25, 17.95), (18.85, 20.5), (20.75, 21.3), (21.85, 22.6)): song = duck(song, C, *q, .45) # quieter while somebody shouts
m.put(song, C); m.voice("owner-win", 11.74, 12.68, 15.05, .25); m.voice("owner-win", 13.57, 14.28, 17.25, .25); m.voice("yet", .08, 1.92, 18.78, .22); m.own("meow", .1, 1.0, 20.72, .5); m.own("barks", 0, 1.2, 21.3, .3); m.voice("owner-win", 14.8, 15.72, 21.8, .25)
for t in (14.6, 16.6): m.fx("gallop", t, .25, 1.95)
m.fx("gallop", 21.75, .3, 1.1); m.fx("m-wreck", 22.88, .5, 2.0); m.fx("fall", 23.75, .3, .4); m.fx("boing", 24.45, .3); m.voice("lucky", 2.7, 3.68, 24.6, .24)
m.done("walkies")
