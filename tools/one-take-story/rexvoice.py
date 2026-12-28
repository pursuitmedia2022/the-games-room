"""Rex Sparkle's voice (Kevin 2026-12-28 picked the Aussie one): cuts the ElevenLabs takes into one file per line, mixes the sound of his six cut scenes,
and writes how long each line is and how loud it is every .06 s, which moves his mouth.   python3 tools/one-take-story/rexvoice.py [lines] [scenes]
Takes, words and cutting places: project files concepts/one-take/rex-voice/ (voice id dTTQQlu9wWFuo2r1iFaQ, model eleven_v4). Recording again would sound different, so use those.
  -> site/audio/s/rex-<kind>-<n>.ogg|.m4a, site/audio/n-rex<scene>.ogg|.m4a, site/js/data/rexvoice.js"""
import json, pathlib, subprocess, sys
import numpy as np

SRC = pathlib.Path("/mnt/project-files/concepts/one-take/rex-voice"); SITE = pathlib.Path(__file__).resolve().parents[2] / "site"; SR = 44100
JS = SITE / "js/data/rexvoice.js"
LEAD = 1.1  # a scene plays this long before he speaks

def read(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").copy()
def write(x, name, kbps):
    for ext, a in (("ogg", ["-c:a", "libvorbis", "-q:a", "3"]), ("m4a", ["-c:a", "aac", "-b:a", kbps])):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", *a, "-map_metadata", "-1", f"{SITE}/audio/{name}.{ext}"], input=x.astype("f4").tobytes(), check=True)
def level(x, db=-17):  # everything he says is as loud as everything else, with the peaks rounded off
    w = SR // 50; e = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); x = x * (10 ** (db / 20) / np.sqrt((e[e > e.max() * .1] ** 2).mean()))
    return np.where(np.abs(x) > .6, np.sign(x) * (.6 + .32 * np.tanh((np.abs(x) - .6) / .32)), x)
def fade(x, i=.02, o=.05): a, b = int(i * SR), int(o * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def loud(x):
    w = int(.06 * SR); e = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); p = np.sort(e)[int(len(e) * .9)]
    return "".join(str(min(9, int(v / p * 8))) for v in e)

data = json.loads(JS.read_text().split("export default ")[1].rstrip(";\n")) if JS.exists() else {"lines": {}, "scenes": {}}
want = sys.argv[1:] or ["lines", "scenes"]
if "lines" in want:
    for take, cuts in json.loads((SRC / "cuts.json").read_text()).items():
        x = read(SRC / f"take{take}.mp3")
        for name, (a, b) in cuts.items():
            y = fade(level(x[int(a * SR):int(b * SR)])); write(y, f"s/rex-{name}", "80k"); data["lines"][name] = [round(len(y) / SR, 2), loud(y)]

# The scenes: where each phrase starts in the recording (the last number is where he stops), how long the picture goes on after it, and the other sounds: (sound, when, how loud).
# m = the phrases, counted from the start of the scene.
CUTS = dict(dressing=[5.55, 6.94, 9.54, 11.62, 12.2, 13.5, 14.8], pit=[15.7, 17.1, 18.58, 19.6, 21.5, 23.65], roof=[24.5, 26.56, 27.6, 29.05], sky=[29.85, 31.38, 32.72, 33.78, 35.2], opera=[35.95, 38.12, 39.46, 40.92, 42.38, 43.66, 45.16, 46.4], rain=[46.8, 47.76, 49.64, 51.6])
TAIL = dict(dressing=2.4, pit=2.4, roof=2.6, sky=2.6, opera=2.9, rain=3.1)
LAUGH = "audience"
MIX = {
    "dressing": lambda m, end: [("boing", m[6] + .85, .5), (LAUGH, m[6] + .95, .5)],
    "pit": lambda m, end: [("boing", m[5] + 1.0, .5), (LAUGH, m[5] + 1.05, .5)],
    "roof": lambda m, end: [("wind", 0, .4), (LAUGH, m[3] + .5, .45)],
    "sky": lambda m, end: [("wind", 0, .22), ("snap", m[2] + .02, .7), ("fall", m[4] + .5, .7), ("boom", m[4] + 1.72, .16), (LAUGH, m[4] + 1.3, .45)],
    "opera": lambda m, end: [("trapdoor", m[6] - .05, .8), ("fall", m[6] + 1.5, .5), (LAUGH, m[6] + 1.5, .55)],
    "rain": lambda m, end: [("rain", 0, .16), ("splash", m[3] + .3, .8), (LAUGH, m[3] + 1.0, .5)],
}
if "scenes" in want:
    take = read(SRC / "scenes.mp3")
    for s, c in CUTS.items():
        y = fade(level(take[int(c[0] * SR):int(c[-1] * SR)])); m = [round(q - c[0], 2) for q in c]; end = LEAD + m[-1] + TAIL[s]
        out = np.zeros(int(end * SR), "f4"); at = int(LEAD * SR); out[at:at + len(y)] += y[:len(out) - at]
        for f, t, v in MIX[s]([q + LEAD for q in m], end):
            n = read(SRC / f"{f}.mp3" if f in ("wind", LAUGH) else SITE / f"audio/s/{f}.ogg")
            if f in ("wind", "rain"): n = np.resize(n, len(out)); n = fade(n * v, .4, 1.2)
            else: n = n * v
            i = int(t * SR); n = n[:len(out) - i]; out[i:i + len(n)] += n
        out = fade(np.clip(out, -.98, .98), .02, .35); write(out, f"n-rex{s}", "96k"); data["scenes"][s] = {"m": m, "tail": TAIL[s], "e": loud(y)}; print(s, round(len(out) / SR, 2), "peak", round(float(np.abs(out).max()), 2))
JS.write_text("// Made by tools/one-take-story/rexvoice.py. lines: how long each of Rex's recordings is, and how loud it is every .06 s (0 to 9), which moves his mouth.\n// scenes: his six cut scenes: when each phrase starts (the last one is where he stops), how long the picture goes on, and the loudness again.\nexport default " + json.dumps(data, separators=(",", ":")) + ";\n")
print(len(data["lines"]), "lines")
