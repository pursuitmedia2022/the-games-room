# Five Dice's winner's film (site/js/lib/fdfilm.js; the intro's sound is shortintros.py stolentache): one soundtrack with the voices, the effects and the song in it.
# usage: python3 fivedicefilm.py   -> site/audio/n-getawayride. Prints the length music.js needs.
# C is when the song starts, the same as in fdfilm.js. The takes are in project files sounds/five-dice/raw/film/ (ElevenLabs: the storyteller =
# Matthew Schmitz, the Sheriff = Rusty Wade, the insulted townsfolk = Kai and Cowboy Chris). LAST = the last chorus's place in the song.
import subprocess, numpy as np, finalreel as f
SR, C, LAST = f.SR, 19.0, 15.0; RAW = "/mnt/project-files/sounds/five-dice/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None, own=False): x = rd(f"{RAW}{name}.mp3" if own else f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def voice(s, name, a, b, t, loud=.2): x = cut(rd(RAW + name + ".mp3"), max(0, a - .04), b + .12); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
song = level(rd(A + "n-priceonmysoul.ogg"), .16)

m = Mix(C + 12.6) # the getaway
piano = level(rd(A + "n-uprightpiano.ogg"), .1); m.put(f.ends(piano[:int(7.65 * SR)], .01, .04), 0, .55); m.voice("ending-2", .1, 3.65, .4); m.fx("coinstep", .6, .25, 1.0); m.fx("stamp", 1.95, .6)
m.fx("step", 4.4, .3); m.voice("ending-2", 4.45, 5.95, 4.4); m.fx("doors", 4.75, .5, 1.6, True); m.voice("ending-2", 7.2, 8.55, 6.3); m.fx("horse", 6.0, .3, .5, True)
m.fx("dun", 7.65, .45, 1.2); m.voice("sheriffwin-1", .1, 2.75, 7.72, .24)
chase = level(rd(A + "n-uprightpiano.ogg", "atempo=1.35"), .13); m.put(f.ends(chase[:int((C - 10.3) * SR)], .01, .1), 10.3)
for t in (10.4, 12.3): m.fx("gallop", t, .5, 1.95)
m.fx("horse", 11.1, .5, 1.6, True); m.fx("pileup", 14.45, .8, 2.8, True); m.voice("man-1", 6.45, 6.85, 14.8, .22); m.voice("woman-1", 5.8, 6.9, 15.9, .22)
m.fx("gallop", 17.3, .35, 1.7); m.voice("sheriffwin-1", 4.0, 5.7, 17.35, .24)
m.put(f.ends(song[int(LAST * SR):], .02, .3), C); m.fx("boing", C + 5.72, .35); m.fx("ripple", C + 5.9, .2, 1.2); m.fx("splat", C + 7.98, .35, .5); m.voice("sheriffwin-1", 6.7, 10.1, C + 8.3, .22); m.fx("applause", C + 9.6, .35, 2.9)
m.done("getawayride")
