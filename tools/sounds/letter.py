# Take Me to Your Letter: the voices and noises of the beam-ups, and the background tune "Crop Circle Hoedown". The intro's soundtrack is in shortintros.py.
# usage: python3 letter.py   -> site/audio/s/ly-*, site/audio/n-cropcircle      Takes: project files sounds/letter/raw/
import subprocess, sys, numpy as np
ONLY = sys.argv[1:]
import finalreel as f  # (it empties sys.argv)
SR = f.SR; RAW = "/mnt/project-files/sounds/letter/raw/"; SITE = "../../site/audio/"
def rd(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", RAW + n, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def effect(n, peak=.62):
    x = rd(n + ".mp3"); v = np.flatnonzero(abs(x).max(1) > .012); x = x[max(0, v[0] - 200):v[-1] + 2500]; x = np.tanh(x / abs(x).max() * 1.4); x *= min(peak / abs(x).max(), .11 / np.sqrt((x ** 2).mean())); x = f.ends(x, .004, .06); print(n, round(len(x) / SR, 2))
    for e, c in (("ogg", ["-c:a", "libvorbis", "-q:a", "3"]), ("m4a", ["-c:a", "aac", "-b:a", "96k"])): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", *c, f"{SITE}s/ly-{n}.{e}"], input=x.astype("f4").tobytes(), check=True)
if __name__ == "__main__":
    for n in ONLY or ["arrive", "beam", "moo", "strain", "oven", "uber", "dunny", "cowover", "lunch", "taste", "eww"]: effect(n)
    if not ONLY:
        x = rd("music.mp3"); m = x.mean(1); B = 1024; E = np.array([np.sqrt((m[i:i + B] ** 2).mean()) for i in range(0, len(m) - B, B // 2)]); hop = B // 2 / SR; L = int(4 / hop); E = np.maximum(0, np.diff(E, prepend=0)); best = (-1,)
        for s in range(int(.5 / hop), int(9 / hop), 2):   # two places four seconds apart in feel: the same beat pattern before and after
            a = E[s:s + L] - E[s:s + L].mean()
            for e in range(int(28 / hop), len(E) - L - int(1.5 / hop)):
                b = E[e:e + L] - E[e:e + L].mean(); c = float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9)); best = max(best, (c, s, e))
        c, s, e = best; s = int(s * hop * SR); e = int(e * hop * SR); A = m[s:s + SR]; q = max(range(-700, 700), key=lambda q: float((A * m[e + q:e + q + SR]).sum())); e += q
        y = x[s:e].copy(); n = 6000; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2); print("loop", round(c, 3), s / SR, e / SR); f.save("cropcircle", y)
