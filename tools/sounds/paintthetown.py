# Spectrum's winner's film, Paint the Town (site/js/lib/spwinfilm.js): the last 25.5 seconds of Splash! in one piece, with a few light effects, no talking (Kevin 2026-12-26).
# usage: python3 paintthetown.py   -> site/audio/n-paintthetown
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"; LEN = 25.5; FROM = 19.14; B = 60 / 116.1
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = rd(A + "n-splash.ogg")[int(FROM * SR):][:int(LEN * SR)]; song = f.ends(np.pad(song, ((0, int(LEN * SR) - len(song)), (0, 0))), .01, .25); out = song * .165 / np.sqrt((song ** 2).mean())
def fx(name, t, g, long=None):
    x = rd(f"{A}s/{name}.ogg"); x = f.ends(x[:int(long * SR)], .002, .12) if long else x; a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
fx("rain", 0, .16, 1.9); fx("boing", 0, .16); fx("boing", 2 * B, .16)
for n in (4, 6, 8, 10, 12): fx("splat", n * B, .3)
for t in (4.54, 4.76, 4.92, 5.26): fx("splat", t, .26)
for k in range(7): fx("dab", (14 + k * .5) * B, .22)
fx("splash", 9.3, .22)
for t in (9.74, 10.3, 10.86): fx("splat", t, .24)
fx("swipe", 11.74, .2); fx("fall", 13.9, .14, .55); fx("splash", 28 * B, .5)
for t in (15.98, 17.0, 17.33, 17.68): fx("splat", t, .3)
fx("crowd", 18.1, .12, 4.4); fx("splash", 22.66, .35); fx("fireworks", 22.7, .22); fx("crowd", 22.7, .16)
f.save("paintthetown", np.tanh(out / abs(out).max() * 1.4))
