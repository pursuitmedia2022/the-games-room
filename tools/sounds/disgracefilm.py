# The Daily Disgrace's two films (site/js/lib/ddfilm.js), each as one soundtrack: a few bars of music and a gag, then the whole theme song with effects on the beat and
# hardly any talking (Kevin 2026-12-26: "more... music and fun intro"). usage: python3 disgracefilm.py   -> site/audio/n-slownews, n-newboss
# S and B are when the song starts, the same as in ddfilm.js. The takes are in project files sounds/most-likely-to/raw/film/ (ElevenLabs: Scoop, Gary, the guest and the goose;
# the rest of the takes there belong to the first, talkier cut). Before the song: tune 2, "Deadline", which was made for the game and not picked.
import subprocess, numpy as np, finalreel as f
SR, S, B = f.SR, 5.6, 5.0; LEN = 30.6; P = "/mnt/project-files/sounds/most-likely-to/raw/"; RAW = P + "film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
out = np.zeros((int((S + LEN) * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.5, long=None, own=False): x = rd(f"{RAW}{name}.mp3" if own else f"{A}s/{name}.ogg"); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
def voice(name, a, b, t, loud=.2, *af): x = f.ends(rd(RAW + name + ".mp3", *af)[int(max(0, a - .03) * SR):int((b + .1) * SR)], .01, .05); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); put(np.tanh(x * 1.2) / 1.2, t)
def under(x, t0, t1, g, i=.05, o=.3): put(f.ends(x[:int((t1 - t0) * SR)], i, o), t0, g)

song = level(rd(A + "n-extraextra.ogg"), .165); deadline = level(np.load(P + "back-b.npy").astype("f8"), .15)
song *= np.interp(np.arange(len(song)) / SR, [0, 4.6, 5.0], [1.8, 1.8, 1])[:, None] # the newsboy's shout at the start is quieter than the band before it
def sneeze(at): voice("gary", 6.29, 9.18, at + 24.55, .24); fx("getaway", at + 26.75, .3, 1.2); fx("riffle", at + 26.8, .45, 1.2); fx("swipe", at + 28.0, .25); fx("press2", at + 28.3, .3); under(deadline, at + 28.05, at + LEN - .02, .85, .02, .7) # and the band plays the last page off
def save(name): f.save(name, f.ends(np.tanh(out / max(1e-9, abs(out).max()) * 1.6), .005, .4))

# "Slow news day"
under(deadline, 0, S, 1, .02, .06); put(song, S)
fx("crowd", 0, .22, 3.6); fx("splash", 1.35, .35); fx("goose", 2.05, .5, .8, True); fx("getaway", 2.75, .25, .9); fx("ooh", 3.6, .15, .5); voice("scoop", 20.88, 22.5, 4.0, .27); fx("reels", 4.7, .2, .9)
for t in (.22, 1.08, 1.88, 3.0, 3.78, 4.56): fx("press2", S + t, .22)
for t in (5.6, 6.3, 7.0, 18.08, 18.42, 18.72): fx("snap", S + t, .3)
voice("guest", 3.68, 4.95, S + 13.62, .2); voice("gary", 2.97, 3.95, S + 13.72, .17) # "It wasn't me!", in the song's gap
for i in range(8): fx("stamp", S + 20.3 + i * .19, .22)
sneeze(S); save("slownews")

# "Under new management", the winner's film
out = np.zeros((int((B + LEN) * SR), 2)); under(deadline, 0, B, 1, .02, .06); put(song, B)
for i in range(4): fx("step", .05 + i * .26, .3)
fx("boing", 1.15, .45); fx("gasp", 1.4, .3, .8); fx("swipe", 2.05, .3); fx("swipe", 3.1, .3); fx("press2", 3.4, .35); fx("applause", 3.5, .2, 1.5)
for t in (.22, 1.08, 1.88, 3.0, 3.78, 4.56): fx("press2", B + t, .22)
fx("crowd", B + 5.3, .16, 2.8); fx("cup", B + 9.0, .3); fx("splash", B + 11.05, .25)
under(level(rd(f"{A}s/rain.ogg"), .05), B + 11, B + 13.6, 1, .1, .1); fx("boom", B + 13.62, .35, 1.2)
for t in (17.55, 18.3, 18.95, 19.55): fx("snap", B + t, .3)
for i in range(8): fx("stamp", B + 20.3 + i * .19, .22)
sneeze(B); fx("splat", B + 26.95, .4, .6); save("newboss")
