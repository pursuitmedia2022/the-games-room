# Close Call's intro film "Star Wanted" (site/js/lib/ccfilm.js): one soundtrack with the story, the sound effects and the theme song in it.
# usage: python3 cannonfilm.py   -> site/audio/n-starwanted. Prints the length music.js needs. S is when the song starts, the same S as in ccfilm.js.
import subprocess, numpy as np, finalreel as f
SR, S, END = f.SR, 15.6, 40.4; f.RAW = "/mnt/project-files/sounds/cannonballs/raw/"
out = np.zeros((int(END * SR), 2))
def put(x, t, g=1.):
    a = int(t * SR); x = x[:max(0, len(out) - a)]; out[a:a + len(x)] += x * g
def fx(name, t, g=.6, cut=None):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"../../site/audio/s/{name}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
    put(f.ends(x[:int(cut * SR)], .002, .12) if cut else x, t, g)
def low(x, hz):  # a tune heard from a long way off
    X = np.fft.rfft(x, axis=0); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (q / hz) ** 6)[:, None], len(x), axis=0)
song = f.rd("theme-a2.mp3"); v = np.flatnonzero(abs(song).max(1) > .01); song = f.ends(song[max(0, v[0] - 400):v[-1] + 800], .005, .3); song *= .16 / np.sqrt((song ** 2).mean())
back = np.load(f.RAW + "back-d.npy").astype("f8"); back *= .13 / np.sqrt((back ** 2).mean()); at = lambda a, b: back[int(a * SR):int(b * SR)]
if __name__ == "__main__":
    # Tuesday: the band plays, then the bang stops it dead
    put(f.ends(at(0, 2.95), .02, .04) * 1.2, 0); fx("applause", .15, .3); fx("boing", 1.0, .5); fx("burn", 1.5, 1.6, 1.4)
    fx("cannon", 2.9, 1.3); fx("boom", 2.9, 1.2); fx("lc-kaboom", 2.9, .6); fx("glass", 3.2, .3); fx("m-smash", 3.18, .4, 1.2); fx("applause", 3.4, 1.1)
    # Wednesday to Friday: the same tune, far away
    put(f.ends(low(at(3, 9.6), 900), .3, .6) * .75, 5.0); fx("bell", 5.05, .4); fx("bell", 7.05, .4); fx("m-rocket", 7.1, .28, 1.9); fx("bell", 9.05, .4)
    fx("slide", 9.55, .35); fx("envelope", 10.05, .8); fx("awww", 10.9, .45)
    # Saturday: the poster goes up
    put(f.ends(at(9.6, 13.2), .25, .3) * .7, 11.95); fx("hammer", 12.3, .7); fx("hammer", 12.62, .7); fx("stamp", 13.1, 1.2); fx("stamp", 13.65, 1.2); fx("stamp", 14.2, 1.4); fx("ooh", 14.35, .4, 1.2)
    # the song
    put(song, S)
    fx("burn", S + .4, 1.1); fx("burn", S + 2.2, 1.1); fx("boing", S + 7.75, .4)
    fx("slide", S + 9.45, .4); fx("slide", S + 10.75, .4)
    for i in range(3): fx("cannon", S + 11.9 + i * .06, .5)
    fx("incoming", S + 14.0, .22, .9); fx("splash", S + 14.95, .7); fx("splash", S + 15.4, .5); fx("splash", S + 16.05, .7); fx("clash", S + 16.95, .5); fx("incoming", S + 17.3, .3, 1.25); fx("cup", S + 18.5, .6); fx("splash", S + 18.5, .55)
    fx("incoming", S + 18.8, .5, .85); fx("m-kaboom", S + 19.6, .5); fx("splash", S + 19.6, .8); fx("glass", S + 19.62, .4); fx("gasp", S + 19.95, .45); put(f.ends(at(0, 4.2), .5, .9) * .9, 36.2); fx("applause", S + 21.9, .9); fx("drum", S + 22.75, .5)
    y = np.tanh(out / max(1e-9, abs(out).max()) * 1.6); y = f.ends(y, .005, .5); f.save("starwanted", y)
