# The opening film of the whole app (site/js/lib/openfilm.js): Kevin's picked song "Who's In?" with a few effects. usage: python3 opening.py   -> site/audio/n-opening. Prints the length music.js needs.
# S = when the song starts, the same S as in openfilm.js. The song is project files sounds/opening/raw/whos-in.mp3 (his pick, trimmed; the take as it came is theme-i.mp3).
import subprocess, numpy as np, finalreel as f
SR, S, LENGTH = f.SR, .8, 27.4; A = "../../site/audio/"; out = np.zeros((int(LENGTH * SR), 2))
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, peak, long=None): x = rd(f"{A}s/{name}.ogg"); x = f.ends(x[:int(long * SR)], .002, .12) if long else x; put(x * peak / abs(x).max(), t)
song = rd("/mnt/project-files/sounds/opening/raw/whos-in.mp3"); put(song * .16 / np.sqrt((song[int(7.57 * SR):int(22 * SR)] ** 2).mean()), S)
fx("lights", .33, .3, .6)                      # the first spotlight
for i in range(6): fx("lights", S + 4.87 + i * .36, .16, .3) # the strip coming on
fx("dice", S + 9.9, .2, 1.2); fx("chips", S + 17.0, .2, 1.6)
fx("fireworks", S + 21.5, .16, 3.0); fx("applause", S + 22.6, .22, 2.0)
fx("boing", S + 24.55, .22, .8); fx("applause", S + 24.9, .3, 1.5)
f.save("opening", f.ends(np.tanh(out / abs(out).max() * 1.4), .005, .5))
