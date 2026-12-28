"""Dickie Velour's voice (Kevin 2026-12-28 picked number 2, the eccentric older Englishman): cuts the three ElevenLabs takes into one file per line.   python3 tools/bums/voice.py
Takes and where every word starts (words.json, heard by a free speech recogniser): project files concepts/crowd-game/rich-pickings/voice/ (voice id fGIZlgPQ75MMlvQ6WxgY, model eleven_v4). Recording again would
sound different, so use those. The words are in site/js/data/bumslines.js.   -> site/audio/s/dickie-<kind>-<n>.ogg|.m4a, site/js/data/bumsvoice.js"""
import json, pathlib, subprocess
import numpy as np
SRC = pathlib.Path("/mnt/project-files/concepts/crowd-game/rich-pickings/voice"); SITE = pathlib.Path(__file__).resolve().parents[2] / "site"; SR = 44100
# what is in each take, in order: the kind of line and how many words each one has
TAKES = {
    "1": [("hello", 7, 9, 16), ("again", 8, 6), ("one", 8, 10), ("two", 5, 10), ("right", 7, 6, 8, 5, 8, 11, 5, 7), ("big", 6, 7, 5)],
    "2": [("wrong", 8, 6, 5, 7, 7, 6, 8, 7, 9), ("slow", 6, 6, 4), ("nobody", 7, 10, 7), ("lead", 10, 10, 8), ("minus", 10, 6, 8)],
    "3": [("hurry", 5, 9, 6), ("double", 8), ("bell", 8), ("last", 7, 9), ("bet", 8), ("reveal", 7), ("win", 10, 8), ("draw", 7), ("tour", 13, 13, 16, 17, 14)],
}
def read(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").copy()
def level(x, db=-17):  # every line equally loud, with the peaks rounded off
    w = SR // 50; e = np.sqrt((x[:len(x) // w * w].reshape(-1, w) ** 2).mean(1)); x = x * (10 ** (db / 20) / np.sqrt((e[e > e.max() * .1] ** 2).mean()))
    return np.where(np.abs(x) > .6, np.sign(x) * (.6 + .32 * np.tanh((np.abs(x) - .6) / .32)), x)
words = json.loads((SRC / "words.json").read_text()); out = {}
for t, kinds in TAKES.items():
    x = read(SRC / f"take{t}.mp3"); w = words[t]; names = [(f"{k}-{i + 1}", n) for k, *ns in kinds for i, n in enumerate(ns)]; assert sum(n for _, n in names) == len(w), (t, sum(n for _, n in names), len(w))
    hop = SR // 100; e = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(1)); e = np.convolve(e, np.ones(5) / 5, "same"); cuts, k = [0.], 0
    for _, n in names[:-1]:  # between two lines: the quietest moment from the start of the last word to the start of the next
        k += n; a, b = int(w[k - 1][1] * 100) + 12, int(w[k][1] * 100) + 6; cuts.append((a + int(e[a:b].argmin())) / 100)
    cuts.append(len(x) / SR); k = 0
    for (name, n), a, b in zip(names, cuts, cuts[1:]):
        y = x[int(a * SR):int(b * SR)]; env = np.convolve(np.abs(y), np.ones(441) / 441, "same"); on = np.flatnonzero(env > env.max() * .02); y = level(y[max(0, on[0] - 1300):on[-1] + 3500]); f, g = SR // 100, SR // 20; y[:f] *= np.linspace(0, 1, f); y[-g:] *= np.linspace(1, 0, g)
        for ext, enc in (("ogg", ["-c:a", "libvorbis", "-q:a", "3"]), ("m4a", ["-c:a", "aac", "-b:a", "80k"])):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", *enc, "-map_metadata", "-1", f"{SITE}/audio/s/dickie-{name}.{ext}"], input=y.astype("f4").tobytes(), check=True)
        out[name] = round(len(y) / SR, 2); print(name, out[name], " ".join(q for q, _ in w[k:k + n])); k += n
(SITE / "js/data/bumsvoice.js").write_text("// Made by tools/bums/voice.py: how long each of Dickie's recordings is, in seconds.\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n")
