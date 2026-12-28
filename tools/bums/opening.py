"""Rich Pickings' opening: the announcer mixed over the theme, and the theme alone for the end page.
   python3 tools/bums/opening.py   (takes: project files concepts/crowd-game/rich-pickings/opening/ theme.mp3, ann.mp3)"""
import subprocess, numpy as np
D, SR = "/mnt/project-files/concepts/crowd-game/rich-pickings/opening/", 48000
def rd(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", D + n, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).copy()
def save(name, x):
    for e, c in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", *c, f"site/audio/n-{name}.{e}"], input=x.astype("f4").tobytes(), check=True)
t = lambda s: int(s * SR)
m, v = rd("theme.mp3"), rd("ann.mp3")
fan = m[:t(3.35)].copy(); fan[-t(.5):] *= np.linspace(1, 0, t(.5))[:, None]
mono = abs(m[t(5.5):t(8)]).max(1); go = t(5.5) + int(np.argmax(mono > .06)) - 200; groove = m[go:t(38.6)]
theme = np.concatenate([fan, groove]); theme *= .8 / abs(theme).max()
# [from, to] in the announcer's take, and when it is said
SAY = [(.2, 6.05, 1.5), (7.08, 10.95, 7.6), (11.85, 13.8, 11.75), (14.75, 21.25, 24.4), (21.8, 25.04, 31.0)]
SHIFT = 34.4 - (t(3.35) + t(36.75) - go) / SR  # the music waits a moment after the fanfare, so its last hit lands on his name
music = np.concatenate([fan, np.zeros((max(0, t(SHIFT)), 2), "f4"), groove]) * (.8 / max(abs(fan).max(), abs(groove).max()))
n = max(len(music), t(36)); out = np.zeros((n, 2)); out[:len(music)] = music; duck = np.ones(n); voice = np.zeros((n, 2))
for a, b, at in SAY:
    x = v[t(a):t(b)].copy(); f = t(.03); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; x *= .75 / abs(x).max(); voice[t(at):t(at) + len(x)] += x[:n - t(at)]; duck[max(0, t(at) - t(.1)):t(at) + len(x)] = .3
k = t(.12); duck = np.convolve(duck, np.ones(k) / k, "same")
mix = np.tanh((out * duck[:, None] * .8 + voice * 1.15) * 1.05) * .92
save("richtheme", theme); save("richopening", mix); print("theme", len(theme) / SR, "opening", len(mix) / SR, "groove at", go / SR, "shift", SHIFT)
