# Never Have I Ever's winner's film (site/js/lib/ldfilm.js): one soundtrack, with the voice, the effects and the whole of Come On Down (theme-b) in it.
# usage: python3 liftdownfilm.py   -> site/audio/n-goldengrape. Prints the length music.js needs. (The intro's soundtrack is in shortintros.py.)
# The song starts at S.
# The takes are in project files sounds/never-have-i-ever/raw/film/ (ElevenLabs: the devil = Devin, a few notes lower).
import subprocess, numpy as np, finalreel as f
SR, S = f.SR, 4.9; RAW = "/mnt/project-files/sounds/never-have-i-ever/raw/"; A = "../../site/audio/"
def rd(path, *af): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, *af, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
cut = lambda x, a, b, i=.01, o=.05: f.ends(x[int(a * SR):int(b * SR)], i, o)
class Mix:
    def __init__(s, length): s.out = np.zeros((int(length * SR), 2))
    def put(s, x, t, g=1.): a = int(t * SR); x = x[:max(0, len(s.out) - a)]; s.out[a:a + len(x)] += x * g
    def fx(s, name, t, g=.5, long=None): x = rd(f"{A}s/{name}.ogg"); s.put(f.ends(x[:int(long * SR)], .002, .12) if long else x, t, g)
    def voice(s, x, a, b, t, loud=.2): x = cut(x, max(0, a - .04), b + .1); e = abs(x).max(1); x = x * loud / np.sqrt((x[e > e.max() * .08] ** 2).mean()); s.put(np.tanh(x * 1.2) / 1.2, t)
    def done(s, name): y = np.tanh(s.out / max(1e-9, abs(s.out).max()) * 1.6); f.save(name, f.ends(y, .005, .3))

v = lambda n, *af: rd(RAW + f"film/{n}.mp3", *af); NICK = v("devil-win", "-af", "rubberband=pitch=0.87")
song = rd(RAW + "theme-b.mp3"); song *= .17 / np.sqrt((song[:int(29 * SR)] ** 2).mean())

# the winner's film: one line from Old Nick, the song, and a burp
m = Mix(37.6); m.fx("bell", .05, .35); m.fx("drum", .4, .16); m.fx("drum", 2.55, .2); m.voice(NICK, .08, 4.36, .4, .24); m.put(song, S)
m.fx("cage", S + .75, .3, .9); m.fx("crowd", S + 1.0, .14, 3); m.fx("applause", S + 2.3, .12, 1.6); m.fx("harp", S + 8.45, .2, 2.6); m.fx("trapdoor", S + 11.45, .3, .8); m.fx("slide", S + 11.7, .35); m.fx("bulbs", S + 13.0, .2)
m.fx("crowd", S + 25.8, .13, 3); m.fx("applause", S + 28.0, .16, 1.5); m.fx("g-munch", S + 29.75, .4); m.fx("g-burp", S + 31.7, .55)
m.done("goldengrape")
