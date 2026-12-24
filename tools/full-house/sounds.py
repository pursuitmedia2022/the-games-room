# python3 tools/full-house/sounds.py   makes site/audio/fh/*.ogg and *.m4a (needs numpy and ffmpeg). Every sound is made from scratch here.
import subprocess, wave, tempfile, os, numpy as np
from pathlib import Path
R = 44100; rng = np.random.default_rng(3); OUT = Path(__file__).resolve().parents[2] / "site/audio/fh"; OUT.mkdir(parents=True, exist_ok=True)
T = lambda s: np.arange(int(s * R)) / R
def lp(x, f):  # soft low-pass by FFT
    X = np.fft.rfft(x); k = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (k / f) ** 4), len(x))
hp = lambda x, f: x - lp(x, f); ns = lambda s: rng.standard_normal(int(s * R))
def bell(f, s=.7, v=.22): t = T(s); return v * sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) / m for m, q in ((1, 5), (2, 8), (3.01, 12)))
def seq(notes, gap, **k):
    o = np.zeros(int((gap * len(notes) + 1.6) * R))
    for i, f in enumerate(notes):
        for g in (f if isinstance(f, tuple) else (f,)): b = bell(g, **k); a = int(i * gap * R); o[a:a + len(b)] += b
    return o
def knock(f, s=.09, v=.5): t = T(s); return v * np.sin(2 * np.pi * f * t * (1 - t * 2)) * np.exp(-t * 45)
def clack(f, v, tau=.0035):  # two hard hollow balls meeting: a few short, untuned modes and a snap, never a note
    t = T(.035); x = sum(a * np.sin(2 * np.pi * f * m * t + rng.uniform(0, 6)) * np.exp(-t / (tau / m ** .5)) for m, a in ((1, 1), (1.58, .8), (2.31, .6), (3.17, .35))); x += rng.standard_normal(len(t)) * np.exp(-t / .0012) * .9; x[:12] *= np.linspace(0, 1, 12); return v * x
def room(x, wet=.22, s=.28):  # a small room round it
    n = int(s * R); h = lp(rng.standard_normal(n), 5000) * np.exp(-np.arange(n) / (n / 5)); h /= np.sqrt((h ** 2).sum()); m = len(x) + n; return np.pad(x, (0, n)) + wet * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)
def cage():  # a couple of dozen balls tumbling: hundreds of small clacks that thicken and thin with the turning, over a soft rolling rumble
    o = np.zeros(int(1.75 * R)); t = np.arange(len(o)) / R; sp = np.clip(t / .25, 0, 1) * np.clip((1.45 - t) / .5, 0, 1)
    for a in rng.uniform(0, 1.5, 620):
        w = sp[int(a * R)]
        if rng.random() < w: k = clack(rng.uniform(1500, 3400), min(.16, rng.lognormal(-3.7, .7)) * (.4 + .6 * w)); i = int(a * R); o[i:i + len(k)] += k[:len(o) - i]
    roll = hp(lp(ns(1.75), 750), 140); o += roll / np.abs(roll).max() * .07 * sp * (1 + .35 * np.sin(2 * np.pi * 3.2 * t)); return room(o) * .8
def drop():  # one ball landing in the brass cup and settling
    o = np.zeros(int(.6 * R))
    for a, v in ((0, .4), (.13, .2), (.215, .11), (.27, .06), (.305, .035)): k = clack(1250, v, .006); i = int(a * R); o[i:i + len(k)] += k
    return room(o, .25)
def dab(): t = T(.09); return lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 55) * 1.6
S = {
    "cage": cage(), "drop": drop(), "dab": dab(),
    "deal": np.concatenate([np.r_[hp(ns(.035), 1500) * np.exp(-T(.035) * 90) * .12, np.zeros(int(.03 * R))] for i in range(16)]),
    "right": seq([784, 1047], .1), "wrong": sum(.13 * np.sign(np.sin(2 * np.pi * f * T(.4))) * np.exp(-T(.4) * 5) for f in (155, 164)),
    "line": seq([523, 659, 784, (1047, 1319)], .13), "house": seq([523, 523, 659, 784, (659, 1047), (784, 1319), (1047, 1568)], .15, s=1.2) }
for name, x in S.items():
    x = np.tanh(x * .9); n = min(len(x), int(.02 * R)); x[-n:] *= np.linspace(1, 0, n); f = tempfile.mktemp(".wav"); w = wave.open(f, "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes((x * 30000).astype("<i2").tobytes()); w.close()
    for ext, c in (("ogg", ["-c:a", "libvorbis", "-q:a", "5"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f, *c, str(OUT / f"{name}.{ext}")], check=True)
    os.remove(f)
