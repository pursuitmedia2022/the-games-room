# The Last Million's theme song and its two films (site/js/lib/lmfilm.js): each film is one soundtrack with the voices, the effects and the song in it.
# Kevin picked the background tune "Ticking Vault" on 2026-12-26 (back-c.mp3).
# usage: python3 lastmillion.py   -> site/audio/n-onelastmillion (the song), n-goldiesgone (the intro), n-goldieslunch (the winner's film), n-tickingvault (the loop under the game). Prints the lengths music.js needs.
# S and V are when the song starts, the same S and V as in lmfilm.js. The takes are in project files sounds/last-million/raw/ (the solicitor = Arthur, Goldie = Ann Hawes).
import subprocess, numpy as np, finalreel as f
from build import seam
SR, S, V = f.SR, 24.7, 1.2; f.RAW = RAW = "/mnt/project-files/sounds/last-million/raw/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", ",".join(["anull", *af]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, cut=None, path=None): x = rd(path or f"../../site/audio/s/{name}.ogg"); s.put(f.ends(x[:int(cut * SR)], .002, .12) if cut else x, t, g)
    def voice(s, name, t, *af, loud=.2): x = rd(RAW + name + ".mp3", *af); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
song = f.rd("theme-3.mp3"); song = f.ends(song[:np.flatnonzero(abs(song).max(1) > .004)[-1] + 11025], .005, .3); song *= .16 / np.sqrt((song ** 2).mean())

f.save("onelastmillion", song)

x = f.rd("back-c.mp3"); s, e, _ = seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1) # the two moments most alike, lined up and blended
e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2); f.save("tickingvault", y)

m = Mix(S + 22.9) # Goldie's gone
m.voice("left-1", .3); m.fx("wail", .1, .1, 1.8, RAW + "wail.mp3"); m.fx("wail", 4.72, .75, 1.8, RAW + "wail.mp3"); m.fx("reelstop", 6.5, .15, .5); m.fx("curtain", 6.84, .3, .6); m.fx("harp", 6.95, .3, 1.2); m.fx("gasp", 7.55, .4, .8)
m.voice("spent-2", 8.4, "atempo=1.1")
for t in (10.98, 12.12, 13.88): m.fx("stamp", t, .55); m.fx("register", t + .12, .3, .9)
m.fx("neigh", 15.0, .4, 1.4, RAW + "neigh.mp3")
m.voice("million-1", 16.0); m.fx("drum", 16.1, .25, 1.4); m.fx("dun", 17.5, .3, 1.0); m.fx("gasp", 19.75, .5, .8)
m.voice("fight-1", 20.45, "highpass=f=260", "lowpass=f=5200"); m.fx("splash", 20.3, .08, 1.5)
m.put(song, S)
m.fx("gallop", S + .05, .5, 1.9); m.fx("boing", S + .55, .5)
for t in (6.0, 6.2, 6.4): m.fx("lc-block", S + t, .25, .4)
m.fx("slide", S + 7.95, .3, .6); m.fx("buzzer", S + 9.4, .3, .7); m.fx("trapdoor", S + 10.3, .55, 1.0); m.fx("fall", S + 10.6, .3, 1.1)
m.fx("swipe", S + 13.82, .5); m.fx("riffle", S + 14.0, .35, .8); m.fx("lc-pow", S + 20.84, .3, .7); m.fx("applause", S + 21.1, .45, 1.7)
m.done("goldiesgone")

L = V + 22.6; m = Mix(V + 29.6) # the winner goes shopping
m.fx("drum", 0, .5, 1.2); m.fx("m-vault", V - .05, .45, 1.4); m.fx("boom", V - .03, .35, 1.2); m.put(song, V); m.fx("riffle", V + .3, .4, 1.0); m.fx("applause", V + 3.8, .3, 2.0)
m.fx("ooh", V + 7.9, .35, 1.4)
for t in (12.7, 14.6, 17.7): m.fx("register", V + t, .45, 1.0)
m.fx("horn", V + 12.9, .3, .9); m.fx("splash", V + 14.62, .45, 1.2); m.fx("stamp", V + 17.1, .5); m.fx("boing", V + 17.72, .55); m.fx("boing", V + 18.7, .3)
m.fx("fall", V + 19.8, .25, 1.0); m.fx("lc-block", V + 20.84, .5, .5)
m.voice("lunch-1", L); m.fx("tape", L + 3.0, .5, .9); m.fx("dun", L + 4.35, .35, 1.0); m.fx("lc-block", L + 5.12, .4, .5); m.fx("neigh", L + 5.75, .4, 1.2, RAW + "neigh.mp3")
m.done("goldieslunch")
