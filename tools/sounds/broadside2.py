# Broadside: Kevin's picks (2026-12-25). Theme C and backing tune C become app files; the mumble goes a second round (his words: "nonsense talk is close, but it needs to be more mumbling").
# usage: python3 broadside2.py   -> site/audio/n-bsduel, n-bschorus, n-battlestations, site/audio/s/mum-*, project files sounds/listen7/ and takes6.json. Prints the numbers music.js and samples.js need.
import json, sys, numpy as np, os, shutil
sys.argv = sys.argv[:1]
from broadside import rd, talk, enc, src, SR, S, THEME, BACK, TALK, CAPS
from build import seam, wr
SITE = "../../site/audio/"; O = S + "listen7/"; os.makedirs(O, exist_ok=True)
MUM = {"pirate": "cwkPq96u7eYTkL4lsvWr", "british": "te8MRXzWf0mnqTpFYwu5", "french": "n1k3OjK6znGguyYhdYDk", "dutch": "R7VmqGbjJqGijxi9hUj6"}
def lvl(x, to=.0715): return x * min(to / np.sqrt((x ** 2).mean()), .95 / abs(x).max())
def fade(x, a, b):
    x = x.copy(); a = int(a * SR); b = int(b * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def soft(y, hz): # a hand over the mouth: roll off everything above hz
    F = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); y = np.fft.irfft(F / (1 + (f / hz) ** 4), len(y)); return y * .1 / np.sqrt((y ** 2).mean())
if __name__ == "__main__":
    x = rd(THEME[2], 2); v = np.flatnonzero(abs(x).max(1) > .01); x = x[max(0, v[0] - 400):]; cut = v[0] / SR
    t = lvl(fade(x[:v[-1] - v[0] + 800], 0, .3)); wr(t, SITE + "n-bsduel", ("4", "128k")); print("bsduel %.5f" % (len(t) / SR))
    c = lvl(fade(x[int((32.2 - cut) * SR):v[-1] - v[0] + 800], .05, .3)); wr(c, SITE + "n-bschorus", ("4", "128k")); print("bschorus %.5f" % (len(c) / SR))
    x = rd(BACK[2], 2); s, e, d = seam(x); a, b = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
    e += max(range(-1300, 1300, 4), key=lambda q: float((a[3000:9000] * b[3000 + q:9000 + q]).sum())); y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]
    y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2); y = lvl(y); wr(y, SITE + "n-battlestations", ("4", "128k")); print("battlestations %.5f seam %.3f from %.1f to %.1f" % (len(y) / SR, d, s / SR, e / SR))
    D = {}
    for k, cap in enumerate(CAPS):
        y, at, _ = talk(MUM[cap]); o, oat, _ = talk(TALK["nonsense"][k])
        for v, z, p in (("new", y, at), ("softold", soft(o, 950), oat), ("softnew", soft(y, 750), at)): D[v + "-" + cap] = {"mp3": enc(z[:, None], "96k"), "at": p, "len": round(len(z) / SR, 2)}
        if k < 2: z = y[:, None] * min(1.6, .95 / abs(y).max()); wr(np.repeat(z, 2, 1), SITE + "s/mum-" + "pn"[k], ("3", "96k"))
        print(cap, "len %.2f" % (len(y) / SR), at)
        if not os.path.exists(S + "full/" + MUM[cap] + ".mp3"): shutil.copyfile(src(MUM[cap]), S + "full/" + MUM[cap] + ".mp3")
    json.dump(D, open(O + "r-talk.json", "w")); json.dump(MUM, open(S + "takes6.json", "w"), indent=1)
