# Capitalism's intro film (site/js/lib/capfilm.js), "Welcome to Greedwich": one soundtrack with the effects and his picked song in it.
# usage: python3 capitalismfilm.py   -> site/audio/n-greedwichfilm. Prints the length music.js needs. At JOIN the song jumps SKIP seconds (eight bars) to the chorus, the same as in capfilm.js.
# The takes are in project files sounds/capitalism/raw/ and raw/film/.
import subprocess, numpy as np, finalreel as f
SR, JOIN, SKIP, LENGTH, FROM = f.SR, 3.2, 12.8, 25, 6.41; S = -SKIP; # everything after the join is timed by the song
RAW = "/mnt/project-files/sounds/capitalism/raw/"; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def own(s, name, a, b, t, peak=.6, i=.005, o=.08): x = cut(rd(RAW + f"film/{name}.mp3"), a, b, i, o); s.put(x * peak / abs(x).max(), t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .4))

m = Mix(LENGTH); song = rd(RAW + "theme-i.mp3"); song *= .16 / np.sqrt((song[int(FROM * SR):] ** 2).mean())
# the song
m.put(cut(song, FROM, FROM + JOIN + .015, .02, .03), 0); m.put(cut(song, FROM + JOIN + SKIP - .015, FROM + 35.1, .03, .3), JOIN - .015)
m.own("gates", 0, 1.6, 0, .3)
m.fx("crowd", S + 15.8, .12, 1.7)
m.fx("stamp", S + 18.12, .35); m.fx("dice", S + 19, .4, 1.2)
for b in (.12, .4, .68, .95): m.fx("stamp", S + 22.3 + b, .28)
for b in (.15, .35, .55, .75): m.fx("fall", S + 23.9 + b, .2, .4)
m.own("cork", 0, 2.4, S + 28.72, .5); m.fx("fireworks", S + 28.9, .2, 3.0); m.fx("swipe", S + 30.7, .2); m.fx("swipe", S + 31.1, .2)
m.own("cork", 0, 2.4, S + 32.32, .55); m.own("cork", 0, 2.4, S + 32.75, .4); m.fx("fireworks", S + 32.5, .22, 2.6); m.fx("applause", S + 33.2, .22, 1.9)
# the logo, on the song's last chord
end = cut(song, FROM + 32.35, FROM + 35.1, .01, .3); m.put(end, S + 35.1); m.fx("stamp", S + 35.25, .4)
m.done("greedwichfilm")
