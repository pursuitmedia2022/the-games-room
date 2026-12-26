# Mine's Bigger: "The Mighty Choir", the theme song Kevin picked 2026-12-26, and the background tune, his pick "Wrath of the Gods". The two films' soundtracks are in shortintros.py.
# usage: python3 minesbigger.py   -> site/audio/n-mightychoir, n-wrathofthegods
# The takes are in project files sounds/mines-bigger/raw/ (theme-b.npy = the trimmed song, back-*.npy = finished loops, no gap; pack.py made them all).
# The song: 76 beats a minute, a hush, a swell from 7 s, everybody in at 9.18 s, then a new line every bar (3.158 s).
import subprocess, numpy as np, finalreel as f
SR = f.SR; A = "../../site/audio/"
song = np.load("/mnt/project-files/sounds/mines-bigger/raw/theme-b.npy").astype("f8"); END = len(song) / f.SR; BAR = 240 / 76; IN = 9.18
bar = lambda n: IN + n * BAR
def rd(path): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
if __name__ == "__main__":
    f.save("mightychoir", song); f.save("wrathofthegods", np.load("/mnt/project-files/sounds/mines-bigger/raw/back-e.npy").astype("f8"))
