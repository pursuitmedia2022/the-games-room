# Outrank: The Empty Throne (2026-12-25). The song (words in project files sounds/outrank/) is both the start screen's and the intro film's; the tune
# under the game is "Creeping About", one of the tunes made for Motive that Kevin didn't pick there.
# usage: python3 outrank.py -> site/audio/n-emptythrone, n-creepingabout. Prints the lengths music.js needs.
import numpy as np, sys, subprocess
from build import seam, wr
SR = 44100; P = "/mnt/project-files/sounds/"; SITE = "../../site/audio/"
rd = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", P + f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def save(name, x):
    x = x * min(.0715 / np.sqrt((x ** 2).mean()), .95 / abs(x).max()) # the same loudness as the other games' tunes
    wr(x, SITE + "n-" + name, ("4", "128k")); print(name, "%.5f" % (len(x) / SR))
if __name__ == "__main__":
    x = rd("outrank/raw/theme.mp3")[:int(30.8 * SR)].copy(); n = int(.4 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; save("emptythrone", x)
    x = rd("motive/raw/back-c.mp3"); s, e, d = seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
    e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
    y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2); print("seam", s / SR, d); save("creepingabout", y)
