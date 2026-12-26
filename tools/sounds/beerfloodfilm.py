# Last Orders' winner's film (site/js/lib/lofilm.js), a music video: one soundtrack with the song and the effects in it.
# usage: python3 beerfloodfilm.py   -> site/audio/n-onthewinner. Prints the length music.js needs. (The intro's is in shortintros.py.)
# C is the same as in lofilm.js. At AGAIN the song goes back exactly 6 seconds (four bars), so the last chorus comes round once more. The goat's take is in
# project files sounds/last-orders/raw/film/ (as are spoken lines from an earlier cut: Rafe, and Ralph as Leaky Len; Kevin wanted music instead of talking).
import subprocess, numpy as np, finalreel as f
SR, C, AGAIN = f.SR, 3.25, 25.45; RAW = "/mnt/project-files/sounds/last-orders/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
one = rd(A + "n-crazypub.ogg"); one *= .17 / np.sqrt((one ** 2).mean()); a, b, x = int(AGAIN * SR), int((AGAIN - 6) * SR), int(.03 * SR); k = np.linspace(0, 1, x)[:, None]
song = np.concatenate([one[:a], one[a:a + x] * np.cos(k * np.pi / 2) + one[b:b + x] * np.sin(k * np.pi / 2), one[b + x:]])
class Mix:
    def __init__(s, long): s.out = np.zeros((int(long * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None, af="anull"): x = rd(f"{A}s/{name}.ogg", af); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def bleat(s, t, loud=.13): x = rd(RAW + "goat.mp3"); e = abs(x).max(1); s.put(np.tanh(x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()) * 1.2) / 1.2, t)
    def done(s, name): f.save(name, f.ends(np.tanh(s.out / abs(s.out).max() * 1.6), .005, 1.0))

m = Mix(C + 19.4); m.put(f.ends(song[int((13.35 - C) * SR):], .01, .3), 0) # the winner: comes in on "And a wave of beer"
m.fx("ripple", .3, .35, 1.8); m.fx("boom", 2.2, .6); m.fx("splash", 2.3, .5); m.fx("m-wreck", C + .22, .5, 1.8); m.fx("splash", C + .3, .5); m.fx("swipe", C + .5, .3); m.fx("glass", C + 2.15, .5)
m.fx("rain", C + 3.2, .18, 6); m.fx("splash", C + 3.5, .3); m.bleat(C + 5.6, .1); m.fx("m-glug", C + 7.9, .3); m.fx("m-glug", C + 8.7, .3); m.fx("fall", C + 10.45, .35, 1.3)
m.fx("swipe", C + 11.65, .35); m.fx("stamp", C + 13.75, .45); m.fx("glass", C + 13.9, .4); m.fx("crowd", C + 13.75, .2, 3); m.fx("applause", C + 17.2, .4, 2.2)
m.done("onthewinner")
