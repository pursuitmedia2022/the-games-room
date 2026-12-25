# Timeline: Kevin's picks (2026-12-25). Theme C "Back to Today" and background 2 "Inside the Clock" become app files.
# The takes are in project files sounds/timeline/raw/ (back-b.npy = the finished loop he heard, no gap). usage: python3 timeline.py   -> site/audio/n-backtotoday, n-insidetheclock. Prints the numbers music.js needs.
import numpy as np, finalreel as f
f.RAW = RAW = "/mnt/project-files/sounds/timeline/raw/"
x = f.rd("theme-c.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); a, b = max(0, v[0] - 400), v[-1] + 800
f.save("backtotoday", f.ends(x[a:b], .005, .3))
f.save("insidetheclock", np.load(RAW + "back-b.npy").astype("f8"))
# The intro film's cut (site/js/lib/tlfilm.js): eight bars out of the middle, so the verse runs straight into "Ten sixty-six"
if __name__ == "__main__":
    t = f.ends(x[a:b], .005, .3); SR = f.SR; p, m = int(18.9 * SR), t.mean(1); w = int(.6 * SR) # the join, and the 32 beats (15.74 s) after it that sound most like it
    q = max(range(int(15.55 * SR), int(15.95 * SR), 2), key=lambda k: float((m[p - w:p + w] * m[p + k - w:p + k + w]).sum()) / float(np.sqrt((m[p + k - w:p + k + w] ** 2).sum())))
    n = 900; r = np.linspace(0, np.pi / 2, n)[:, None]; y = np.concatenate([t[:p - n], t[p - n:p] * np.cos(r) + t[p + q - n:p + q] * np.sin(r), t[p + q:]])
    print("cut out", "%.4f" % (q / SR)); f.save("backtotodaycut", y)
