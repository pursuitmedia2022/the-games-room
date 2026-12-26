# Never Have I Ever's two films (site/js/lib/ldfilm.js): one soundtrack each, with the voices, the effects and the whole of Come On Down (theme-b) in it.
# usage: python3 liftdownfilm.py   -> site/audio/n-heavenisboring (the intro) and n-goldengrape (the winner's film). Prints the lengths music.js needs.
# In the intro the song is heard through the floor from BOOM, eight beats, and then it starts for real at SONG. In the winner's film it starts at S.
# The takes are in project files sounds/never-have-i-ever/raw/film/ (ElevenLabs: heaven = Faye, the players = Georgee and Alfwyn, the devil = Devin, a few notes lower).
import subprocess, numpy as np, finalreel as f
SR, BEAT, BOOM = f.SR, 60 / 112, 4.4; SONG, S = BOOM + 8 * BEAT, 4.9; RAW = "/mnt/project-files/sounds/never-have-i-ever/raw/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, *af, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
def low(x, hz): n = len(x); F = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(np.fft.rfft(x, axis=0) * (1 / np.sqrt(1 + (F / hz) ** 8))[:, None], n, axis=0)
def room(x, long, g): # a big empty hall: a soft tail behind the voice
    r = np.random.default_rng(4); n = int(long * SR); h = low(r.standard_normal((n, 2)), 3500) * np.exp(-np.arange(n) / SR * 5 / long)[:, None]; h /= np.sqrt((h ** 2).sum(0)); m = len(x) + n; w = np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(h, m, axis=0), m, axis=0); w[:len(x)] += x / g; return w * g
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def voice(s, x, a, b, t, loud=.2, hall=0): x = cut(x, max(0, a - .04), b + .1); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); x = room(x, 1.6, hall) if hall else x; s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .3))

v = lambda n, *af: rd(RAW + f"film/{n}.mp3", *af); PA, ONE = v("heaven"), v("player-a"); NICK = v("devil-win", "-af", "rubberband=pitch=0.87")
song = rd(RAW + "theme-b.mp3"); song *= .17 / np.sqrt((song[:int(29 * SR)] ** 2).mean())

# the intro: a choir and a harp, a party through the floor, and then the song
m = Mix(40.4); m.fx("bell", .1, .5); m.fx("choir", .4, .3, 2.6); m.voice(ONE, .1, 1.95, .95); m.fx("harp", 2.95, .3); m.voice(PA, 3.03, 4.28, 3.05, .17, .22)
under = low(song[:int(8 * BEAT * SR)], 190); under *= .14 / np.sqrt((under ** 2).mean()); m.put(f.ends(under, .01, .06), BOOM); m.voice(ONE, 8.16, 9.78, BOOM + 1.6)
for n in range(9): m.fx("coinstep", BOOM + 3.2 + n * .11, .2, .4)
m.put(song, SONG)
for t in 1.0, 2.62, 3.2, 4.75: m.fx("slide", SONG + t, .3); m.fx("fall", SONG + t + .05, .14, .8)
m.fx("cage", SONG + 8.4, .3, .7); m.fx("bell", SONG + 8.85, .3); m.fx("crowd", SONG + 16.9, .1, 3); m.fx("crowd", SONG + 25.8, .13, 3); m.fx("applause", SONG + 28.2, .16, 1.6); m.fx("stamp", SONG + 29.8, .35)
m.done("heavenisboring")

# the winner's film: one line from Old Nick, the song, and a burp
m = Mix(37.6); m.fx("bell", .05, .35); m.fx("drum", .4, .16); m.fx("drum", 2.55, .2); m.voice(NICK, .08, 4.36, .4, .24); m.put(song, S)
m.fx("cage", S + .75, .3, .9); m.fx("crowd", S + 1.0, .14, 3); m.fx("applause", S + 2.3, .12, 1.6); m.fx("harp", S + 8.45, .2, 2.6); m.fx("trapdoor", S + 11.45, .3, .8); m.fx("slide", S + 11.7, .35); m.fx("bulbs", S + 13.0, .2)
m.fx("crowd", S + 25.8, .13, 3); m.fx("applause", S + 28.0, .16, 1.5); m.fx("g-munch", S + 29.75, .4); m.fx("g-burp", S + 31.7, .55)
m.done("goldengrape")
