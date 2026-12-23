# python3 sound.py <ev.json> <out.wav>   simple made-up sounds for the concept videos
import json, sys, wave, numpy as np
R = 44100; d = json.load(open(sys.argv[1])); N = int(d["len"] * R); mix = np.zeros(N + R * 6); rng = np.random.default_rng(3)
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
def boom():
    t = T(3); x = lp(ns(3), 420) * 9 * np.exp(-t * 1.7) + np.sin(2 * np.pi * (62 * t - 9 * t * t).clip(-99, 99)) * 1.1 * np.exp(-t * 2.4) + hp(ns(3), 1500) * .35 * np.exp(-t * 14); return np.tanh(x * 1.3) * .95
def cage():
    o = np.zeros(int(1.7 * R))
    for a in np.sort(rng.uniform(.02, 1.4, 95)): k = knock(rng.uniform(1100, 2600), .04, rng.uniform(.04, .16)); i = int(a * R); o[i:i + len(k)] += k
    return o
S = {"tap": lambda: knock(900, .05, .3), "right": lambda: seq([784, 1047], .1), "wrong": lambda: sum(.13 * np.sign(np.sin(2 * np.pi * f * T(.4))) * np.exp(-T(.4) * 5) for f in (155, 164)), "swish": lambda: hp(ns(.25), 1800) * np.sin(np.pi * T(.25) / .25) ** 2 * .07,
     "throw": lambda: hp(lp(ns(.75), 2600), 500) * np.sin(np.pi * T(.75) / .75) ** 2 * .5, "thud": lambda: knock(120, .25, .9), "dab": lambda: knock(260, .12, .8), "drop": lambda: np.concatenate([knock(700, .16, .45), knock(760, .12, .25), knock(800, .1, .13)]), "deal": lambda: np.concatenate([np.r_[knock(500 + 40 * i, .06, .25), np.zeros(int(.05 * R))] for i in range(9)]),
     "boom": boom, "cage": cage, "win": lambda: seq([523, 659, 784, (1047, 1319)], .13), "fanfare": lambda: seq([523, 523, 659, 784, (659, 1047), (784, 1319), (1047, 1568)], .15, s=1.2) }
for t, n in d["ev"]:
    if n == "hiss":  # the fuse and a steady tick, until the bang
        e = next(t for t, n in d["ev"] if n == "boom"); h = hp(ns(e), 3500) * .028 * (1 + .4 * np.sin(T(e) * 23)); mix[:len(h)] += h
        for a in np.arange(.5, e, .5): k = knock(1500, .03, .16); mix[int(a * R):][:len(k)] += k
        continue
    x = S[n](); i = int(t * R); mix[i:i + len(x)] += x
m = np.tanh(mix[:N] * .9); m[-R // 2:] *= np.linspace(1, 0, R // 2); w = wave.open(sys.argv[2], "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes((m * 30000).astype("<i2").tobytes())
