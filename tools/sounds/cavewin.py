# The song for Doodle Duel's winner's film (largerFilm in site/js/lib/cavefilm.js): Ooga Ooga Draw from where the band comes in, straight from "that's all" to the chorus, and a few effects.
# usage: python3 cavewin.py   -> site/audio/n-largerthanlife
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"; BEAT = 60 / 128; B = lambda n: .045 + n * BEAT
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = rd(A + "n-oogadraw.ogg"); song *= .165 / np.sqrt((song ** 2).mean()); END = 19.2; out = np.zeros((int(END * SR), 2))
def put(x, t): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
X = .012; cut = lambda a, b: song[int(a * SR):int(b * SR)] # a very short crossfade, just before the beat
put(f.ends(cut(B(15) - .01, B(29) - .02 + X), .004, X), 0); put(f.ends(cut(B(37) - .02, 99), X, .01), 14 * BEAT - .01)
at = lambda n: (n - 15 - (8 if n >= 37 else 0)) * BEAT
for n, name, g in ((15, "splat", .22), (27.3, "boing", .3), (41, "m-smash", .22), (49, "splat", .22), (50, "splat", .22), (51, "splat", .22), (52, "splat", .22), (60, "m-smash", .35), (60.6, "applause", .16)): put(f.ends(rd(f"{A}s/{name}.ogg")[:int(1.6 * SR)], .002, .2) * g, at(n))
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("largerthanlife", f.ends(y, .003, .4))
