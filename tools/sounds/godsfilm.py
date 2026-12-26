# The two films of Sum of the Gods (site/js/lib/sgfilm.js): each film is one soundtrack with the voices, the effects and the song in it.
# usage: python3 godsfilm.py [intro]   -> site/audio/n-boredgods (the intro) and n-godgifts (the winner's film). Prints the lengths music.js needs.
# The times are the same as in sgfilm.js. The takes are in project files sounds/gods-maths/raw/film/ (ElevenLabs: the storyteller = Connery, Zeus = Grampa Werthers,
# the burp line = Grimblewood).
import sys; ONLY = sys.argv[1:]
import subprocess, numpy as np, finalreel as f
SR, SHOCK, FOLK, DARE, NAME, BIG, LAST, CUT = f.SR, 4.4, 5.85, 7.15, 8.95, 20.6, 25.0, 22.1; RAW = "/mnt/project-files/sounds/gods-maths/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None, *af): x = rd(f"{A}s/{name}.ogg", *af); s.put(f.ends(x[:int(long * SR)], .002, min(.12, long / 2)) if long else x, t, g)
    def voice(s, name, a, b, t, loud=.2, pitch=1.): # pitch: 1.2 = a fifth of the way up, and that much shorter
        x = f.ends(rd(f"{RAW}{name}.mp3", f"atrim={max(0, a)}:{b}", f"asetrate={int(SR * pitch)}", f"aresample={SR}"), .01, .05); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t); return t + len(x) / SR
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
def duck(x, *gaps): # quieter while somebody is speaking: [from, to, how loud], in x's own seconds
    g = np.ones(len(x)); t = np.arange(len(x)) / SR
    for a, b, k in gaps: g = np.minimum(g, 1 - (1 - k) * np.clip(np.minimum((t - a) / .2 + 1, (b - t) / .3 + 1), 0, 1))
    return x * g[:, None]
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
song = level(rd(A + "n-upintheclouds.ogg"), .16); lazy = level(rd(A + "n-lazyolympus.ogg"), .075)
sec = lambda x, a, b: x[int(a * SR):int(b * SR)]

m = Mix(11.6) # Zeus gets a shock: no words, only the chorus. "Multiply!" is his shock, "MULTIPLY!" the mortals, and the name of the game comes with the logo
m.put(f.ends(sec(lazy, 0, 4.45), .25, .12), 0, 1.1); m.fx("harp", .5, .22); m.put(f.ends(sec(song, CUT, CUT + 7.2), .02, .7), SHOCK)
m.fx("gasp", SHOCK - .02, .3, .8); m.fx("boing", SHOCK + .42, .22, .7); m.fx("g-swallow", FOLK + .3, .4, .6); m.fx("bell", DARE + 1.0, .12, .8); m.fx("stamp", NAME + .5, .3)
m.done("boredgods")

if "intro" in ONLY: raise SystemExit # python3 godsfilm.py intro: only the first film
m = Mix(33.4) # gifts of the gods
m.put(f.ends(duck(sec(song, 11.9, 22.2), (8.1, 12, .4)), .02, .5), .1); m.fx("applause", 1.2, .25, 3.); m.fx("harp", 6.7, .3); m.put(f.ends(sec(lazy, 0, 10.6), .5, .1), 10.0, 1.1)
m.voice("narrator", 8.5, 11.45, 8.2); m.fx("coins", 8.0, .3)
for t, n, g in ((8.6, "harp", .3), (9.8, "stamp", .4), (11.0, "boing", .3), (12.1, "clash", .3), (13.2, "stamp", .4), (14.2, "boing", .4), (15.4, "ooh", .3)): m.fx(n, t, g, 1.2)
m.fx("fall", 17.45, .2, .65); m.fx("slap", 18.13, .8); m.fx("splat", 18.17, .4); m.fx("gasp", 18.3, .2, .6); m.voice("narrator", 11.9, 14.25, 18.75)
m.fx("drum", BIG, .3, 2.6); m.voice("zeus", 14.35, 15.55, 20.62, .22); m.voice("zeus", 15.62, 17.42, 21.75, .22); m.fx("lc-kaboom", BIG + 2.83, .7, 1.2); m.fx("m-smash", BIG + 2.85, .3, 1.); m.voice("zeus", 17.8, 19.85, BIG + 2.95, .3)
m.put(f.ends(song[int(CUT * SR):], .02, .5), LAST); m.fx("applause", LAST + 3.5, .25, 3.); m.fx("swipe", LAST + 5.9, .3); m.voice("heads", 5.83, 7.1, LAST + 5.45, .24, 1.05)
m.fx("g-swallow", LAST + 6.7, .6, .6); m.fx("g-burp", LAST + 7.33, 1.2, None, "asetrate=33000", "aresample=44100")
m.done("godgifts")
