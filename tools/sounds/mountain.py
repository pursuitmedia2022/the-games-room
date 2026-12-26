# Get Off My Mountain!: the yodelling song Kevin picked 2026-12-26 ("Yep. Better. Love it") and the soundtracks of the two films (site/js/lib/goatfilm.js): the same song re-cut on its bars, with a few
# effects under it and no voices. usage: python3 mountain.py   -> site/audio/n-offmymountain, n-turnitup (the intro), n-goatrodeo (the winner's)
# The song is project files sounds/mountain/raw/theme-c.npy (packc.py made it): 130 beats a minute, solo yodel from 0.15 s, "Boom!" at 8.9 s, and the chorus is three lines from 9.38 s.
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"; BAR = 240 / 130.0108; C = 9.384 # where the crowd comes in
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = np.load("/mnt/project-files/sounds/mountain/raw/theme-c.npy").astype("f8"); f.save("offmymountain", f.ends(song, .002, .2)); song *= .165 / np.sqrt((song ** 2).mean())
bar = lambda n: C + n * BAR # bar 0 is the crowd's first, -5 the first yodel
def cut(*parts): # pieces of the song (from, to in seconds), joined with a very short fade
    m = int(.015 * SR); out = None
    for a, b in parts:
        p = song[max(0, int(a * SR) - (m if out is not None else 0)):int(b * SR)].copy()
        if out is None: out = p
        else: r = np.linspace(0, 1, m)[:, None]; out[-m:] = out[-m:] * np.cos(r * np.pi / 2) + p[:m] * np.sin(r * np.pi / 2); out = np.concatenate([out, p[m:]])
    return out
def track(name, music, effects):
    out = music.copy()
    for t, n, g in effects: x = f.ends(rd(f"{A}s/{n}.ogg")[:int(2.6 * SR)], .002, .3) * g; a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
    y = np.tanh(out / abs(out).max() * 1.6); f.save(name, f.ends(y, .002, .3))
END = len(song) / SR
if __name__ == "__main__":
    track("turnitup", cut((0, bar(2)), (bar(2), bar(4)), (bar(0), bar(2)), (bar(4), END)), ((8.9, "m-kaboom", .5), (9.0, "fall", .22), (22.0, "m-smash", .35), (24.9, "m-smash", .3)))
    track("goatrodeo", cut((bar(0), bar(4)), (bar(-5), bar(0)), (bar(4), END)), ((0, "gallop", .3), (1.35, "boing", .3), (4.0, "gallop", .22), (7.3, "m-rocket", .25), (15.0, "fall", .3), (16.12, "m-kaboom", .5), (16.7, "applause", .16), (21.6, "m-smash", .3)))
