# The two films of Seven's Up (id "craps"; site/js/lib/vlfilm.js), each as one soundtrack: He's Gonna Blow and a few effects under it. No voices: Kevin wants these films to go straight into the song.
# usage: python3 volcanofilm.py   -> site/audio/n-beachparty (the whole song), n-volcanoexpress (the winner's: chorus, guitar twice, then "grab your coconuts" to the end). The song is 168 beats a minute, so a bar is 10/7 of a second.
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"; BAR = 10 / 7
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
song = np.load("/mnt/project-files/sounds/craps/raw/theme-b.npy").astype("f8"); song *= .165 / np.sqrt((song ** 2).mean())
def cut(*bars, end=None): # pieces of the song, in bars, joined on the beat with a very short fade
    m = int(.012 * SR); out = None
    for i, (a, b) in enumerate(bars):
        p = song[max(0, int(a * BAR * SR) - (m if out is not None else 0)):int(b * BAR * SR) if b else int(end * SR)].copy()
        if out is None: out = p
        else:
            if a == 0: p = np.concatenate([np.zeros((m, 2)), p]) # the song's own start has nothing before it
            r = np.linspace(0, 1, m)[:, None]; out[-m:] = out[-m:] * np.cos(r * np.pi / 2) + p[:m] * np.sin(r * np.pi / 2); out = np.concatenate([out, p[m:]])
    return out
def track(name, music, effects):
    out = music.copy()
    for t, n, g in effects: x = f.ends(rd(f"{A}s/{n}.ogg")[:int(2.2 * SR)], .002, .2) * g; a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x
    y = np.tanh(out / abs(out).max() * 1.6); f.save(name, f.ends(y, .002, .4))
track("beachparty", cut((0, None), end=29.6), ((9.3, "dice", .3), (10.58, "boing", .25), (18.2, "m-smash", .3), (20.05, "splash", .3), (24.82, "g-erupt", .4), (24.82, "m-kaboom", .3), (26.43, "m-smash", .4)))
track("volcanoexpress", cut((10, 18), (0, 2), (0, 2), (14, None), end=29.6), ((3.93, "m-smash", .3), (4.95, "g-erupt", .35), (4.95, "m-rocket", .4), (10.55, "m-rocket", .3), (21.97, "boing", .5), (22.2, "applause", .15), (24.29, "m-smash", .35)))
