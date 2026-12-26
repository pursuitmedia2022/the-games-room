# Wordsmith's winner film (Kevin 2026-12-26): the first half of "Spell It Out", with the sung D-A-N-C-E lifted out so that the winner's own name can land on those beats, then the last shout.
# Needs the band without the singers: project files sounds/wordsmith/raw/band.npy (made with the spleeter 2 stems model of sherpa-onnx).   usage: python3 spellwin.py -> site/audio/n-spellwin
import numpy as np, finalreel as f
SR, B, RAW = 44100, 60 / 125.5, "/mnt/project-files/sounds/wordsmith/raw/"
song, band = (np.load(RAW + n).astype("f8") for n in ("theme-a.npy", "band.npy")); n = min(len(song), len(band)); song, band = song[:n], band[:n]
at = lambda beat: int((beat * B - .01) * SR)
# how much of the singers is in: out from beat 14.9 to 23.95 (D A N C E), and from 42.9 to 44.1 (the last D)
v = np.ones(n); r = 900
for a, b in ((14.85, 23.93), (42.8, 44.08)): a, b = at(a), at(b); v[a:b] = 0; v[a - r:a] = np.linspace(1, 0, r); v[b:b + r] = np.linspace(0, 1, r)
x = song * v[:, None] + band * 1.12 * (1 - v)[:, None]
a, b, q = at(31), at(43), 700; k = np.linspace(0, 1, q)[:, None]; cut = x[b:].copy(); cut[:q] = cut[:q] * k + x[a:a + q] * (1 - k) # beats 31 to 43 (W O R D) are left out
f.save("spellwin", np.concatenate([x[:a], cut]))
