# The two games that had no tune under the play (Kevin 2026-12-26: "any games with no background music, please install"): Uphill Battle's
# Alpine trio "The Narrow Path" and Phony's masked ball waltz "Guess Who". usage: python3 quietgames.py   -> site/audio/n-mountainpath, n-guesswho. Prints the numbers music.js needs.
# The takes are project files sounds/mountain/raw/path-loop.mp3 and sounds/phony/raw/waltz-loop.mp3 (ElevenLabs flows E0GLKnpLUE4KJUX8BGZE and HGbzREP8n99AYLi9sowr).
import numpy as np, finalreel as f
from concurrent.futures import ProcessPoolExecutor
SR = f.SR; f.RAW = "/mnt/project-files/sounds/"
def loop(job):
    name, take = job; x = f.rd(take); s, e, d = f.seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
    e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum())) # line the waves up
    y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2)
    f.save(name, y); print(f"  cut {s / SR:.2f} to {e / SR:.2f} s of {len(x) / SR:.1f}, seam {d:.3f}")
if __name__ == "__main__":
    with ProcessPoolExecutor(2) as t: list(t.map(loop, (("mountainpath", "mountain/raw/path-loop.mp3"), ("guesswho", "phony/raw/waltz-loop.mp3"))))
