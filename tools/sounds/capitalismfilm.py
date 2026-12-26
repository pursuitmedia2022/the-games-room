# Capitalism's intro film (site/js/lib/capfilm.js), "Welcome to Greedwich": one soundtrack with the voices, the effects and his picked song in it.
# usage: python3 capitalismfilm.py   -> site/audio/n-greedwichfilm. Prints the length music.js needs. S = when the song starts, the same S as in capfilm.js.
# The takes are in project files sounds/capitalism/raw/ and raw/film/ (ElevenLabs: the butler = Lord Alistair, the players = Georgee and Dr. Quibble).
import subprocess, numpy as np, finalreel as f
SR, S, LENGTH, FROM = f.SR, 9.6, 57.6, 6.41; END = S + 35.1; RAW = "/mnt/project-files/sounds/capitalism/raw/"; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def own(s, name, a, b, t, peak=.6, i=.005, o=.08): x = cut(rd(RAW + f"film/{name}.mp3"), a, b, i, o); s.put(x * peak / abs(x).max(), t)
    def voice(s, name, a, b, t, loud=.2): x = cut(rd(RAW + f"film/{name}.mp3"), max(0, a - .04), b + .1); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .4))

m = Mix(LENGTH); song = rd(RAW + "theme-i.mp3"); song *= .16 / np.sqrt((song[int(FROM * SR):] ** 2).mean())
# outside: wind over an empty road, and hopping
m.own("wind", 0, 9.4, 0, .1, .4, .3)
for n in range(5): m.fx("coinstep", .1 + n * .24, .2, .4)
m.voice("player-a", .04, 2.0, .85); m.fx("trap", 2.35, .2, .5)
m.voice("butler", .2, 1.95, 3.05); m.voice("butler", 2.5, 4.3, 4.75); m.voice("player-a", 3.25, 3.98, 6.6); m.voice("butler", 5.2, 6.08, 7.42)
m.fx("swipe", 8.12, .3); m.fx("register", 8.55, .4, .9); m.voice("butler", 7.36, 7.95, 8.95, .22)
# the song
m.put(cut(song, FROM, FROM + 35.1, .02, .3), S)
m.own("gates", 0, 1.6, S, .3)
m.fx("bonus", S + 4.85, .16, 1.0); m.fx("fall", S + 8.25, .5, .9); m.fx("glass", S + 8.3, .25, .8); m.fx("coins", S + 8.45, .3, .7)
m.fx("splash", S + 9.95, .28); m.fx("splash", S + 11.05, .18); m.own("cork", 0, 2.4, S + 12.7, .22); m.fx("crowd", S + 15.8, .12, 1.7)
m.fx("stamp", S + 18.12, .35); m.fx("dice", S + 19.0, .4, 1.2)
for b in (.12, .4, .68, .95): m.fx("stamp", S + 22.3 + b, .28)
for b in (.15, .35, .55, .75): m.fx("fall", S + 23.9 + b, .2, .4)
m.own("cork", 0, 2.4, S + 28.72, .5); m.fx("fireworks", S + 28.9, .2, 3.0); m.fx("swipe", S + 30.7, .2); m.fx("swipe", S + 31.1, .2)
m.own("cork", 0, 2.4, S + 32.32, .55); m.own("cork", 0, 2.4, S + 32.75, .4); m.fx("fireworks", S + 32.5, .22, 2.6); m.fx("applause", S + 33.2, .22, 1.9)
# afterwards: crickets, and a bill
m.own("crickets", 0, 9.9, END - .1, .09, .2, .5); m.voice("butler", 8.5, 9.2, END + .85)
m.fx("tape", 46.42, .3, 1.1); m.fx("ledger", 46.5, .25, .9); m.fx("register", 48.6, .3, .8)
m.voice("player-a", 5.35, 6.4, 49.4, .24); m.voice("butler", 9.76, 10.62, 50.56); m.voice("player-b", .12, 1.46, 51.65, .24); m.voice("butler", 11.36, 12.96, 53.18)
# the logo, on the song's last chord
end = cut(song, FROM + 32.35, FROM + 35.1, .01, .3); m.put(end, 54.9); m.fx("stamp", 55.05, .4)
m.done("greedwichfilm")
