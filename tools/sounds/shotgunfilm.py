# Ride the Bus's intro film (site/js/lib/rbfilm.js) as one soundtrack: the song, and a few effects under it. No voices: Kevin wants these films to go straight into the song.
# usage: python3 shotgunfilm.py   -> site/audio/n-shotgun
import subprocess, numpy as np, finalreel as f
SR, LEN = f.SR, 30.4; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
out = np.zeros((int(LEN * SR), 2))
def put(x, t): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
song = rd(A + "n-nextstopdown.ogg"); put(song * .165 / np.sqrt((song ** 2).mean()), 0)
for t, n, g in ((.5, "chaos", .12), (1.8, "boing", .3), (2.3, "splat", .22), (3.4, "m-wreck", .28), (7.75, "slide", .3), (11.9, "tick", .4), (12.15, "tick", .4), (12.42, "tick", .4), (12.95, "boing", .3), (21.2, "fall", .3), (24.3, "stamp", .4), (26.75, "slide", .35), (27.35, "m-smash", .4)):
    put(f.ends(rd(f"{A}s/{n}.ogg")[:int(1.3 * SR)], .002, .2) * g, t)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("shotgun", f.ends(y, .005, .4))
