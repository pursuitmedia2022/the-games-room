# LAST CARD!'s winner's film (the intro is in shortintros.py) (site/js/lib/lcfilm.js): it is one soundtrack with the voices, the sound effects and Brand New Cape in it.
# usage: python3 lastcardfilm.py   -> site/audio/n-goldencape. Prints the lengths music.js needs.
# V and FROM are the same as in lcfilm.js. The takes are ElevenLabs voices in project files sounds/last-card/raw/: the Smug One = Lord Alistair,
# the storyteller = Chuck Fresh, the two heroes = Molly Cool and Dr. Quibble. Each file holds that voice's lines one after the other.
import subprocess, numpy as np, finalreel as f
SR, V, FROM = f.SR, 5.2, 16.3; f.RAW = RAW = "/mnt/project-files/sounds/last-card/raw/"
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
VOICES = {n: rd(f"{RAW}voice-{n}.mp3") for n in ("smug", "narrator", "hero-a", "hero-b")}
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.4, cut=None): x = rd(f"../../site/audio/s/{name}.ogg"); s.put(f.ends(x[:int(cut * SR)], .002, .12) if cut else x, t, g)
    def voice(s, name, a, b, t, loud=.2): x = f.ends(VOICES[name][int(a * SR):int(b * SR)], .01, .06); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .5))
song = f.rd("theme-c.mp3"); song *= .16 / np.sqrt((song ** 2).mean()); BOOMS = [(24.72, "lc-kaboom"), (25.38, "lc-pow"), (25.82, "splash"), (26.2, "splat")]

L = V + 17.3; m = Mix(V + 23.8) # the golden cape
m.fx("lc-swap", .85, .4, 1.2); m.voice("narrator", 6.45, 9.3, .3); m.voice("narrator", 9.9, 12.0, 3.2)
m.put(f.ends(song[int(FROM * SR):], .02, .1), V); m.fx("lc-pow", V + .15, .3, .8); m.fx("lc-swap", V + 4.3, .25, 1.2)
for t, n in BOOMS: m.fx(n, V + t - FROM, .35, .9)
m.fx("lc-biff", V + 27.3 - FROM, .5); m.fx("slide", V + 27.5 - FROM, .25, .8); m.fx("applause", V + 12.8, .3, 3.0)
m.voice("hero-a", 3.0, 4.3, L + .35); m.voice("hero-b", 2.7, 3.35, L + 1.8, .24); m.voice("smug", 8.3, 10.1, L + 3.0); m.fx("snap", L + 5.03, .5, .4); m.fx("fall", L + 5.1, .4); m.fx("splat", L + 5.62, .5)
m.done("goldencape")
