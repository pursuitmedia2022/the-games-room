# Take Me to Your Letter: the soundtrack of the intro film "Group Photo" (12 s, no words). usage: python3 letterintro.py   -> site/audio/n-groupphoto
import subprocess, numpy as np
import letter as l, finalreel as f
SR = f.SR; S = "../../site/audio/s/"; T = 12; out = np.zeros((T * SR, 2))
def smp(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{S}{n}.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
def put(x, t, g=1, a=0, b=None, fade=.05): x = f.ends(x[int(a * SR):None if b is None else int(b * SR)].copy(), .003, fade); i = int(t * SR); x = x[:len(out) - i]; out[i:i + len(x)] += x * g
if __name__ == "__main__":
    tune = l.rd("music.mp3"); tune /= abs(tune).max()
    put(tune, 0, .34, 0, 5.85, .12)            # the tune stops dead when he notices he's on his own
    put(tune, 7.35, .5, 3.17, 3.17 + 4.65, .8) # and comes back with a bang when the saucer tips over
    for t in (1.75, 3.0, 4.05, 4.95, 5.7, 9.0): put(smp("snap"), t - .02, .75)
    for t in (2.05, 3.22, 4.2, 5.1): put(smp("ly-beam"), t, .55, 0, .85, .3)
    for i in range(6): put(smp("chips"), .3 + i * .1, .1, 0, .3)
    put(smp("ly-arrive"), 5.85, .75, 0, 1.6, .4)
    put(smp("m-smash"), 7.78, .4, 0, .8, .3)
    for i in range(5): put(smp("boing"), 8.05 + i * .13 + .55, .42, 0, .5, .2); put(smp("swipe"), 8.05 + i * .13, .5)
    put(smp("applause"), 9.1, .3, 0, 2.6, .8); f.save("groupphoto", f.ends(np.tanh(out * 1.2), .005, .35))
