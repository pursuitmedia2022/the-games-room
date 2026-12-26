# The short intro films, 10 to 12 seconds each: a few quiet effects, then the chorus of the game's own theme song, and nobody talks (Kevin 2026-12-26: "shorter using the chorus with no words").
# usage: python3 shortintros.py [name ...]   -> site/audio/n-<name>. Prints the lengths js/lib/music.js needs. The times are the same as in each game's film (site/js/lib/*film.js).
# Everything here is made from sounds that are already in the app, or worked out below (a fly, a drip, a whisper, a squeaky bath). The winners' films have scripts of their own.
import subprocess, sys, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"
def rd(name): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
line = lambda long: np.arange(int(long * SR)) / SR
wide = lambda x: np.repeat(x[:, None], 2, 1)
def fly(long): # bzzz, closer and closer
    t = line(long); w = np.cumsum(168 + 22 * np.sin(t * 9) + 14 * np.sin(t * 23)) / SR; return wide((np.sign(np.sin(w * 2 * np.pi)) * .5 + np.sin(w * 4 * np.pi) * .5) * (.75 + .25 * np.sin(t * 31)))
def drip(): t = line(.16); return wide(np.sin(2 * np.pi * np.cumsum(520 + 1500 * (t / .16) ** 1.6) / SR) * np.exp(-t * 26) * np.minimum(1, t * 900))
def squeak(up=1): t = line(.2); hz = 1250 + up * 520 * np.sin(t / .2 * np.pi); return wide((np.sin(2 * np.pi * np.cumsum(hz) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(hz) / SR)) * np.sin(t / .2 * np.pi) ** .6)
def blup(hz=150): t = line(.2); return wide(np.sin(2 * np.pi * np.cumsum(hz + hz * 2.2 * (t / .2) ** 2) / SR) * np.sin(t / .2 * np.pi) ** .7)
def whisper(long, seed): # psst-psst-psst: breath, in syllables, with no words in it
    r = np.random.default_rng(seed); n = int(long * SR); F = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * np.exp(-((F - 3400) / 1700) ** 2), n); t = line(long)[:n]; e = np.zeros(n); at = 0
    while at < long: d = r.uniform(.07, .15); e = np.maximum(e, np.exp(-((t - at - d / 2) / (d / 2.6)) ** 2) * r.uniform(.5, 1)); at += d + r.uniform(.01, .06)
    return wide(x / abs(x).max() * e)
class Film:
    def __init__(s, song, long, chorus): s.chorus = chorus; s.out = np.zeros((int(long * SR), 2)); s.song = rd("n-" + song); s.song *= .165 / np.sqrt((s.song ** 2).mean())
    def put(s, x, t, g=1.): # an effect; the quiet ones before the chorus are turned up, or nobody across a living room would hear them
        s.add(x, t, g * (1.8 if t < s.chorus - .3 else 1))
    def add(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.3, long=None): x = rd("s/" + name); s.put(f.ends(x[:int(long * SR)], .002, min(.12, long / 3)) if long else x, t, g)
    def sing(s, t, *parts, x=.012): # the parts of the song (from, to), one straight after the other
        for n, (a, b) in enumerate(parts): i = x if n else .003; s.add(f.ends(s.song[int(max(0, a - i) * SR):int((b + x) * SR)], i, 2 * x), t - min(i, a)); t += b - a
    def done(s, name, tail=.5): f.save(name, f.ends(np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6), .005, tail))

def quietfriends(): # Balls Deep: the door shuts, tick, tock, and the party comes in through it
    m = Film("parentsaway", 11.9, 4.45); m.fx("harp", .1, .16, 1.9); m.fx("stamp", 2.1, .4)
    for n in range(4): m.fx("tick", 2.45 + n * .46, .3)
    m.sing(4.45, (22.638, 30.2)); m.fx("m-smash", 4.4, .55, 1.2); m.fx("boom", 4.45, .3, 1.2); m.fx("crowd", 4.5, .24, 2.6); m.fx("glass", 5.4, .3); m.fx("gallop", 6.1, .4, 1.6); m.fx("fireworks", 7.75, .14, 3); m.fx("crowd", 7.8, .2, 3.6); m.done("quietfriends")
def punchbowl(): # Kings Cup: cheers, blup, and up comes the King
    m = Film("drinkingthetub", 10.6, 4.1); m.fx("harp", .1, .22, 1.6); m.fx("glass", 1.5, .4)
    for t in (1.75, 2.05, 2.35): m.fx("m-glug", t, .2, .35)
    for t, hz, g in ((2.75, 130, .22), (3.15, 160, .24), (3.45, 120, .26), (3.66, 190, .26), (3.82, 150, .28), (3.95, 210, .28)): m.put(blup(hz), t, g)
    m.sing(4.1, (23.9, 26.83), (32.73, 40)); m.fx("splash", 4.08, .6); m.fx("splat", 5.4, .16)
    for t in (5.75, 6.05, 6.35, 6.65): m.put(squeak(1 if int(t * 10) % 2 else -1), t, .05)
    m.fx("splash", 7.05, .35); m.done("punchbowl", .4)
def shotgun(): # Ride the Bus: a fly lands on the bumper
    m = Film("nextstopdown", 12, 4); m.fx("m-wreck", .1, .2, 1.1)
    b = fly(1.75); m.put(b * np.linspace(.12, 1, len(b))[:, None] ** 1.5, 1.1, .075); m.fx("tick", 2.85, .5)
    m.fx("m-wreck", 3.05, .2, .9); m.sing(4, (12.93, 16.63), (24.87, 29.3)); m.fx("boing", 4.02, .3); m.fx("slide", 9.55, .3); m.fx("m-smash", 10.18, .4); m.done("shotgun", .4)
def heavenisboring(): # Never Have I Ever: one harp for ever and ever, until the lift comes
    m = Film("comeondown", 11.2, 3.9); m.fx("harp", .1, .3, 2.1); m.fx("bell", 2.3, .55); m.fx("cage", 2.42, .25, .6); m.fx("crowd", 2.62, .16, 1.2)
    m.sing(3.9, (23.59, 30.66)); m.fx("slide", 4.0, .35); m.fx("fall", 5.0, .2, 1); m.fx("stamp", 6.1, .3); m.fx("crowd", 6.1, .14, 3); m.fx("applause", 8.5, .14, 1.6); m.done("heavenisboring", .3)
def slownews(): # Most Likely To: butter wouldn't melt, until the camera goes off
    m = Film("extraextra", 11.9, 3.6); t = line(1.7); hz = np.interp(t, [0, .3, .34, .6, .64, .95, 1, 1.3, 1.34, 1.7], [880, 880, 1047, 1047, 988, 988, 1319, 1319, 1175, 1175]) # somebody is whistling
    m.put(wide(np.sin(2 * np.pi * np.cumsum(hz * (1 + .006 * np.sin(t * 38))) / SR) * np.clip(np.minimum(t * 12, (1.7 - t) * 8), 0, 1) * (.55 + .45 * abs(np.sin(t / .335 * np.pi)))), .2, .055)
    m.fx("swipe", 2.0, .25); m.fx("reelstop", 2.3, .2, .4); m.fx("snap", 2.83, .8); m.fx("gasp", 3.0, .35, .55)
    m.sing(3.6, (14.95, 20.12), (22.85, 26.6))
    for t in (3.65, 4.25, 4.85, 5.45): m.fx("press2", t, .2)
    m.fx("stamp", 8.77, .3); m.done("slownews", .6)
def confess(): # Truth or Sip: psst, psst, psst, and pop goes the halo
    m = Film("fatherpint", 12, 3.6); m.fx("bell", .02, .12, 1.4)
    for n, (t, long) in enumerate(((.15, .5), (.85, .5), (1.5, .5), (2.12, .42))): m.put(whisper(long, n + 3), t, .14 + n * .03)
    for n, t in enumerate((.75, 1.4, 2.05)): m.put(blup(170 + n * 60), t, .1 + n * .03)
    m.fx("g-kapop", 2.7, .5, .8); m.fx("boing", 2.75, .2); m.sing(3.6, (0, 6.86), (28.3, 30.7)); m.fx("m-glug", 4.1, .3, .9); m.fx("glass", 5.7, .3); m.fx("crowd", 5.75, .2, 2.8); m.fx("applause", 7.5, .12, 2); m.done("confess", 1.1)
def crazynight(): # Last Orders: one quiet beer, one drip, and then all of it
    m = Film("crazypub", 11.9, 4.7)
    for n in range(4): m.fx("step", .15 + n * .33, .3)
    m.fx("glass", 1.85, .25); m.put(drip(), 2.74, .4); m.fx("ripple", 3.2, .4, 1.4); m.fx("gasp", 3.4, .25, .5); m.fx("boom", 3.75, .5, 1.2); m.fx("splash", 3.85, .5); m.fx("splash", 4.3, .5)
    m.sing(4.7, (13.5, 16.5), (22.5, 27.2)); m.fx("splash", 5.0, .35); m.fx("splash", 5.6, .3); m.fx("cage", 7.7, .2, .5); m.fx("crowd", 7.8, .16, 2.4); m.fx("m-glug", 9.3, .3, .9); m.done("crazynight", 1.0)
ALL = [quietfriends, punchbowl, shotgun, heavenisboring, slownews, confess, crazynight]
for x in ALL:
    if len(sys.argv) < 2 or x.__name__ in sys.argv[1:]: x()
