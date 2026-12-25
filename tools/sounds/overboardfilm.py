# Odd One Overboard's intro film (site/js/lib/obfilm.js): one soundtrack with the voices, the sound effects and the shanty in it.
# usage: python3 overboardfilm.py   -> site/audio/n-cheapesttour. Prints the length music.js needs. S is when the shanty starts, the same S as in obfilm.js.
# The voices are ElevenLabs takes in project files sounds/odd-one-out/raw/ (barry-*.mp3 = Timothy Pemberton, dave-print.mp3 = Charlie).
import subprocess, numpy as np, finalreel as f
SR, S, END = f.SR, 20.9, 46.3; f.RAW = RAW = "/mnt/project-files/sounds/odd-one-out/raw/"
out = np.zeros((int(END * SR), 2)); rng = np.random.default_rng(4)
def rd(path, tempo=1.): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", f"atempo={tempo}", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def put(x, t, g=1.):
    a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.6, cut=None):
    x = rd(f"../../site/audio/s/{name}.ogg"); put(f.ends(x[:int(cut * SR)], .002, .12) if cut else x, t, g)
def voice(name, t, tempo=1., loud=.2):
    x = rd(RAW + name + ".mp3", tempo); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); put(np.tanh(x * 1.2) / 1.2, t)
def sea(a, b, g): # water lapping: slow swells of soft noise
    n = int((b - a) * SR); X = np.fft.rfft(rng.standard_normal((n, 2)), axis=0); q = np.fft.rfftfreq(n, 1 / SR); X *= ((q / 250) / (1 + (q / 250) ** 2) / (1 + (q / 2200) ** 2))[:, None]; x = np.fft.irfft(X, n, axis=0); t = np.arange(n) / SR
    put(f.ends(x / x.std() * (.55 + .3 * np.sin(t * 1.5) + .15 * np.sin(t * 2.7 + 1))[:, None], .5, .5), a, g)
if __name__ == "__main__":
    sea(0, S + .4, .012); sea(S + 20.2, END, .014)
    # the jetty
    fx("foghorn", 0, .25, 1.6); fx("hammer", .42, .35); voice("barry-rollup", .15, 1.08)
    for k in range(4): fx("tape", 2.55 + k * .33, .5, .4)
    fx("coins", 3.75, .35); fx("applause", 3.9, .3, 1.5)
    # the small print
    fx("envelope", 5.1, .5); voice("dave-print", 5.3, 1.15); fx("dun", 10.75, .4, 1.0); fx("coins", 11.3, .4); fx("ooh", 11.4, .7)
    # out of fuel
    fx("reelstop", 13.25, .4); fx("trap", 13.65, .4, .8); voice("barry-fuel", 13.0); fx("gasp", 13.7, .25, .8); fx("clock", 16.6, .5, .9)
    # off he goes
    voice("barry-stop", 17.5); fx("boing", 20.4, .6)
    song = f.rd("theme-a.mp3"); p = abs(song).max(1); a = max(0, np.flatnonzero(p > p.max() * .01)[0] - 1500); song = f.ends(song[a:np.flatnonzero(p > p.max() * .004)[-1] + 11025], .005, .3); song *= .16 / np.sqrt((song ** 2).mean()); put(song, S)
    fx("swipe", S, .5); fx("fall", S + .1, .25, 1.1)
    for k, t in enumerate([2.62, 2.96, 3.28, 3.74]): fx("swipe", S + t, .4)
    for t in (3.5, 3.84, 4.16): fx("splash", S + t, .28)
    for t in (4.72, 5.04, 5.46): fx("stamp", S + t, .4)
    fx("lc-biff", S + 6.5, .5, .7); fx("m-smash", S + 8.36, .5, .7); fx("splash", S + 8.98, .85)
    for t in (9.54, 10.14, 10.76, 11.28): fx("swipe", S + t, .35)
    for t in (12.98, 13.28, 13.58): fx("drum", S + t, .4, .4)
    fx("splash", S + 14.66, .9); fx("splash", S + 15.4, .3); fx("splash", S + 15.9, .3)
    for t in (16.42, 17.08, 17.36): fx("swipe", S + t, .35)
    fx("splash", S + 17.55, .9); fx("m-dunk", S + 17.72, .5, .8); fx("gasp", S + 17.9, .3); fx("splash", S + 18.7, .4)
    for t in (18.74, 19.24, 19.66, 20.06): fx("splash", S + t, .45)
    voice("barry-norefunds", S + 20.9, 1, .24); fx("hammer", S + 22.75, .7); fx("applause", S + 22.8, .7); fx("foghorn", S + 23.2, .35, 1.8); fx("splash", S + 23.95, .6)
    y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); f.save("cheapesttour", f.ends(y, .005, .5))
