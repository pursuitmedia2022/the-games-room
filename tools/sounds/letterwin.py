# Take Me to Your Letter: the soundtrack of the winner's film "Learner Driver" (lib/letterwin.js), the Barn Dance from the bar before its chorus.   -> site/audio/n-learnerdriver
import numpy as np
import letter as l, finalreel as f
from letterintro import smp
SR = f.SR; T = 23.2; out = np.zeros((int(T * SR), 2)); BEAT = 60 / 132; BAR = 4 * BEAT; SONG = 3.6; CH = SONG + BAR; LOOP = CH + 2 * BAR; ROLL = LOOP + 2 * BAR; FALL = ROLL + 2 * BAR; CRASH = FALL + BAR; FROM = 9.28 # where that bar is in n-barndance
def put(x, t, g=1, a=0, b=None, fade=.05): x = f.ends(x[int(a * SR):None if b is None else int(b * SR)].copy(), .003, fade); i = int(t * SR); x = x[:len(out) - i]; out[i:i + len(x)] += x * g
if __name__ == "__main__":
    import subprocess
    song = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "../../site/audio/n-barndance.ogg", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")
    put(song / abs(song).max(), SONG, .62, FROM)
    for i in range(4): put(smp("chips"), .3 + i * .2, .16, 0, .25)          # the alien hops to the dunny
    put(smp("click"), 1.1, .5); put(smp("ly-strain"), 1.3, .5, 0, 1.9, .3)
    for i in range(4): put(smp("tick"), 1.95 + i * .13, .3, 0, .2)           # on tiptoe
    put(smp("boing"), 2.5, .5); put(smp("ly-arrive"), 2.95, .7, 0, 1.6, .4)
    for i in range(8): put(smp("m-smash" if i % 3 == 0 else "hammer" if i % 3 == 1 else "clash"), CH + (i + 1) * BEAT - .02, .26, 0, .6, .25)
    put(smp("ly-moo"), LOOP + .45, .75); put(smp("swipe"), LOOP + 1.3, .5); put(smp("swipe"), LOOP + 2.4, .5)
    for i in range(3): put(smp("boing"), ROLL + .3 + i * 2 * BEAT, .22, 0, .4, .2)
    put(smp("fall"), FALL, .5, 0, BAR, .1); put(smp("m-kaboom"), CRASH - .03, .55, 0, 1.6, .6); put(smp("boing"), CRASH + .75, .5)
    for i in range(7): put(smp("chips"), CRASH + .7 + i * BEAT / 2, .22, 0, .25)
    put(smp("ly-moo"), CRASH + 1.75, .3, 0, .9, .3); put(smp("applause"), CRASH + 2.4, .42, 0, 2.6, .9)
    f.save("learnerdriver", f.ends(np.tanh(out * 1.2), .005, .45))
