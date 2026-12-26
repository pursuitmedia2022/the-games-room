# The Daily Disgrace's two films (site/js/lib/ddfilm.js), each as one soundtrack: the voices, the effects and the song. usage: python3 disgracefilm.py   -> site/audio/n-slownews, n-newboss
# S is when the song starts, the same S as in ddfilm.js. The takes are in project files sounds/most-likely-to/raw/film/ (ElevenLabs: the newsreel = Andrew, Fifties Announcer,
# Scoop = Angry AL, Gary = Dave, the guest = Elowen, and the goose). Under the newsreel: tune 2, "Deadline", which was made for the game and not picked.
import subprocess, numpy as np, finalreel as f
SR, S, LEN = f.SR, 37.6, 68.4; P = "/mnt/project-files/sounds/most-likely-to/raw/"; RAW = P + "film/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
level = lambda x, to: x * to / np.sqrt((x ** 2).mean())
out = np.zeros((int(LEN * SR), 2))
def put(x, t, g=1.): a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.5, long=None, own=False): x = rd(f"{RAW}{name}.mp3" if own else f"{A}s/{name}.ogg"); put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
def voice(name, a, b, t, loud=.2, *af): x = f.ends(rd(RAW + name + ".mp3", *af)[int(max(0, a - .03) * SR):int((b + .1) * SR)], .01, .05); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); put(np.tanh(x * 1.2) / 1.2, t)
def under(x, t0, t1, g, i=.05, o=.3): put(f.ends(x[:int((t1 - t0) * SR)], i, o), t0, g)
def ring(t, long): # an old telephone: a clapper hitting two bells
    n = np.arange(int(long * SR)) / SR; x = sum(np.sin(2 * np.pi * h * n + i) * v for i, (h, v) in enumerate([(1180, 1), (1490, 1), (2960, .5), (3720, .4), (5100, .2)])); x = x * (.45 + .55 * abs(np.sin(2 * np.pi * 11 * n))) * np.clip((long - n) / .12, 0, 1); put(np.repeat((x * .035)[:, None], 2, 1), t)

deadline = level(np.load(P + "back-b.npy").astype("f8"), .06); under(deadline, 0, 10.1, 1)
for t in (.1, 3.95, 5.5, 7.3): fx("swipe", t, .3); fx("press2", t + .3, .3)
voice("news", .05, 9.2, .35, .19, "highpass=f=320", "lowpass=f=4300")
party = rd(A + "n-crazypub.ogg", "lowpass=f=420"); party = level(party, .05) # through the wall
under(party, 10.15, 22.7, 1, .4, .05); under(level(rd(A + "n-crazypub.ogg", "atrim=start=12.55", "lowpass=f=1100"), .05), 22.7, 28.4, 1, .02, .05)
voice("scoop", .74, 6.95, 10.4); fx("trapdoor", 13.5, .12); fx("goose", 14.9, .12, 1.4, True); ring(16.6, .8)
voice("scoop", 7.6, 8.2, 17.55); fx("mum-olga", 18.3, .3, .75); voice("scoop", 9.0, 10.65, 19.1); fx("stamp", 20.85, .3); voice("scoop", 11.44, 12.68, 21.1, .23)
fx("glass", 22.68, .8); fx("splat", 23.1, .35, .5); voice("guest", .22, .9, 23.75); voice("guest", 1.36, 2.46, 24.8); fx("boing", 26.0, .35); fx("goose", 26.35, .6, 1.5, True)
voice("scoop", 16.14, 18.2, 27.5, .15)
under(level(rd(A + "n-crazypub.ogg", "atrim=start=18.25"), .13), 28.4, 31.85, 1, .02, .1); fx("crowd", 28.4, .25, 3.3); fx("goose", 29.5, .3, 1.2, True); fx("splash", 28.9, .3); voice("scoop", 18.66, 20.24, 30.05, .25)
voice("scoop", 20.88, 22.5, 32.0, .27); fx("dun", 32.0, .25, 1.4); voice("gary", .08, 1.42, 34.1, .16); voice("scoop", 23.47, 25.25, 35.8, .28); fx("reels", 36.7, .25, 1.0)
song = level(rd(A + "n-extraextra.ogg"), .165); put(song, S)
for t in (.22, 1.08, 1.88, 3.0, 3.78, 4.56): fx("press2", S + t, .22)
for t in (5.6, 6.3, 7.0, 18.08, 18.42, 18.72): fx("snap", S + t, .3)
fx("ooh", S + 7.3, .12, 1.0); voice("guest", 3.68, 4.95, S + 13.62, .2); voice("gary", 2.97, 3.95, S + 13.72, .17)
for i in range(8): fx("stamp", S + 20.3 + i * .19, .22)
voice("gary", 6.29, 9.18, S + 24.55, .24); fx("getaway", S + 26.75, .3, 1.2); fx("riffle", S + 26.8, .45, 1.2)
voice("scoop", 29.05, 30.49, S + 28.0, .25); voice("gary", 10.97, 11.42, S + 30.05, .14); fx("swipe", S + 29.35, .25)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("slownews", f.ends(y, .005, .4))

# "Under new management", the winner's film. B is when the song's last chorus starts, the same B as in ddfilm.js. Takes: win-news, win-scoop, win-gary, win-guest.
B, CHORUS = 36.6, 14.95; at = lambda s: B + s - CHORUS; out = np.zeros((int((B + 16.1) * SR), 2)); radio = ("highpass=f=320", "lowpass=f=4300")
gossip = level(rd(A + "n-thegossip.ogg"), .035); under(gossip, 0, 6.4, 1, .3, .1); under(deadline, 6.4, 17.7, 1)
for i in range(5): fx("step", .1 + i * .28, .3)
voice("win-scoop", .14, 1.28, .6); fx("boing", 2.05, .4); fx("dun", 2.3, .2, 1.2); voice("win-scoop", 2.18, 3.14, 3.0); fx("swipe", 4.4, .3); voice("win-gary", .02, 1.33, 4.7, .19)
voice("win-news", .12, 3.95, 6.7, .19, *radio); voice("win-news", 4.53, 11.2, 10.95, .19, *radio)
for t in (7.9, 10.9, 14.25, 16.2, 33.65): fx("swipe", t, .3); fx("press2", t + .3, .3)
fx("choir", 13.0, .16, 1.4)
under(level(rd(f"{A}s/rain.ogg", "aloop=loop=-1:size=2e9", "atrim=end=9"), .06), 17.7, 25.9, 1, .1, .15); voice("win-guest", 1.7, 3.65, 18.0); voice("win-guest", 5.42, 6.82, 20.2); voice("win-guest", 7.42, 11.2, 21.9); fx("boom", 25.15, .4, 1.2)
under(gossip, 25.9, 33.6, 1, .05, .2); voice("win-gary", 2.07, 3.42, 26.05, .21); fx("cup", 27.7, .35); voice("win-scoop", 4.78, 7.95, 27.7); fx("cup", 30.75, .3); voice("win-scoop", 9.1, 11.45, 30.95, .24)
under(deadline, 33.6, B, 1, .05, .05); voice("win-news", 11.73, 14.55, 33.75, .19, *radio)
put(f.ends(song[int(CHORUS * SR):], .01, .01), B)
for t in (17.55, 18.3, 18.95, 19.55): fx("snap", at(t), .3)
for i in range(8): fx("stamp", at(20.3 + i * .19), .22)
voice("gary", 6.29, 9.18, at(24.55), .24); fx("getaway", at(26.75), .3, 1.2); fx("riffle", at(26.8), .45, 1.2); fx("splat", at(26.95), .4, .6); voice("win-gary", 5.36, 6.22, at(28.1), .19); fx("swipe", at(29.0), .25); fx("press2", at(29.3), .3)
y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("newboss", f.ends(y, .005, .4))
