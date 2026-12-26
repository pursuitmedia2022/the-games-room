# The winner's film for Truth or Sip, "Too Much Halo" (site/js/lib/tosfilm.js): Kevin's song from the chorus to the first fiddles, then straight to the end, with a few effects.
# usage: python3 confessionfilm.py   -> site/audio/n-toomuchhalo. Prints the length music.js needs. (The intro film needs none: its sound is the song itself.)
import subprocess, numpy as np, finalreel as f
SR, LENGTH = f.SR, 20.4; CUT, ON = 11.28, 21.57; A = "../../site/audio/" # the cut leaves out six whole bars, the verse
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = rd(A + "n-fatherpint.ogg"); song *= .17 / np.sqrt((song ** 2).mean()); n = int(.03 * SR); r = np.linspace(0, 1, n)[:, None]; a, b = int(CUT * SR), int(ON * SR)
one = song[:a].copy(); one[-n:] = one[-n:] * (1 - r) + song[b - n:b] * r; out = np.concatenate([one, song[b:]])[:int(LENGTH * SR)]
def fx(name, t, g, long): x = f.ends(rd(f"{A}s/{name}.ogg")[:int(long * SR)], .002, .12); k = int(t * SR); x = x[:len(out) - k]; out[k:k + len(x)] += x * g
fx("m-wreck", 6.8, .3, 1.2); fx("m-glug", 12.1, .3, .9); fx("g-kapop", 12.99, .4, 1.); fx("m-smash", 14.68, .4, 1.3); fx("boing", 15.56, .25, .8); fx("glass", 16.9, .2, .8)
f.save("toomuchhalo", f.ends(np.tanh(out / abs(out).max() * 1.6), .005, .4))
