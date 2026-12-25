# Inside Job: Kevin's picks (2026-12-25). Theme C "Rat in the Family" and backing tune 1 "Tiptoe" become app files.
# The takes are in project files sounds/inside-job/raw/. usage: python3 insidejob.py   -> site/audio/n-ratfamily, n-ratchorus, n-tiptoe. Prints the numbers music.js needs.
import subprocess, sys, numpy as np
sys.argv = sys.argv[:1]
from build import seam, wr
SR = 44100; RAW = "/mnt/project-files/sounds/inside-job/raw/"; SITE = "../../site/audio/"
rd = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", RAW + f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def save(name, x):
    x = x * min(.0715 / np.sqrt((x ** 2).mean()), .95 / abs(x).max()) # the same loudness as the other games' tunes
    wr(x, SITE + "n-" + name, ("4", "128k")); print(name, "%.5f" % (len(x) / SR))
def ends(x, a, b):
    x = x.copy(); a, b = int(a * SR), int(b * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; return x
if __name__ == "__main__":
    x = rd("theme-c.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
    save("ratfamily", ends(x[a:b], .005, .3))
    save("ratchorus", ends(x[int(18.95 * SR):b], .05, .3)) # "There's a rat, there's a rat..." is sung from 19.18 s
    x = rd("back-a.mp3"); s, e, d = seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
    e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
    y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2)
    save("tiptoe", y)
