# Roulette's intro film (site/js/lib/rlfilm.js), "One spin, then home": one soundtrack with the voices, the effects and the song in it.
# usage: python3 roulettefilm.py   -> site/audio/n-straighthome. Prints the length music.js needs.
# S = when the song starts, the same S as in rlfilm.js. Before that the song's own band plays softly under the talking: the take has 22 seconds of it before FROM.
# The takes are in project files sounds/roulette/raw/ and raw/film/ (ElevenLabs: Gaston = Olivier, the players = Georgee and Dr. Quibble).
import subprocess, numpy as np, finalreel as f
SR, S, LENGTH, FROM, BEAT = f.SR, 11.2, 51.6, 22.73, .4; RAW = "/mnt/project-files/sounds/roulette/raw/"; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
def duck(x, t0, a, b, by): t = np.arange(len(x)) / SR + t0; return x * (1 - by * np.clip((t - a) / .08 + 1, 0, 1) * np.clip((b - t) / .1 + 1, 0, 1))[:, None] # x starts at t0; quieter from a to b, while somebody talks
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def own(s, name, a, b, t, peak=.6, i=.005, o=.08): x = cut(rd(RAW + f"film/{name}.mp3"), a, b, i, o); s.put(x * peak / abs(x).max(), t)
    def voice(s, name, a, b, t, loud=.2): x = cut(rd(RAW + f"film/{name}.mp3"), max(0, a - .04), b + .12); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .4))

m = Mix(LENGTH); song = rd(RAW + "theme-a.mp3"); song *= .16 / np.sqrt((song[int(FROM * SR):] ** 2).mean())
# the red carpet: the band plays softly, and swells into the song
band = cut(song, FROM - S, FROM + .02, .3, .02); t = np.arange(len(band)) / SR; band *= (.4 + .6 * np.clip((t - 10.1) / 1.1, 0, 1) ** 2)[:, None]
m.put(band, 0); m.fx("crowd", 0, .1, 3)
for n in range(8): m.fx("coinstep", .1 + n * .2, .22, .4)
m.voice("gaston", .05, .8, 1.35, .17)
m.voice("player-a", .05, 2.42, 2.65); m.voice("player-b", .1, 1.87, 5.35); m.voice("gaston", 1.15, 1.97, 7.35); m.voice("gaston", 2.5, 4.12, 8.75, .2)
# the song
body = cut(song, FROM, FROM + 25.95, .02, .35); body = duck(body, S, 20.75, 22.45, .55); m.put(body, S)
m.fx("dealt", S + .05, .3); m.fx("swipe", S + .35, .35); m.fx("fall", S + 4.0, .5, .8); m.fx("chips", S + 4.05, .4)
m.own("drive", 1.0, 2.2, S + 4.75, .3); m.fx("fall", S + 5.95, .5, .8); m.fx("chips", S + 6.0, .4)
m.fx("roulette", S + 6.35, .35, 2.1); m.fx("tile", S + 8.3, .5); m.fx("tile", S + 8.52, .45); m.fx("tile", S + 8.7, .4); m.fx("awww", S + 8.95, .28, 1.4)
m.voice("gaston", 4.7, 5.6, 20.8, .22); m.voice("gaston", 5.8, 6.6, 21.72, .22)
for n in range(3): m.fx("stamp", S + 11.2 + n * 1.6, .25, .4)
m.fx("bonus", S + 19.9, .2, 1.2); m.fx("crowd", S + 21.6, .16, 3.5); m.fx("applause", S + 24.2, .2, 1.9)
# sunrise
dawn = rd(RAW + "film/morning.mp3"); dawn = f.ends(np.concatenate([dawn[:int(7.9 * SR)], dawn[:int(4 * SR)]]), .5, .5); m.put(dawn * .05 / np.sqrt((dawn ** 2).mean()), 37.0)
m.voice("player-a", 3.3, 5.12, 38.5, .17)
m.own("drive", .6, 4.2, 40.35, .55, .1, .4); m.voice("gaston", 6.8, 7.42, 41.75, .22); m.fx("splash", 42.25, .45)
m.voice("player-b", 2.5, 3.72, 43.5, .17)
m.fx("coins", 45.0, .22, .7); m.voice("player-a", 5.9, 6.67, 46.0, .16); m.voice("player-b", 4.2, 5.42, 47.0, .24); m.own("barrels", 0, 2.35, 47.75, .5)
# the logo, on the song's last chord
end = cut(song, FROM + 24.3, FROM + 25.95, .01, .3); m.put(end, 49.6); m.fx("stamp", 49.75, .4)
m.done("straighthome")
