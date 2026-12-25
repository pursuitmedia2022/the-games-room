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
    # The homecoming (HOME_FILM in tlfilm.js): the end of the song, then silence, a wobble and a smash. phew and wobble are two ElevenLabs effects made for it
    out = np.zeros((int(17.4 * SR), 2)); song = f.ends(y[int(28.35 * SR):], .02, .05) * .16 / np.sqrt((y ** 2).mean())
    def put(z, at, g): a = int(at * SR); z = z[:len(out) - a]; out[a:a + len(z)] += z * g
    def fx(name, at, g=.6, cut=None): f.RAW = "../../site/audio/s/"; z = f.rd(name + ".ogg"); put(f.ends(z[:int(cut * SR)], .002, .1) if cut else z, at, g)
    put(song, 0, 1); f.RAW = RAW; wob, phew = f.rd("wobble.mp3"), f.rd("phew.mp3")
    fx("harp", 3.45, .4); fx("boom", 4.28, .5); fx("fall", 4.86, .7); fx("applause", 4.95, .55, 2.6)
    for at in (5.5, 6.0, 6.12, 6.46): fx("boing", at, .28)
    fx("glass", 6.55, .5); fx("ooh", 6.6, .3); fx("swipe", 8.0, .6); fx("laugh", 8.1, .3, 1.2)
    fx("gasp", 9.42, .6); put(wob[int(.18 * SR):], 9.8, 1.7); put(phew, 11.85, 7) # nobody breathes
    fx("tick", 14.35, .55); put(wob[int(.18 * SR):int(.7 * SR)], 14.85, 1.2); fx("m-smash", 15.33, .9); fx("glass", 15.35, .7); fx("dun", 15.75, .75, 1.6)
    z = np.tanh(out / abs(out).max() * 1.5); f.save("timelinehome", f.ends(z, .01, .4))
