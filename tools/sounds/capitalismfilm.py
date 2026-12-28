# Capitalism's intro film (site/js/lib/capfilm.js), "Welcome to Greedwich": his picked song from the first brass hit to the last chord. The kit above it is also what capitalismwin.py mixes with.
# usage: python3 capitalismfilm.py   -> site/audio/n-greedwichfilm. Prints the length music.js needs.
# The takes are in project files sounds/capitalism/raw/ and raw/film/.
import subprocess, numpy as np, finalreel as f
SR, LENGTH, FROM = f.SR, 35.3, 6.41
RAW = "/mnt/project-files/sounds/capitalism/raw/"; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def own(s, name, a, b, t, peak=.6, i=.005, o=.08): x = cut(rd(RAW + f"film/{name}.mp3"), a, b, i, o); s.put(x * peak / abs(x).max(), t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .4))

m = Mix(LENGTH); song = rd(RAW + "theme-i.mp3")
m.put(song[int(FROM * SR):int((FROM + LENGTH) * SR)], 0); f.save("greedwichfilm", f.ends(m.out, .03, .6)) # the whole song, nothing else on top: as he heard it when he said "love it"
