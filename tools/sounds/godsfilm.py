# The two films of Sum of the Gods (site/js/lib/sgfilm.js): each film is one soundtrack with the voices, the effects and the song in it.
# usage: python3 godsfilm.py   -> site/audio/n-boredgods (the intro) and n-godgifts (the winner's film). Prints the lengths music.js needs.
# The times are the same as in sgfilm.js. The takes are in project files sounds/gods-maths/raw/film/ (ElevenLabs: the storyteller = Connery, Zeus = Grampa Werthers,
# Poseidon = Tom Pirate Character, Hercules = Rufus Action Hero, Aphrodite = Jen Frankie, Athena = Aurora, the Hydra's burp line and the scream = Grimblewood).
import subprocess, numpy as np, finalreel as f
SR, S, HALL, END, BIG, LAST, CUT = f.SR, 4.2, 26.3, 56.2, 20.6, 25.0, 22.1; RAW = "/mnt/project-files/sounds/gods-maths/raw/film/"; A = "../../site/audio/"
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

m = Mix(65.2) # the gods are bored
m.put(f.ends(sec(lazy, 0, 4.7), .3, .8), 0, .9); m.put(f.ends(duck(sec(song, 0, CUT + .1), (0, .5, .5), (1.9, 3.5, .5)), .4, .03), S)
m.voice("narrator", 0, 5.12, .35); m.voice("narrator", 5.1, 6.45, 6.2); m.fx("harp", 15.6, .25)
m.fx("boom", HALL, .45, .9); m.fx("metronome", 28.4, .14, 1.); m.voice("narrator", 6.7, 8.35, 26.75) # the music stops dead
m.voice("zeus", 0, 2.25, 28.75, .2); m.fx("lc-kaboom", 31.1, .12, .7); m.voice("poseidon", .2, 1.6, 31.2, .22); m.voice("zeus", 2.6, 3.95, 32.85)
m.voice("hercules", .2, 1.5, 34.5, .22); m.voice("zeus2", .1, 1.4, 36.1); m.voice("hercules", 1.7, 2.65, 37.4, .13)
m.voice("aphrodite", .1, 2.8, 38.6, .19); m.voice("zeus", 4.1, 5.15, 41.4); m.voice("athena", 0, .5, 42.7, .12); m.voice("athena", 1.25, 1.95, 43.25, .18)
m.fx("gasp", 44.0, .35, .7); m.voice("zeus", 6.52, 8.42, 45.0, .3); m.fx("lc-last", 44.95, .5, 2.2)
for t in (45.35, 45.9, 46.3): m.fx("lc-pow", t, .2, .5)
m.voice("zeus", 8.52, 10.1, 47.22, .26); m.fx("lc-kaboom", 48.35, .6, 1.); m.fx("lc-pow", 48.4, .3)
m.voice("scream", 2.32, 3.95, 49.05, .2); m.fx("slide", 49.0, .3); m.voice("scream", 2.32, 3.95, 49.12, .1, 1.25)
for i in range(8): m.fx("stamp", 51.35 + i * .07, .2); m.fx("bell", 52.05 + i * .12, .1, .5)
m.fx("harp", 51.95, .3, 1.); m.voice("zeus", 10.12, 12.7, 52.6, .24); m.voice("zeus", 12.85, 14.1, 55.1, .2)
m.put(f.ends(song[int(CUT * SR):], .02, .5), END); m.fx("lc-kaboom", END + 3.75, .25, 1.); m.fx("applause", END + 4.2, .2, 4.)
m.fx("boing", END + 6.3, .3)
m.done("boredgods")

m = Mix(33.4) # gifts of the gods
m.put(f.ends(duck(sec(song, 11.9, 22.2), (8.1, 12, .4)), .02, .5), .1); m.fx("applause", 1.2, .25, 3.); m.fx("harp", 6.7, .3); m.put(f.ends(sec(lazy, 0, 10.6), .5, .1), 10.0, 1.1)
m.voice("narrator", 8.5, 11.45, 8.2); m.fx("coins", 8.0, .3)
for t, n, g in ((8.6, "harp", .3), (9.8, "stamp", .4), (11.0, "boing", .3), (12.1, "clash", .3), (13.2, "stamp", .4), (14.2, "boing", .4), (15.4, "ooh", .3)): m.fx(n, t, g, 1.2)
m.fx("fall", 17.45, .2, .65); m.fx("slap", 18.13, .8); m.fx("splat", 18.17, .4); m.fx("gasp", 18.3, .2, .6); m.voice("narrator", 11.9, 14.25, 18.75)
m.fx("drum", BIG, .3, 2.6); m.voice("zeus", 14.35, 15.55, 20.62, .22); m.voice("zeus", 15.62, 17.42, 21.75, .22); m.fx("lc-kaboom", BIG + 2.83, .7, 1.2); m.fx("m-smash", BIG + 2.85, .3, 1.); m.voice("zeus", 17.8, 19.85, BIG + 2.95, .3)
m.put(f.ends(song[int(CUT * SR):], .02, .5), LAST); m.fx("applause", LAST + 3.5, .25, 3.); m.fx("swipe", LAST + 5.9, .3); m.voice("heads", 5.83, 7.1, LAST + 5.45, .24, 1.05)
m.fx("g-swallow", LAST + 6.7, .6, .6); m.fx("g-burp", LAST + 7.33, 1.2, None, "asetrate=33000", "aresample=44100")
m.done("godgifts")
