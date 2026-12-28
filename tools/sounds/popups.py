# The sounds of the objects that pop up in Greedwich (site/js/lib/cappages.js): cash, gold bar, paddle, jewel, champagne, ring box.
# usage: python3 popups.py   (the ElevenLabs takes: project files concepts/capitalism/build/badges/src/sounds)
import subprocess, numpy as np
S = "/mnt/project-files/concepts/capitalism/build/badges/src/sounds/"; OUT = "../../site/audio/s/"; SR = 44100
def rd(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S + n + ".mp3", "-f", "f32le", "-ac", "2", "-ar", "44100", "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).copy()
def trim(x):       # from just before the first sound to just after the last
    m = abs(x).max(1); w = np.flatnonzero(m > m.max() * .03); x = x[max(0, w[0] - 120):w[-1] + 4410].copy(); n = min(3000, len(x)); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x
def loud(x, w=8820): c = np.concatenate([[0], np.cumsum((x ** 2).mean(1))]); w = min(w, len(x)); return np.sqrt((c[w:] - c[:-w]).max() / w)
def slow(x, k): t = np.arange(0, len(x) - 1, k); return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def at(parts):     # [(seconds, sound, how loud)]
    y = np.zeros((max(int(s * SR) + len(x) for s, x, _ in parts), 2))
    for s, x, g in parts: i = int(s * SR); y[i:i + len(x)] += x * g
    return y
def save(n, y):
    y = y * min(.16 / loud(y), .95 / abs(y).max())
    for ext, a in (("ogg", ["-c:a", "libvorbis", "-q:a", "3"]), ("m4a", ["-c:a", "aac", "-b:a", "96k"])): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "44100", "-ac", "2", "-i", "-", *a, "-map_metadata", "-1", OUT + n + "." + ext], input=y.astype("f4").tobytes(), check=True)
    print(n, round(len(y) / SR, 2), "s, peak", round(float(abs(y).max()), 2))
# the bundles land at .2, .29 ... (css: .cp-pop .wad), each a little different, then the paper band goes round
hit = trim(rd("wads")); save("wads", at([(.18 + i * .09, slow(hit, k), .75) for i, k in enumerate((.62, .7, .66, .74, .7))] + [(.72, hit, 1)]))
for n, wait in (("goldbar", .26), ("paddleup", 0), ("jewel", .1), ("bubbly", .24), ("ringbox", .15)): save(n, at([(wait, trim(rd(n)), 1)]))
