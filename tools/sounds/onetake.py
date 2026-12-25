# One Take: Live at Eight music options -> project files sounds/one-take/ (4 sung themes, 4 loops, page index.html there)
# Takes are project files sounds/full/<id>.mp3, listed in sounds/takes8.json. usage: python3 onetake.py
import json, os, re, subprocess, numpy as np
S = "/mnt/project-files/sounds/"; O = S + "one-take/"; SR = 44100
THEME = ["yK9vWjPsG1DfeBpmNF5f", "JQyXpDJMmCeea8JP8JsG", "ibMWnx5TyTqlBgWgUEne", "t7MpAQlyBJYd13NxqqVn"]
BACK = ["IVQcRiKB7nzlrsPxgJmD", "7MbyRzsY1V8AiYsu0sAF", "JoTEZqHeSfdk7vmiWbYt", "a9PVUwZrDVDyuyTpaloU"]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "build.py")).read()
exec(src[src.index("def feats"):src.index("def tune")])  # feats and seam: the loop finder
rd = lambda g: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S + "full/" + g + ".mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def wr(x, f):
    x = x * (.12 / np.sqrt((x ** 2).mean())); x = np.where(abs(x) > .8, np.sign(x) * (.8 + .19 * np.tanh((abs(x) - .8) / .19)), x)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "160k", f], input=x.astype("f4").tobytes(), check=True)
def loop(x):
    s, e, d = seam(x); A, B = x[s - 6000:s + 6000].mean(1), x[e - 6000:e + 6000].mean(1)
    e += max(range(-1300, 1300, 4), key=lambda q: float((A[3000:9000] * B[3000 + q:9000 + q]).sum()))
    y = x[s:e].copy(); n = 11025; r = np.linspace(0, 1, n)[:, None]; y[-n:] = y[-n:] * np.cos(r * np.pi / 2) + x[s - n:s] * np.sin(r * np.pi / 2)
    return y, d
if __name__ == "__main__":
    for l, g in zip("ABCD", THEME):
        x = rd(g); v = np.flatnonzero(abs(x).max(1) > .01); x = x[max(0, v[0] - 400):v[-1] + 400].copy()
        t = np.sqrt((x[-SR * 2:] ** 2).mean(1).reshape(-1, 8820).mean(1)); x[-6000:] *= np.linspace(1, 0, 6000)[:, None]
        wr(x, f"{O}theme-{l}.mp3"); print("theme", l, "%.1fs" % (len(x) / SR), "last 2s", (t * 100).round().astype(int).tolist(), flush=True)
    for l, g in zip("ABCD", BACK):
        y, d = loop(rd(g)); wr(np.concatenate([y, y]), f"{O}back-{l}.mp3"); np.save(f"{O}raw/loop-{l}.npy", y.astype("f4")); print("back", l, "loop %.2fs score %.3f" % (len(y) / SR, d), flush=True)
    json.dump({"theme": THEME, "back": BACK}, open(S + "takes8.json", "w"), indent=1)
