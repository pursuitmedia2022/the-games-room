# Ride the Bus's two films (site/js/lib/rbfilm.js), each as one soundtrack: the song, and a few effects under it. No voices: Kevin wants these films to go straight into the song.
# usage: python3 shotgunfilm.py   -> site/audio/n-shotgun, n-parachute (the winner's: the song from "nobody move" to the end)
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = rd(A + "n-nextstopdown.ogg"); song *= .165 / np.sqrt((song ** 2).mean())
def track(name, frm, end, effects): # everything is timed by the song
    out = np.zeros((int((end - frm) * SR), 2))
    def put(x, t): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
    put(f.ends(song[int(frm * SR):], .02 if frm else .001, .01), 0)
    for t, n, g in effects: put(f.ends(rd(f"{A}s/{n}.ogg")[:int(1.3 * SR)], .002, .15) * g, t - frm)
    y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save(name, f.ends(y, .005, .4))
track("shotgun", 0, 30.4, ((.5, "chaos", .12), (1.8, "boing", .3), (2.3, "splat", .22), (3.4, "m-wreck", .28), (7.75, "slide", .3), (11.9, "tick", .4), (12.15, "tick", .4), (12.42, "tick", .4), (12.95, "boing", .3), (21.2, "fall", .3), (24.3, "stamp", .4), (26.75, "slide", .35), (27.35, "m-smash", .4)))
track("parachute", 10.86, 30.3, ((11.9, "tick", .4), (12.15, "tick", .4), (12.42, "tick", .4), (12.42, "fall", .3), (12.95, "boom", .22), (13.1, "boing", .35), (23.3, "snap", .4), (23.5, "fall", .3), (26.75, "m-smash", .35), (27.1, "applause", .15), (27.75, "splat", .3)))
