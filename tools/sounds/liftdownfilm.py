# Never Have I Ever's intro film (site/js/lib/ldfilm.js), "Heaven Is So Boring": one soundtrack with the voices, the effects and the song in it.
# usage: python3 liftdownfilm.py   -> site/audio/n-heavenisboring. Prints the length music.js needs.
# The song is Come On Down (theme-b): heard through the floor from BOOM on, and out loud from its second at 15.5 once the doors shut on the basement (SONG + the song's own time).
# The takes are in project files sounds/never-have-i-ever/raw/film/ (ElevenLabs: heaven = Faye, the players = Georgee and Alfwyn, the devil = Devin, a few notes lower).
import subprocess, numpy as np, finalreel as f
SR, LENGTH, BOOM, SONG = f.SR, 60.2, 17.7, 26.4; RAW = "/mnt/project-files/sounds/never-have-i-ever/raw/"; A = "../../site/audio/"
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

m = Mix(LENGTH); v = lambda n, *af: rd(RAW + f"film/{n}.mp3", *af); PA, ONE, TWO = v("heaven"), v("player-a"), v("player-b"); NICK = v("devil", "-af", "rubberband=pitch=0.87")
song = rd(RAW + "theme-b.mp3"); song *= .16 / np.sqrt((song[:int(29 * SR)] ** 2).mean()); heaven = lambda a, b, t: m.voice(PA, a, b, t, .16, .22)
# heaven: a choir for the arrival, and then the harp, the same few notes for ever
m.fx("bell", .1, .5); m.fx("choir", .4, .3)
for t in 5.1, 8.0, 11.0, 14.0, 16.4: m.fx("harp", t, .3 if t < 6 else .16)
m.voice(ONE, .1, 1.95, .95); heaven(0, 1.65, 3.05); heaven(3.03, 4.28, 4.9); m.voice(ONE, 3.23, 4.73, 6.2)
heaven(5.7, 7.0, 8.0); m.voice(TWO, .45, 2.35, 9.4, .18); m.voice(ONE, 5.86, 7.0, 11.6); heaven(8.15, 9.0, 12.95); heaven(9.95, 10.94, 14.1); heaven(12.09, 13.97, 15.4)
for n in range(3): m.fx("fall", 17.02 + n * .1, .14, .5)
# the party, through the floor
under = low(song[:int(15.5 * SR)], 190); under *= .13 / np.sqrt((under ** 2).mean()); t = np.arange(len(under)) / SR + BOOM; under *= (1 - .45 * np.clip((t - 22.2) / .4, 0, 1))[:, None]; m.put(f.ends(under, .01, 1.2), BOOM)
m.voice(ONE, 8.16, 9.78, 19.3)
for n in range(9): m.fx("coinstep", 21.0 + n * .12, .22, .4)
m.fx("cage", 21.95, .35); m.fx("bell", 22.15, .3)
m.voice(NICK, 0, 1.0, 22.4, .22); m.voice(NICK, 1.46, 3.04, 23.45, .22); m.voice(NICK, 5.17, 5.93, 25.3, .22)
def drop(t, g=.5): m.fx("slide", t, g); m.fx("fall", t + .05, g * .5, .8)
m.voice(ONE, 10.85, 11.92, 26.6); drop(27.35); m.voice(ONE, 12.81, 14.48, 27.85); drop(28.75); m.voice(TWO, 3.57, 4.62, 28.95); drop(29.6, .45); drop(29.95, .4)
m.voice(TWO, 6.0, 7.5, 31.0, .17); m.voice(TWO, 8.16, 9.22, 32.6, .17); m.fx("tile", 33.95, .3); m.voice(NICK, 7.48, 8.39, 34.6, .22); m.voice(TWO, 10.47, 11.83, 35.95, .17)
m.voice(NICK, 9.35, 11.9, 37.4, .22); drop(39.7, .6); m.voice(TWO, 13.05, 15.9, 39.8, .19)
# the basement
m.put(cut(song, 15.5, 31, .02, .3) * np.clip(np.linspace(0, 15.5, int(31 * SR) - int(15.5 * SR)) * .7 + .45, 0, 1)[:, None], SONG + 15.5)
m.fx("bell", 41.85, .4); m.voice(NICK, 13.66, 15.2, 42.0, .24); m.fx("crowd", 43.0, .16, 3); m.fx("crowd", 52.0, .16, 3); m.fx("applause", 54.8, .2, 1.5)
m.fx("bell", 56.15, .3); heaven(14.97, 16.5, 56.45)
m.put(cut(song, 28.0, 29.7, .01, .3), 58.25); m.fx("stamp", 58.35, .4); m.voice(NICK, 9.35, 10.8, 58.75, .2)
m.done("heavenisboring")
