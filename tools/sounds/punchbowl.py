# Kings Cup's intro film, The Punch Bowl (site/js/lib/kbfilm.js): the whole theme song from the first second, with a few effects tucked in under it and no talking (Kevin 2026-12-26).
# usage: python3 punchbowl.py   -> site/audio/n-punchbowl. The song is raw/theme-a.npy in project files sounds/kings-cup/; bubbles, pour and squeak are ElevenLabs effects in raw/film/.
import subprocess, numpy as np, finalreel as f
SR = f.SR; P = "/mnt/project-files/sounds/kings-cup/raw/"; A = "../../site/audio/s/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = np.load(P + "theme-a.npy").astype("f8"); out = song * .165 / np.sqrt((song ** 2).mean())
def fx(name, t, g, long=None, own=False):
    x = rd(f"{P}film/{name}.mp3" if own else f"{A}{name}.ogg"); x = f.ends(x[:int(long * SR)], .002, .12) if long else x; a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
fx("glass", 2.44, .6); fx("splat", 2.5, .25); fx("choir", 3.05, .16, 1.3); fx("pour", 4.35, .5, 1.8, True); fx("splash", 5.05, .3)
for t in (6.1, 6.86, 7.62, 8.36): fx("m-glug", t + .3, .2, .4)
fx("bubbles", 9.15, .6, 2.2, True); fx("splash", 11.34, .65); fx("squeak", 11.95, .35, None, True); fx("splat", 17.2, .4); fx("splash", 17.35, .3); fx("riffle", 22.35, .4, .9)
for t in (24.2, 24.9, 27.1, 27.9): fx("stamp", t, .2)
fx("splash", 32.75, .3); fx("squeak", 35.05, .3, None, True)
f.save("punchbowl", np.tanh(out / abs(out).max() * 1.4))
