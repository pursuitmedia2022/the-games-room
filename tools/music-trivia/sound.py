# python3 sound.py <ev.json> <out.wav>   music and effects for the concept videos. Every tune is out of copyright and played here by simple synths.
import json, sys, wave, numpy as np
R = 44100; rng = np.random.default_rng(5); T = lambda s: np.arange(int(s * R)) / R; ns = lambda s: rng.standard_normal(int(s * R))
def lp(x, f): X = np.fft.rfft(x); k = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (k / f) ** 4), len(x))
hp = lambda x, f: x - lp(x, f)
def hz(n): return 440 * 2 ** (({"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[n[0]] + n.count("#") - n.count("b") + 12 * int(n[-1]) - 57) / 12)
def env(n, a, r): e = np.ones(n); a = max(1, min(n, int(a * R))); r = max(1, min(n, int(r * R))); e[:a] *= np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r); return e
def harm(f, t, amps): return sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(amps) if a and f * (i + 1) < 12000)
def strings(f, s): t = T(s + .12); return .16 * sum(harm(f * d, t + q, [1 / (i + 1) * .86 ** i for i in range(12)]) for d, q in ((1, 0), (1.004, .3), (.996, .7))) * env(len(t), .018, .11)
def brass(f, s): t = T(s + .06); b = 1 - .55 * np.exp(-t * 16); return .3 * sum((b ** i) * .8 ** i * np.sin(2 * np.pi * f * (i + 1) * (t + .0008 * np.sin(2 * np.pi * 5.2 * t) / 5)) / (1 + i * .35) for i in range(9)) * env(len(t), .015, .06)
def organ(f, s): t = T(s + .05); return .22 * harm(f, t, [1, .8, .5, .5, 0, .25, 0, .25]) * env(len(t), .01, .05)
def glock(f, s): t = T(1.1); return .34 * (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) + .4 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 7) + .25 * np.sin(2 * np.pi * f * 4.1 * t) * np.exp(-t * 14))
def piano(f, s): t = T(s + .5); return .3 * sum(np.sin(2 * np.pi * f * (i + 1) * t) * np.exp(-t * (2.5 + i * 1.6)) * .62 ** i for i in range(8)) * env(len(t), .003, .3)
def bass(f, s): t = T(s); return .42 * harm(f, t, [1, .5, .25, .12]) * np.exp(-t * 2.2) * env(len(t), .005, .05)
def gtr(f, s): t = T(s); return .16 * np.tanh(3.2 * (harm(f, t, [1, .6, .45, .3, .2, .15]) + harm(f * 1.4983, t, [.9, .5, .4, .2]) + .5 * harm(f * 2, t, [.8, .4]))) * env(len(t), .004, .05) * np.exp(-t * .5)
kick = lambda: .9 * np.sin(2 * np.pi * (48 * T(.3) + 9 * (1 - np.exp(-T(.3) * 28)))) * np.exp(-T(.3) * 11)
snare = lambda: (.32 * hp(ns(.2), 900) * np.exp(-T(.2) * 20) + .3 * np.sin(2 * np.pi * 190 * T(.2)) * np.exp(-T(.2) * 26))
hat = lambda: .09 * hp(ns(.06), 6500) * np.exp(-T(.06) * 60)
sleigh = lambda: .11 * hp(ns(.14), 5200) * np.exp(-T(.14) * 24)
def put(o, t, x, v=1):
    i = int(t * R); e = min(len(o), i + len(x))
    if 0 <= i < e: o[i:e] += v * x[:e - i]
def line(o, inst, notes, beat, v=1, t0=0, leg=.95):
    t = t0
    for n, b in notes:
        if n != "-":
            for q in n.split("+"): put(o, t, inst(hz(q), b * beat * leg), v)
        t += b * beat
    return t
def P(s): return [(x.split(":")[0], float(x.split(":")[1]) if ":" in x else 1.) for x in s.split()]
def song(name):
    o = np.zeros(R * 16)
    if name == "fifth":
        m = P("G4 G4 G4 Eb4:4 F4 F4 F4 D4:5 -:.6 G4 G4 G4 Eb4 Ab4 Ab4 Ab4 G4 Eb5 Eb5 Eb5 C5:4 G4 G4 G4 D4 Ab4 Ab4 Ab4 G4 F5 F5 F5 D5:4 G5 G5 F5 Eb5:3 G5 G5 F5 Eb5:3")
        for d, v in ((0, 1), (-1, .9), (-2, .7)): line(o, strings, [(n[:-1] + str(int(n[-1]) + d) if n != "-" else n, b) for n, b in m], .165, v)
    if name == "bells":
        b = .25; line(o, glock, P("E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4"), b); line(o, piano, P("E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4"), b, .8)
        for i, c in enumerate("C C C C C C C C F F C C D D G G C C C C C C C C".split()): put(o, i * 2 * b, bass(hz({"C": "C3", "F": "F2", "D": "D3", "G": "G2"}[c]), .22), .55); put(o, (i * 2 + 1) * b, sum(piano(hz(q), .15) for q in {"C": ["E3", "G3"], "F": ["A3", "C4"], "D": ["F#3", "A3"], "G": ["G3", "B3"]}[c]), .5)
        for i in range(48): put(o, i * b, sleigh(), 1.3 if i % 2 == 0 else .8)
    if name == "ode":
        m = P("E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2"); line(o, organ, m, .36, .8); line(o, organ, [(n[:-1] + str(int(n[-1]) + 1), b) for n, b in m], .36, .45); line(o, organ, P("C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:2 C3:2"), .36, .7)
    if name == "saints":
        b = .24; line(o, brass, P("C4 E4 F4 G4:5 C4 E4 F4 G4:5 C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:5 E4 E4 D4 C4:3 C4 E4:2 G4 G4 G4 F4:4 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4"), b, .95)
        for i in range(60): put(o, i * b, hat(), 1.2); (put(o, i * b, kick(), .55) if i % 2 == 1 else put(o, i * b, snare(), .45)); 
        for i in range(30): put(o, (3 + i * 2) * b, bass(hz("C3" if i % 2 == 0 else "G2"), .3), .9)
    if name == "tell":
        b = .2; g = "G4:.5 G4:.5 G4 G4:.5 G4:.5 G4 "; m = P(g + "G4:.5 G4:.5 C5 D5 E5 " + g + "C5:.5 E5:.5 D5 B4 G4 " + g + "G4:.5 G4:.5 C5 D5 E5 C5:.5 E5:.5 G5:2 F5:.5 E5:.5 D5:.5 C5:1.5 E5 C5:2"); 
        for k in (0, 1): line(o, brass, m, b, .95, k * 32 * b, .7); line(o, strings, m, b, .4, k * 32 * b, .7)
        for i in range(72): put(o, i * b, bass(hz("C3" if i % 2 == 0 else "G2"), .15), .8); put(o, i * b, hat(), .9); (put(o, i * b, snare(), .4) if i % 2 else put(o, i * b, kick(), .5))
    if name == "riff":
        b = .22
        for k in range(4):
            for i, (c, x) in enumerate(((0, "A2"), (3, "A2"), (4, "C3"), (6, "D3"), (8, "A2"), (11, "A2"), (12, "G2"), (14, "E2"))): put(o, (k * 16 + c) * b, gtr(hz(x), .38)); put(o, (k * 16 + c) * b, bass(hz(x) / 1, .36), .8)
            for i in range(16): put(o, (k * 16 + i) * b, hat(), 1.4); (put(o, (k * 16 + i) * b, kick(), .8) if i % 8 in (0, 3) else None); (put(o, (k * 16 + i) * b, snare(), .9) if i % 8 == 4 else None)
    return o / np.abs(o).max() * .75
SO = {}
def clip(name, off, ln, mode):
    x = SO.setdefault(name, song(name)); a = x[int(off * R):int((off + (ln / 2 if mode == "half" else ln)) * R)].copy()
    if mode == "half": a = lp(np.interp(np.arange(int(ln * R)) / 2, np.arange(len(a)), a), 5000) * 1.1
    if mode == "rev": a = a[::-1].copy()
    return a * env(len(a), .006, .5 if ln > 2.6 else .03)
def bell(f, s=.7, v=.18): t = T(s); return v * sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * q) / m for m, q in ((1, 5), (2, 8), (3.01, 12)))
def seq(notes, gap, **k):
    o = np.zeros(int((gap * len(notes) + 1.6) * R))
    for i, f in enumerate(notes):
        for g in (f if isinstance(f, tuple) else (f,)): put(o, i * gap, bell(g, **k))
    return o
def knock(f, s=.09, v=.5): t = T(s); return v * np.sin(2 * np.pi * f * t * (1 - t * 2)) * np.exp(-t * 45)
def cheer(s, v):
    t = T(s); o = lp(hp(ns(s), 600), 2400) * .7
    for _ in range(int(26 * v) + 5):  # voices going "woo"
        a = rng.uniform(0, s * .55); d = rng.uniform(.5, 1.1); q = T(d); f = rng.uniform(330, 760); g = f * (1 + .35 * np.sin(np.pi * q / d)); put(o, a, .055 * np.sin(2 * np.pi * np.cumsum(g) / R) * np.sin(np.pi * q / d))
    for _ in range(int(90 * v)): put(o, rng.uniform(0, s * .9), hp(ns(.02), 1200) * np.exp(-T(.02) * 220) * .22)
    return v * o * np.minimum(1, t * 6) * np.minimum(1, (s - t) / (s * .5))
def boo(s=2.6):
    t = T(s); o = np.zeros(len(t))
    for _ in range(26): f = rng.uniform(105, 215) * (1 - .12 * t / s); p = 2 * np.pi * np.cumsum(f) / R; a = np.clip((t - rng.uniform(0, .3)) * 6, 0, 1); o += a * (np.sin(p) + .75 * np.sin(2 * p) + .3 * np.sin(3 * p))
    return .05 * o * np.minimum(1, (s - t) / .8)
S = {"tap": lambda: knock(900, .05, .3), "press": lambda: knock(240, .12, .7), "right": lambda: seq([784, 1047], .1), "wrong": lambda: sum(.12 * np.sign(np.sin(2 * np.pi * f * T(.45))) * np.exp(-T(.45) * 5) for f in (155, 164)), "swish": lambda: hp(ns(.25), 1800) * np.sin(np.pi * T(.25) / .25) ** 2 * .06, "buzz": lambda: .16 * np.sign(np.sin(2 * np.pi * 330 * T(.3))) * env(int(.3 * R), .005, .15) + .12 * np.sin(2 * np.pi * 660 * T(.3)),
     "needle": lambda: lp(ns(.12), 300) * 2.2 * np.exp(-T(.12) * 40), "splat": lambda: lp(ns(.18), 1100) * 1.0 * np.exp(-T(.18) * 26), "win": lambda: seq([523, 659, 784, (1047, 1319)], .13), "fanfare": lambda: seq([523, 523, 659, 784, (659, 1047), (784, 1319), (1047, 1568)], .15, s=1.2), "boo": boo, "clunk": lambda: np.r_[knock(180, .1, .8), knock(420, .08, .4)]}
if __name__ == "__main__":
    d = json.load(open(sys.argv[1])); N = int(d["len"] * R); mix = np.zeros(N + R * 6)
    for t, n in d["ev"]:
        p = n.split(":")
        if p[0] == "song": x = clip(p[1], float(p[2]), float(p[3]), p[4] if len(p) > 4 else "") * (float(p[5]) if len(p) > 5 else 1)
        elif p[0] == "cheer": x = cheer(float(p[1]), float(p[2])) * .55
        elif p[0] == "crackle": x = np.zeros(int(float(p[1]) * R)); [put(x, rng.uniform(0, float(p[1])), hp(ns(.004), 1500) * rng.uniform(.03, .12)) for _ in range(int(float(p[1]) * 16))]
        else: x = S[n]()
        put(mix, t, x)
    m = np.tanh(mix[:N] * .95); m[-R // 2:] *= np.linspace(1, 0, R // 2); w = wave.open(sys.argv[2], "wb"); w.setparams((1, 2, R, 0, "NONE", "")); w.writeframes((m * 30000).astype("<i2").tobytes())
