# The short intro films, 10 to 12 seconds each: a few quiet effects, then the chorus of the game's own theme song, and nobody talks (Kevin 2026-12-26: "shorter using the chorus with no words").
# usage: python3 shortintros.py [name ...]   -> site/audio/n-<name>. Prints the lengths js/lib/music.js needs. The times are the same as in each game's film (site/js/lib/*film.js).
# Everything here is made from sounds that are already in the app, or worked out below (a fly, a drip, a whisper, a squeaky bath). The winners' films have scripts of their own.
import subprocess, sys, numpy as np
ONLY = sys.argv[1:] # finalreel empties argv
import finalreel as f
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
def breath(long, lo=900, hi=2600, seed=1): # somebody breathing in
    n = int(long * SR); F = np.fft.rfftfreq(n, 1 / SR); x = np.fft.irfft(np.fft.rfft(np.random.default_rng(seed).standard_normal(n)) * (np.exp(-((F - lo) / (lo * .3)) ** 2) + .7 * np.exp(-((F - hi) / (hi * .2)) ** 2)), n); t = line(long)[:n]; return wide(x / abs(x).max() * (t / long) ** 1.3 * np.minimum(1, (long - t) * 40))
def sizzle(long): # something is on fire
    r = np.random.default_rng(9); n = int(long * SR); x = np.diff(r.standard_normal(n + 1)) * .16; k = r.integers(0, n - 400, int(long * 34)); d = np.exp(-np.arange(400) / 60)
    for i in k: x[i:i + 400] += r.standard_normal(400) * d * r.uniform(.4, 1)
    return wide(x / abs(x).max())
def sneeze(): # Spectrum: tiptoe through the white, ah, ah, and out comes all the colour
    m = Film("splash", 11.4, 4.4)
    for n in range(5): m.fx("tick", .2 + n * .24, .16)
    m.put(breath(.42, 900, 2600, 1), 1.45, .1); m.put(breath(.42, 1000, 2900, 2), 2.0, .14); m.put(breath(.4, 1150, 3300, 3), 2.52, .2)
    m.fx("m-kaboom", 2.98, .4, .9); m.fx("splat", 3.0, .6); m.fx("splash", 3.05, .6); m.fx("splat", 3.3, .3)
    m.sing(4.4, (33.36, 37.5), (41.64, 44.6))
    for n in range(8): m.fx("splat", 4.52 + n * .129, .12)
    m.fx("splash", 8.54, .3); m.fx("crowd", 8.6, .12, 2.6); m.done("sneeze", .3)
def oneeye(): # Broadside: two telescopes, and at the end of each of them an enormous eye. Drawn live (lib/bsshow.js song), so there is no video of it
    m = Film("bschorus", 12.9, 4.8); m.fx("ripple", 0, .12, 2.4); m.fx("ripple", 2.2, .12, 2.4)
    for t in (.32, .55, .78, 1.62, 1.85, 2.08): m.fx("click", t, .3)
    m.put(blup(150), 2.86, .2); m.fx("boing", 3.38, .28); m.fx("gasp", 4.12, .5, .55); m.fx("dice", 4.3, .25, .5); m.sing(4.8, (0, 5.8), (7.8, 10.1))
    for s in (.28, 1.28, 3.3, 6.24, 6.76, 7.28, 7.78): m.fx("cannon", 4.8 + s, .34, 1.4)
    m.fx("fall", 9.0, .14, .6); m.fx("splash", 9.62, .5); m.done("oneeye", .5)
def stolentache(): # Wanted!: in comes the Sheriff, and every one of them has got his moustache on
    m = Film("priceonmysoul", 12.58, 4.4); m.fx("cage", .22, .2, .8)
    for n in range(3): m.fx("coins", .62 + n * .34, .09, .22); m.fx("step", .6 + n * .34, .5)
    m.fx("swipe", 1.5, .3); m.fx("bell", 1.75, .16, .7)
    for n, t in enumerate((2.75, 2.95, 3.18, 3.4, 3.6)): m.put(squeak(1 if n % 2 else -1), t, .035)
    m.fx("g-munch", 3.78, .5, .6); m.sing(4.4, (17.15, 25.33)); m.fx("dice", 4.5, .3); m.fx("stamp", 6.35, .4); m.fx("stamp", 7.35, .4); m.fx("gallop", 7.95, .4, 2.4); m.fx("boom", 10.45, .2, 1.2); m.done("stolentache", .3)
def cheesegone(): # Inside Job: the lid comes off and there is nothing there; the lights go out, and there are crumbs on everybody
    m = Film("ratfamily", 12.68, 4.5); m.fx("crowd", 0, .07, 1.0); m.fx("cage", 1.02, .14, .3); m.fx("bell", 1.2, .3, 1.1); m.fx("gasp", 1.75, .45, .55); m.fx("lights", 2.5, .5)
    for t in (2.8, 3.25, 3.7): m.put(blup(240), t, .12)
    m.fx("click", 4.0, .5); m.fx("dun", 4.05, .16, .45); m.sing(4.5, (18.72, 23.05), (30.35, 34.2)); m.fx("coins", 10.4, .2, 1.6); m.fx("crowd", 10.4, .12, 2.2); m.done("cheesegone", .3)
def hopeless(): # Wordsmith: the worst rack of letters anybody ever had
    m = Film("spellitout", 12.56, 3.3)
    for n in range(4): m.fx("tick", .1 + n * .46, .3)
    m.put(drip(), 1.15, .12); m.fx("harp", 1.95, .22, 1.1)
    for n in range(5): m.fx("tile", 2.6 + n * .09, .4)
    m.sing(3.3, (14.62, 23.88))
    for t in (3.5, 5.41, 7.32, 9.23): m.fx("m-smash", t, .22, .8); m.fx("shuffletiles", t + .05, .16, .7)
    m.fx("boom", 10.1, .3, 1.4); m.done("hopeless", .3)
def isitmammoth(): # Before Words: what a lovely drawing. What is it?
    m = Film("oogadraw", 11.86, 4)
    for n in range(4): m.fx("swipe", .1 + n * .26, .16)
    m.fx("bell", 1.15, .25, .8)
    for n, t in enumerate((2.0, 2.24, 2.48)): m.put(blup(130 + 40 * n), t, .2)
    for n in range(4): m.fx("boom", 2.75 + n * .3, .1 + .08 * n, .5)
    m.fx("gasp", 3.62, .45, .4); m.sing(4, (15.045, 15.98), (23.48, 29.6)); m.fx("gallop", 4.05, .3, 2.6); m.fx("m-smash", 10.55, .3, 1); m.done("isitmammoth", .3)
def gooseleg(): # The King's Feast: there is one leg left, and there are two Kings
    m = Film("onemightysquare", 12.47, 3.9); m.fx("crowd", 0, .06, .8); m.fx("slide", .75, .3, .6); m.fx("slide", 1.55, .3, .6); m.fx("dun", 2.3, .3, .5); m.fx("dun", 2.8, .4, .7); m.fx("g-burp", 3.3, .1, .4)
    m.sing(3.9, (8.1, 10.86), (16.51, 19.42), (31.77, 34.67)); m.fx("gallop", 4.0, .22, 1.3); m.fx("m-smash", 5.3, .4, 1); m.fx("glass", 5.35, .25); m.fx("boom", 8.55, .3, 1.2)
    for n in range(4): m.fx("tick", 7.5 + n * .22, .14)
    m.done("gooseleg", .3)
def itwasthem(): # Motive: the lights go out for one second
    m = Film("itwasntme", 13.2, 3.9); m.fx("crowd", 0, .1, 1.05); m.fx("lights", 1.05, .55); m.fx("m-smash", 1.8, .3, .6); m.fx("boom", 1.85, .4, .5); m.fx("lights", 2.3, .55); m.fx("gasp", 2.4, .5, .6); m.fx("slide", 3.25, .3, .4)
    m.sing(3.9, (19.14, 25.34), (43.5, 45.1), (46.0, 47.4))
    for n in range(8): m.fx("slide", 4.3 + n * .5, .12, .35)
    m.fx("shuffletiles", 8.95, .3, .8); m.fx("m-smash", 9.0, .22, .9); m.done("itwasthem", .3)
def hatonfire(): # Final Reel: cool men don't look at explosions
    m = Film("inaworld", 12.55, 1.45)
    for t in (.36, 1.07): m.fx("step", t, .5)
    m.fx("m-kaboom", 1.42, .55); m.fx("boom", 1.45, .5); m.sing(1.45, (10.0, 14.55)); m.fx("m-wreck", 2.0, .16, 1.4); z = sizzle(2.3); m.put(z * np.linspace(.5, 1, len(z))[:, None], 6.0, .14)
    m.put(breath(.16, 1500, 3000, 5), 6.45, .2); m.put(breath(.16, 1500, 3000, 6), 6.75, .25); m.fx("sly", 7.0, .12, .5); m.fx("gasp", 7.62, .7, .6); m.sing(8.25, (57.1, 61.4)); m.fx("m-kaboom", 8.22, .3, 1.6)
    for n in range(8): m.fx("step", 8.95 + n * .42, .16)
    m.done("hatonfire", .35)
def fatalgrape(): # The Empty Throne: one grape
    m = Film("emptythrone", 12.66, 3.3); m.fx("crowd", 0, .07, 1.0); m.fx("swipe", .15, .2); m.put(blup(200), 1.03, .3); m.fx("gasp", 1.36, .25, .4)
    for n in range(3): m.put(squeak(-1), 1.62 + n * .2, .05)
    m.fx("fall", 2.2, .16, .4); m.fx("boom", 2.56, .5, .8); m.fx("stamp", 2.58, .3); m.fx("gasp", 2.85, .35, .45); m.sing(3.3, (10.64, 20.0)); m.fx("harp", 5.28, .2, .9); m.fx("gallop", 6.75, .4, 1.0); m.fx("crowd", 6.5, .16, 1.4)
    for n in range(6): m.fx("boing", 7.46 + n * .227, .11, .25)
    m.fx("m-smash", 8.98, .3, 1); m.fx("press", 10.44, .3); m.fx("boom", 10.94, .16, .8); m.done("fatalgrape", .3)
def jokeglasses(): # Phony: a guest in a rubber nose
    m = Film("everybodyslovely", 12.55, 3.3); m.fx("harp", 0, .14, 1.6); m.fx("crowd", 0, .06, 1.7)
    for n in range(7): m.put(squeak(1 if n % 2 else -1), .78 + n * .207, .035)
    m.fx("gasp", 1.8, .3, .5); m.put(squeak(-1), 2.45, .06); m.fx("boing", 2.5, .14, .5); m.sing(3.3, (18.15, 27.4))
    for t in (3.39, 4.49, 5.49, 6.45): m.fx("stamp", t, .28)
    for n in range(7): m.fx("press2", 7.65 + n * .17, .2)
    m.fx("gasp", 9.0, .3, .5); m.fx("crowd", 10.45, .16, 2); m.done("jokeglasses", .5)
def mybigger(): # Mine's Bigger: one tiny stone, one eyebrow, and then everybody's tower at once
    m = Film("mightychoir", 12.3, 3.5); m.fx("harp", .1, .14, 1.5)
    for t in (1.56, 1.87): m.fx("step", t, .35)
    m.fx("swipe", 1.98, .12); m.fx("tile", 2.2, .6); m.put(drip(), 2.88, .16); m.put(squeak(), 2.88, .05)
    m.sing(3.5, (18.655, 27.6)); m.fx("boom", 3.5, .4, 1.4); m.fx("gallop", 3.9, .16, 2.6); m.fx("gasp", 6.72, .5, .6); m.fx("m-wreck", 8.3, .16, 1.4); m.fx("ooh", 8.6, .3); m.fx("fall", 9.3, .16, .5)
    m.fx("m-vault", 9.98, .35, 1); m.fx("boom", 10.0, .4, 1.2); m.fx("boing", 10.6, .22, .5); m.done("mybigger", .6)
def sour(long, hz=233): # one terrible note: three trumpets that don't agree, sliding off the end
    t = line(long); x = sum(np.sign(np.sin(2 * np.pi * np.cumsum(hz * k * (1 + .035 * np.sin(t * 34) - .3 * (t / long) ** 4)) / SR)) * .5 + np.sin(2 * np.pi * np.cumsum(hz * 2 * k * (1 + .03 * np.sin(t * 29))) / SR) for k in (1, 1.06, 1.414)); return wide(x / abs(x).max() * np.minimum(1, t * 40) * np.minimum(1, (long - t) * 12))
def canwefly(): # Last Card: eight home-made capes. Can we fly? No
    m = Film("brandnewcape", 13.5, 4.2)
    for n in range(8): m.fx("step", .08 + n * .075, .16)
    m.put(breath(.6, 500, 1500, 4), .9, .05); m.fx("harp", 1.75, .16, 1.9); m.put(breath(.4, 900, 2600, 2), 3.7, .14); m.sing(4.2, (16.48, 22.72), (28.96, 33.7)); m.fx("swipe", 4.2, .35); m.fx("gasp", 6.55, .5, .5); m.fx("fall", 7.25, .2, 1.0); m.fx("lc-kaboom", 8.36, .5, 1.2); m.fx("boing", 8.6, .2, .5); m.fx("lc-pow", 10.44, .22); m.done("canwefly", .4)
def goodboys(): # Doghouse Poker: halos on. The door shuts. Halos off
    m = Film("badbaddog", 14.1, 3.7); m.fx("harp", .1, .14, 1.6)
    for t in (.7, 1.3): m.put(squeak(), t, .03)
    m.fx("stamp", 2.2, .55); m.fx("cage", 3.0, .28, .5); m.sing(3.7, (17.36, 20.59))
    for t in (3.9, 4.6, 5.3, 6.0): m.fx("lc-card", t, .12)
    m.fx("reelstop", 6.88, .4, .5); m.fx("cage", 7.0, .18, .4); m.fx("dun", 7.72, .35, .6); m.fx("tick", 8.0, .12); m.put(squeak(-1), 8.55, .06); m.fx("harp", 9.15, .12, .8); m.sing(10.1, (28.72, 33.35)); m.fx("crowd", 10.1, .1, 2); m.fx("stamp", 11.75, .22); m.done("goodboys", .4)
def perfectlysafe(): # Blackjack: one more card on the tower. What could go wrong
    m = Film("hitme", 13.4, 3.9)
    for n in range(6): m.fx("slap", .05 + n * .06, .1)
    for t in (1.4, 1.85, 2.3): m.put(squeak(-1), t, .045)
    m.put(breath(.5, 800, 2300, 6), 3.1, .1); m.sing(3.9, (0, 3.954), (23.626, 31.3))
    for n in (1, 2, 4, 6): m.fx("lc-card", 3.9 + .02 + n * .4918, .3)
    m.fx("slide", 7.85, .3, .5)
    for n in range(8): m.fx("m-pie" if n == 0 else "boing", 8.35 + n * .1, .09, .3)
    m.fx("boom", 10.31, .3, 1); m.fx("applause", 10.5, .12, 2.2); m.done("perfectlysafe", .4)
def onthegreen(): # Roulette: everything's on red. The ball thinks about it
    m = Film("onemoretime", 12.3, 4.3); m.fx("roulette", 0, .4, 1.05)
    for t in (1.02, 1.42, 1.8, 2.2, 2.6): m.fx("tick", t, .3)
    m.put(breath(.5, 800, 2300, 7), 2.4, .08); m.fx("boing", 2.95, .14, .4); m.put(blup(120), 3.4, .4); m.fx("gasp", 3.65, .45, .5); m.sing(4.3, (9.6, 14.4), (22.4, 25.8)); m.fx("boom", 4.3, .4, 1); m.fx("gallop", 4.5, .2, 2.4); m.fx("coinstep", 7.1, .14, 1.4); m.fx("boom", 9.1, .2, .9); m.done("onthegreen", .5)
def donottouch(): # Timeline: tiptoe past the hourglass
    m = Film("backtotoday", 14, 4.4)
    for n in range(6): m.fx("step", .12 + n * .42, .14); m.fx("tick", .33 + n * .42, .08)
    m.fx("glass", 2.62, .22, .5)
    for t in (2.95, 3.3, 3.65): m.put(squeak(1 if t < 3.4 else -1), t, .035)
    m.fx("gasp", 3.85, .35, .45); m.fx("fall", 4.02, .1, .35); m.sing(4.4, (43.768, 53.6)); m.fx("glass", 4.38, .6); m.fx("m-smash", 4.4, .4, 1)
    for n in range(6): m.fx("lc-pow", 4.52 + n * .12, .12, .3)
    m.fx("gallop", 8.33, .25, 1.9); m.fx("boom", 10.3, .22, 1); m.done("donottouch", .45)
def keepsmiling(): # Live at Eight: smile! Don't look down
    m = Film("liveateight", 11.4, 4)
    for t in (.2, .7, 1.05): m.fx("tick", t, .16)
    m.fx("trapdoor", 1.32, .5, .5); m.fx("fall", 1.75, .22, 1.1); m.fx("boom", 3.0, .3, .5); m.fx("glass", 3.08, .12); m.put(squeak(-1), 3.42, .05); m.sing(4, (35.6, 43.1))
    for n in range(6): m.fx("trapdoor", 4 + n * .4, .3, .35)
    m.fx("fall", 4.4, .12, 1.4); m.fx("fall", 5.4, .12, 1.4); m.fx("boom", 6.8, .25, 1); m.fx("applause", 6.9, .13, 2.6); m.done("keepsmiling", .4)
def eyesdown(): # Full House: hush, eyes down, one number to go
    m = Film("onenumberaway", 12.2, 3.3)
    for n in range(6): m.fx("tick", .1 + n * .5, .22)
    for t in (.4, 1.4, 2.3): m.put(whisper(.3, int(t * 10)), t, .05)
    m.fx("gasp", 2.75, .2, .4); m.sing(3.3, (0, 3.636), (21.816, 25.15)); m.fx("m-smash", 3.27, .45, 1)
    for t in (4.66, 6.03): m.fx("m-smash", t, .3, .8)
    m.fx("ball", 8.0, .2); m.fx("bell", 8.3, .3, 1); m.fx("applause", 8.4, .12, 3.4); m.fx("boom", 9.54, .22, 1); m.done("eyesdown", .5)
def micisfree(): # Take Your Pick: the singer is in the loo, and the microphone is free
    m = Film("upupup", 12.1, 3.9)
    for t in (.1, .53, .97, 1.4): m.fx("stamp", t, .22, .3)
    m.fx("harp", 1.45, .18, 1)
    for n in range(4): m.put(blup(170 + n * 40), 1.68 + n * .14, .14)
    m.fx("tick", 2.45, .2); m.fx("sly", 3.35, .2, .5); m.sing(3.9, (13.656, 21.9)); m.fx("gallop", 3.95, .35, 1.2)
    for t in (14.64, 15.12, 15.54, 15.92, 16.36, 16.7, 17.08): m.fx("boing", 3.9 + t - 13.656, .1, .3)
    m.fx("crowd", 8.4, .16, 3); m.fx("fireworks", 8.5, .1, 3); m.done("micisfree", .45)
def onewrongnote(): # Sound Check: a lovely choir, and one of them can't sing
    m = Film("phantomsong", 10.7, 4.5); m.fx("curtain", 0, .16, .6); m.fx("choir", .25, .26, 1.72); m.put(sour(.67), 1.95, .13); m.fx("tick", 2.95, .12); m.put(squeak(-1), 3.3, .03); m.fx("cage", 4.0, .2, .45); m.sing(4.5, (41.36, 47.3)); m.fx("m-wreck", 4.45, .4, 1.4); m.fx("glass", 4.5, .5); m.fx("glass", 4.75, .3); m.fx("boom", 6.88, .22, 1); m.fx("applause", 8.4, .1, 2); m.done("onewrongnote", .45)
def sob(long, hz, seed): # boo hoo hoo: a voice that wobbles down, four times
    t = line(long); r = np.random.default_rng(seed); u = (t * 3.1 + r.random()) % 1; w = 2 * np.pi * np.cumsum(hz * (1.25 - .35 * u) * (1 + .03 * np.sin(t * 40))) / SR; return wide((np.sin(w) + .5 * np.sin(2 * w) + .25 * np.sin(3 * w)) * np.exp(-u * 3.2) * np.minimum(1, u * 14))
def dearauntgoldie(): # The Last Million: floods of tears, until the case opens
    m = Film("onelastmillion", 11.5, 4.5); m.fx("bell", 0, .14, 1.4)
    for n, hz in enumerate((330, 440, 250, 560)): x = sob(2.5, hz, n); x *= np.minimum(1, (2.5 - line(2.5)) * 25)[:, None]; m.put(x, 0, .045)
    m.fx("cage", 1.75, .22, .6); m.fx("harp", 1.95, .2, 1.4); m.put(squeak(-1), 3.55, .05); m.fx("sly", 3.6, .16, .5); m.sing(4.5, (16.42, 23.4)); m.fx("gallop", 4.5, .3, 3); m.fx("crowd", 4.6, .16, 3)
    for t in (5.0, 5.5, 6.0, 6.5, 7.0): m.fx("lc-biff" if int(t * 2) % 2 else "lc-pow", t, .16)
    m.fx("boom", 7.83, .22, 1); m.fx("coins", 8.9, .22, 1.6); m.done("dearauntgoldie", .35)
def chuckthemover(): # Odd One Out: the picnic, the anchor, and then who?
    m = Film("overtheside", 12, 4.3); m.put(breath(.9, 1500, 4000, 8)[::-1], .75, .16); m.put(squeak(-1), 1.1, .04); m.fx("swipe", 1.7, .3); m.fx("swipe", 2.3, .3); m.fx("splash", 2.68, .22); m.fx("splash", 3.28, .26); m.put(squeak(), 2.98, .05); m.fx("gasp", 3.85, .35, .4)
    m.sing(4.3, (16.44, 22.33)); m.fx("swipe", 5.38, .3); m.fx("splash", 6.5, .3)
    for n in range(6): m.fx("swipe", 6.72 + n * .24, .2)
    for t in (7.65, 7.9, 8.15, 8.4): m.fx("splash", t, .16)
    m.fx("stamp", 8.95, .2); m.fx("splash", 10.38, .35); m.fx("g-crunch", 10.7, .25, .5); m.fx("splash", 11.2, .2, .7); m.done("chuckthemover", .4)
def whoatethecake(): # Lie Detector: not me, says the one with the icing round their mouth
    m = Film("gunge", 12.45, 4.1); m.fx("bulbs", 0, .2, .6)
    for t, g in ((1.15, .2), (1.95, .26), (2.75, .32)): m.fx("tick", t, g); m.put(squeak(), t, .04)
    m.put(drip(), 1.6, .14); m.put(drip(), 2.6, .14); m.fx("wrong", 3.35, .4, .6); m.fx("gasp", 3.45, .3, .45); m.sing(4.1, (16.33, 19.275), (27.835, 33.2)); m.fx("ripple", 5.0, .3, 1.3); m.fx("splat", 6.38, .6); m.fx("splash", 6.4, .4); m.fx("crowd", 6.6, .14, 1); m.fx("wrong", 7.76, .22, .5); m.fx("cage", 7.6, .3, .5); m.fx("ripple", 8.8, .3, 1.2); m.fx("splat", 10.07, .5); m.fx("splash", 10.05, .5); m.done("whoatethecake", .45)
def tallermoon(): # Mine's Bigger, the winner's: up and up, a telescope, and a bump on the head for the moon
    m = Film("mightychoir", 12.1, 0); m.sing(.004, (9.18, 12.338), (18.655, 27.6)); m.fx("boom", .02, .25, 1); m.fx("m-rocket", .5, .16, 2.5); m.fx("slide", 3.17, .3, .4); m.fx("slide", 3.95, .3, .4); m.fx("gasp", 4.2, .4, .6)
    m.fx("lc-pow", 6.32, .4); m.fx("boing", 6.36, .3); m.fx("gasp", 6.55, .3, .5); m.fx("swipe", 7.92, .3); m.fx("boing", 8.7, .22, .5); m.fx("fireworks", 9.5, .16, 2.6); m.fx("crowd", 9.5, .18, 2.6); m.fx("applause", 9.7, .14, 2.3); m.done("tallermoon", .6)
def notalog(): # Snakes Alive!: everybody is sitting on a log, reading the treasure map, and it isn't a log
    m = Film("geraldsgold", 10.9, 4.0); m.fx("riffle", .35, .4, .6)
    for t in np.arange(.95, 1.72, .115): m.put(drip(), t, .05)
    m.fx("stamp", 1.78, .4); m.fx("m-wreck", 2.05, .1, .8); m.fx("g-lurk", 2.4, .5, 1.2); m.put(squeak(-1), 3.0, .05); m.fx("gasp", 3.42, .5, .5)
    m.sing(4.0, (22.826, 29.7), x=.006); m.fx("boom", 4.0, .35, 1); m.fx("ooh", 4.05, .4, .9); m.fx("gallop", 4.5, .2, 3.3)
    for k in (2, 4, 6): m.fx("g-crunch", 4.476 + k * .952 * .5 * 2 - .952 * .13, .34, .5)
    m.fx("boom", 7.81, .5, 1.2); m.fx("splat", 7.83, .3); m.fx("boing", 8.6, .16, .5); m.fx("g-lurk", 9.72, .4, .7); m.done("notalog", .6)
def treasureroom(): # Snakes Alive!, the winner's: hop, hop, hop, one big red button, and up goes the door
    B = 60 / 126; C = 4.4; b = lambda k: C + k * B; m = Film("geraldsgold", 14.2, C)
    for t in (.52, .92, 1.3): m.fx("coinstep", t, .4)
    m.put(squeak(), 1.55, .05); m.fx("swipe", 2.3, .2); m.fx("m-vault", 2.72, .6, 1); m.fx("tower", 2.85, .3, 1.7); m.fx("slide", 3.2, .3, .6); m.sing(C, (19.97, 29.7), x=.006); m.fx("boom", C, .4, 1.2); m.fx("tower", C, .16, 2); m.fx("choir", b(3), .16, 2)
    for k in (5, 6, 7): m.fx("coinstep", b(k), .3)
    m.fx("swipe", b(7.6), .25); m.fx("coins", b(9), .5, 1.6); m.fx("splat", b(9), .25); m.fx("coins", b(11), .35, 1.6); m.fx("crowd", b(11), .16, 2.2); m.fx("bonus", b(11), .3); m.fx("g-lurk", b(15), .5, 1.1); m.fx("gasp", b(16.6), .5, .6); m.fx("g-crunch", b(18), .3, .5); m.done("treasureroom", .7)
ALL = [notalog, treasureroom, tallermoon, mybigger, quietfriends, punchbowl, shotgun, heavenisboring, slownews, confess, crazynight, sneeze, oneeye, stolentache, cheesegone, hopeless, isitmammoth, gooseleg, itwasthem, hatonfire, fatalgrape, jokeglasses,
    canwefly, goodboys, perfectlysafe, onthegreen, donottouch, keepsmiling, eyesdown, micisfree, onewrongnote, dearauntgoldie, chuckthemover, whoatethecake]
for x in ALL:
    if not ONLY or x.__name__ in ONLY: x()
