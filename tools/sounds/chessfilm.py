# Chess's two films (site/js/lib/chfilm.js): each film is one soundtrack with the voices, the effects and the song in it.
# usage: python3 chessfilm.py   -> site/audio/n-goosewar (the intro), n-royalchair and n-royalchair-b (the winner's film, red or blue won). Prints the lengths music.js needs.
# S and C are when the song starts in each, the same S and C as in chfilm.js. The takes are in project files sounds/chess/raw/film/ (ElevenLabs: the storyteller =
# Arthur, the red king = Gerald, the blue king = Daniel the Gruff Old Wizard, the pawn = Quibble). LAST = the last verse's place in the song.
import subprocess, numpy as np, finalreel as f
SR, S, C, LAST = f.SR, 23.75, 15.9, 24.62; RAW = "/mnt/project-files/sounds/chess/raw/film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None, *af): x = rd(f"{A}s/{name}.ogg", *af); s.put(f.ends(x[:int(long * SR)], .002, min(.12, long / 2)) if long else x, t, g)
    def voice(s, name, a, b, t, loud=.2): x = f.ends(rd(RAW + name + ".mp3")[int(max(0, a) * SR):int(b * SR)], .01, .05); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
song = level(rd(A + "n-onemightysquare.ogg"), .16); feast = level(rd(A + "n-warcouncil.ogg"), .075)

m = Mix(S + 34.6) # the last goose leg
m.put(f.ends(feast[:int(9.85 * SR)], .3, .05), 0); m.voice("story", 0, 3.6, .4); m.voice("red", 0, 1.72, 4.3); m.voice("blue", .02, 1.8, 6.2)
for t in (1.35, 2.5, 3.6): m.fx("g-munch", t, .28, .6)
m.fx("swipe", 5.4, .25); m.fx("g-munch", 7.65, .5, .5); m.fx("g-burp", 7.9, .5, .65)
m.voice("story", 3.86, 6.6, 8.75); m.fx("harp", 9.75, .35); m.fx("metronome", 11.3, .4, 1.0)
m.fx("gasp", 11.75, .25, .5); m.voice("red", 1.76, 2.97, 12.35, .24); m.fx("stamp", 12.3, .4); m.voice("blue", 1.96, 3.3, 13.5, .24); m.fx("stamp", 13.45, .4)
for t in (14.95, 16.35, 17.15, 17.85): m.fx("boing", t, .4)
m.voice("story", 6.9, 9.95, 15.55); m.voice("red", 2.97, 4.3, 18.5, .22); m.voice("blue", 3.31, 4.6, 19.5, .22)
m.fx("drum", 20.55, .5, 1.4); m.voice("red", 4.36, 6.2, 20.65, .26); m.voice("blue", 4.62, 5.52, 22.05, .28); m.fx("warhorn", 22.05, .35, 1.5)
for t in np.arange(22.95, 25.3, .42): m.fx("march", t, .3)
duck = song.copy(); n = int(2.35 * SR); duck[:n] *= .42; r = int(.25 * SR); duck[n:n + r] *= np.linspace(.42, 1, r)[:, None]; m.put(duck, S); m.voice("story", 10.0, 13.72, 22.9, .22)
m.fx("boing", S + 6.5, .4); m.fx("gasp", S + 6.85, .3, .8); m.fx("gallop", S + 8.05, .3, 1.45)
for t in (9.85, 10.5): m.fx("boom", S + t, .35, .6)
for t in (13.35, 15.15, 23.0): m.fx("boing", S + t, .3)
m.fx("boom", S + 18.42, .4, .8); m.fx("gallop", S + 19.2, .3, 1.5); m.fx("splash", S + 21.3, .15); m.fx("stamp", S + 24.28, .4)
m.fx("clash", S + 24.95, .25); m.fx("sly", S + 28.2, .2); m.fx("boing", S + 32.05, .3); m.fx("stamp", S + 32.45, .4)
m.done("goosewar")

for name, loser in (("royalchair", ("blue", 5.5, 7.1)), ("royalchair-b", ("red-2", .1, 1.95))): # the royal chair: red won, then blue won (the other king complains)
    m = Mix(C + 10) # the royal chair
    m.put(f.ends(song[:int(2.48 * SR)], .005, .12), 0, .9); m.fx("applause", .3, .3, 3.0); m.fx("boom", .45, .3, .8)
    m.put(f.ends(feast[:int(8.45 * SR)], .15, .05), 2.4, 1.4)
    for t in np.arange(3.4, 6.95, .393): m.fx("march", t, .32)
    m.voice(*loser, 4.98, .25); m.voice("story", 13.72, 17.6, 7.05); m.fx("slide", 10.7, .35, .5); m.fx("harp", 10.85, .3, .6)
    m.voice("story", 17.62, 18.4, 11.4, .2); m.fx("g-burp", 12.9, 1.1, None, "asetrate=36000", "aresample=44100"); m.fx("gasp", 13.75, .3, .6); m.voice("pawn", 0, 1.75, 14.15, .22)
    m.put(f.ends(song[int(LAST * SR):], .02, .3), C)
    for i in range(4): m.fx("boing", C + .7 * i, .25)
    m.fx("applause", C + 2.9, .22, 3.0); m.fx("boing", C + 7.4, .35); m.fx("boom", C + 7.8, .4, .8); m.fx("applause", C + 7.9, .3, 2.0)
    m.done(name)
