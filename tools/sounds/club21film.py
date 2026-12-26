# Blackjack's two films (site/js/lib/club21film.js), each as one soundtrack: the song "Hit Me!" and a few effects under it. No voices.
# usage: python3 club21film.py   -> site/audio/n-onemorecard, n-champagnetower (the winner's: the song from "Everybody's..." to the end)
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"; on = lambda n: .02 + n * 60 / 122  # the beats, as in the film
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = rd(A + "n-hitme.ogg"); song *= .165 / np.sqrt((song ** 2).mean())
def track(name, frm, end, effects):
    out = np.zeros((int((end - frm) * SR), 2))
    def put(x, t): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
    put(f.ends(song[int(frm * SR):], .02 if frm else .001, .01), 0)
    for t, n, g in effects: put(f.ends(rd(f"{A}s/{n}.ogg")[:int(1.2 * SR)], .002, .15) * g, t - frm)
    y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save(name, f.ends(y, .005, .4)); print(name, len(y) / SR)
slam = lambda *beats: tuple((on(b), "stamp", .42) for b in beats)
track("onemorecard", 0, 30.6, (*slam(1, 2, 4, 6, 8, 10, 12, 17, 18, 20), *((on(20.5 + i * .25), "lc-card", .3) for i in range(6)), (on(32), "stamp", .42), (on(32.6), "slide", .3), (on(34), "chaos", .14), (on(38), "boing", .25), *slam(40, 41), (on(53), "boom", .24), (on(60), "applause", .12)))
track("champagnetower", 10.35, 30.6, (*((on(22 + i), "splash", .2) for i in range(7)), *((on(28.6 + i * .8), "glass", .16) for i in range(4)), (on(38.1), "boing", .28), (on(40), "splash", .3), (on(42.5), "snap", .5), (on(43), "splash", .14), *((on(47.1 + i), "splash", .16) for i in range(6)), (on(53), "fireworks", .16), (on(60), "applause", .14)))
