# Mine's Bigger: "The Mighty Choir", the theme song Kevin picked 2026-12-26, and the soundtracks of the two films (site/js/lib/pyramidfilm.js): the same song re-cut on its bars, with a few
# effects under it and no voices. The background tune is his pick "Wrath of the Gods". usage: python3 minesbigger.py   -> site/audio/n-mightychoir, n-wrathofthegods, n-goldencity (the intro), n-chosenone (the winner's)
# The takes are in project files sounds/mines-bigger/raw/ (theme-b.npy = the trimmed song, back-*.npy = finished loops, no gap; pack.py made them all).
# The song: 76 beats a minute, a hush, a swell from 7 s, everybody in at 9.18 s, then a new line every bar (3.158 s).
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"
song = np.load("/mnt/project-files/sounds/mines-bigger/raw/theme-b.npy").astype("f8"); END = len(song) / f.SR; BAR = 240 / 76; IN = 9.18
bar = lambda n: IN + n * BAR
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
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
if __name__ == "__main__":
    f.save("mightychoir", song); f.save("wrathofthegods", np.load("/mnt/project-files/sounds/mines-bigger/raw/back-e.npy").astype("f8"))
    song = song * .165 / np.sqrt((song ** 2).mean()) # the level track() expects
    track("goldencity", cut((0, bar(2)), (IN - 2 * BAR, IN), (bar(2), END)), ((15.4, "m-vault", .3), (24.9, "gallop", .3), (28.2, "trap", .25), (31.29, "m-smash", .4), (34.35, "boing", .2)))
    track("chosenone", cut((IN - 2 * BAR, bar(3)), (bar(4), END)), ((6.3, "applause", .2), (9.5, "trap", .25), (12.6, "trap", .25), (15.0, "m-smash", .4), (18.95, "applause", .16)))
