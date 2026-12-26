# Inside Job's winner's film, Dancing on the Table (site/js/lib/ijwinfilm.js): Rat in the Family, slow at first and quicker with every piece, then the crash. No talking.
# usage: python3 tabledance.py   -> site/audio/n-tabledance, and prints where the pieces start (BARS in ijwinfilm.js). The song is site/audio/n-ratfamily (131.66 a minute, first beat at .03).
import numpy as np, finalreel as f, overboardfilm as o
SR, LEN, B = f.SR, 32.2, 60 / 131.66; o.out = np.zeros((int(LEN * SR), 2)); fx = o.fx
PIECES = [(0, 8, .84), (8, 17, .93), (41, 57, 1.), (57, 73, 1.1), (81, 88, 1.18), (96, 106.3, 1.18)]  # from beat, to beat, how fast
at = lambda n: .03 + n * B
if __name__ == "__main__":
    t, F, S = 0, int(.012 * SR), []
    for a, b, k in PIECES:
        x = o.rd("../../site/audio/n-ratfamily.m4a", k); c = x[int(at(a) / k * SR):int(at(b) / k * SR) + F].copy()
        if a: c[:F] *= np.linspace(0, 1, F)[:, None]
        c[-F:] *= np.linspace(1, 0, F)[:, None]
        o.put(c * .16 / .0715, t); S.append([round(t, 3), a, round(B / k, 4)]); t += (b - a) * B / k
    print("BARS =", S, "end", round(t, 3)); T = lambda n: next(s[0] + (n - s[1]) * s[2] for s in reversed(S) if n >= s[1])
    for n in range(2, 8): fx("tile", T(n), .4)
    for n in (43, 45, 47, 49, 53, 55, 59, 63, 67, 71): fx("glass", T(n), .16, .8)
    for n in (42, 58, 81): fx("ooh", T(n), .2)
    fx("fireworks", T(98), .16, 1.4)
    X = T(104); fx("boom", X, .7, 1.8); fx("glass", X + .05, .6); fx("chips", X + .15, .5); fx("glass", X + .5, .35); fx("gasp", X + .5, .3); fx("laugh", X + 1.6, .3, 2.6); fx("applause", X + 1.9, .3, 2.6); print("crash", round(X, 3))
    y = np.tanh(o.out / max(1e-9, abs(o.out).max()) * 1.6); f.save("tabledance", f.ends(y, .005, .5))
