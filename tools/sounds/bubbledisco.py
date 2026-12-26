# Kings Cup's winner film, Bubble Disco (site/js/lib/kbdisco.js): the disco song with a few effects under it, no talking (Kevin 2026-12-26).
# usage: python3 bubbledisco.py   -> site/audio/n-bubbledisco. The song is raw/film/disco.mp3 in project files sounds/kings-cup/ (122 beats a minute, first beat at 0).
import subprocess, numpy as np, finalreel as f
SR = f.SR; P = "/mnt/project-files/sounds/kings-cup/raw/film/"; A = "../../site/audio/s/"; LEN = 26.8
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = f.ends(rd(P + "disco.mp3")[:int(LEN * SR)], .002, .4); out = song * .165 / np.sqrt((song ** 2).mean())
def fx(name, t, g, long=None, own=False):
    x = rd(f"{P}{name}.mp3" if own else f"{A}{name}.ogg"); x = f.ends(x[:int(long * SR)], .002, .12) if long else x; a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
fx("splash", .1, .35); fx("swipe", .95, .3); fx("squeak", 2.95, .5, None, True); fx("lights", 3.9, .35, .8); fx("bubbles", 5.6, .3, 1.6, True); fx("bubbles", 9.6, .3, 1.6, True)
fx("squeak", 14.1, .4, None, True)
for k in range(7): fx("splash", 16.25 + k * .23, .2)
fx("splash", 25.55, .4)
f.save("bubbledisco", np.tanh(out / abs(out).max() * 1.4))
