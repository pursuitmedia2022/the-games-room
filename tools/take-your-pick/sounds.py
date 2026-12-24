# python3 tools/take-your-pick/sounds.py   makes site/audio/typ/*.ogg and *.m4a (needs numpy and ffmpeg). Every sound is made from scratch here:
# a plucked electric guitar (Karplus-Strong through a soft overdrive), cloth, and a small festival crowd.
import subprocess, wave, tempfile, os, numpy as np
from pathlib import Path
R = 44100; rng = np.random.default_rng(11); OUT = Path(__file__).resolve().parents[2] / "site/audio/typ"; OUT.mkdir(parents=True, exist_ok=True)
T = lambda s: np.arange(int(s * R)) / R; ns = lambda s: rng.standard_normal(int(s * R))
def lp(x, f): X = np.fft.rfft(x); k = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (k / f) ** 4), len(x))
hp = lambda x, f: x - lp(x, f); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, s, damp=.996):
    n = int(R / hz(m)); b = lp(rng.uniform(-1, 1, n), 4200); N = int(s * R); o = np.empty(N); o[:n] = b[:N]
    for i in range(n, N, n - 1):  # one string length at a time
        k = min(n - 1, N - i); o[i:i + k] = damp * .5 * (o[i - n:i - n + k] + o[i - n + 1:i - n + 1 + k])
    return o / (np.abs(o).max() + 1e-9)
def strum(notes, s, gap=.014, damp=.996, drive=1.6):
    o = np.zeros(int((s + gap * len(notes)) * R))
    for i, m in enumerate(notes): x = pluck(m, s, damp); a = int(i * gap * R); o[a:a + len(x)] += x * .4
    return lp(np.tanh(o * drive), 5200) * .6
def join(*parts):
    n = max(int(t * R) + len(x) for t, x in parts); o = np.zeros(n)
    for t, x in parts: a = int(t * R); o[a:a + len(x)] += x
    return o
def swish(s, v): t = T(s); e = np.sin(np.pi * (t / s) ** .6) ** 2; return v * e * hp(lp(ns(s), 1700), 220)
def crowd(s, v):
    t = T(s); o = .8 * lp(hp(ns(s), 500), 2200)
    for _ in range(26):  # voices going "wooo", each on its own note and bending
        f = rng.uniform(260, 620); p = np.cumsum(f * (1 + .18 * np.sin(np.pi * np.clip(t / s * rng.uniform(.9, 1.5), 0, 1)) + .012 * np.sin(2 * np.pi * rng.uniform(4, 7) * t))) / R
        o += rng.uniform(.03, .08) * sum(np.sin(2 * np.pi * p * k) / k ** 1.4 for k in (1, 2, 3)) * np.clip((t - rng.uniform(0, .25)) * 9, 0, 1)
    for a in rng.uniform(0, s - .05, int(70 * s)): c = hp(ns(.018), 900) * np.exp(-T(.018) * 260) * rng.uniform(.2, .7); i = int(a * R); o[i:i + len(c)] += c
    return v * o * np.clip(t * 7, 0, 1) * np.clip((s - t) / (s * .6), 0, 1)
E5, A5, D5, G5 = (40, 47, 52, 56, 59, 64), (45, 52, 57, 61, 64), (50, 57, 62, 66), (43, 50, 55, 59, 62, 67)
S = { "drop": swish(.55, 1.1), "pick": strum(A5, .8), "fly": swish(.7, 1), "ask": strum((57, 64), .5, .1), "lock": strum((52,), .16, 0, .96),
    "right": join((0, strum(D5, .35)), (.16, strum(A5, 1.1)), (.12, crowd(1.7, .3))), "wrong": join((0, strum((41, 47), .22, .01, .97)), (.2, strum((40, 46), .5, .01, .975))),
    "open": join((0, strum(E5, .4)), (.32, strum(G5, .3)), (.56, strum(A5, 1.3))), "end": join((0, strum(E5, .4)), (.3, strum(G5, .4)), (.6, strum(A5, .4)), (.95, strum(E5, 2.2, .022)), (.7, crowd(3, .5))) }
for name, x in S.items():
    x = np.tanh(x * .95); n = min(len(x), int(.03 * R)); x[-n:] *= np.linspace(1, 0, n); f = tempfile.mktemp(".wav"); w = wave.open(f, "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes((x * 30000).astype("<i2").tobytes()); w.close()
    for ext, c in (("ogg", ["-c:a", "libvorbis", "-q:a", "5"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, *c, str(OUT / f"{name}.{ext}")], check=True)
    print(name, round(len(x) / R, 2), "peak", round(float(np.abs(x).max()), 2)); os.remove(f)
