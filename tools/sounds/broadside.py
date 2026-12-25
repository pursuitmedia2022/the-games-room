# Broadside sound options: 5 theme songs, 5 backing tunes, 4 mumble styles for 4 captains -> project files sounds/listen6/ and sounds/takes5.json
# The takes come from /tmp/el/full or project files sounds/full. usage: python3 broadside.py
import json, os, subprocess, base64, shutil, numpy as np
S = "/mnt/project-files/sounds/"; O = S + "listen6/"; SR = 44100; os.makedirs(O, exist_ok=True)
THEME = ["HFca5cvA0v8qfqtEOmwp", "K3NVTZCICA1WqHxlfMq4", "XzKLbmD8fexw8MQmDEI0", "64iitnqaIBlvf0ikocoS", "2HoeDtXCRneLZN2NF4BS"]
BACK = ["OtbO2n8rQlNf3TJ85YAl", "q4zbLYb2ZKIV7bemqT8U", "dbsvKMJSWrTtjUU1aEWf", "tgtgi72LtFYy4DVEytGr", "W6iC5Fp4V46JBvLsXqCZ"]
CAPS = ["pirate", "british", "french", "dutch"]
TALK = {"nonsense": ["QtgLiBB92hReOpa9RpJ1", "vg9drtMOQDhu5t7lzWNV", "A8hxIOvGrwf9bR91UE2u", "23TL7hcZwgMqNn6fFyVg"],
        "hum": ["rPAxY7uDrWEY55Mh8uiw", "fVz4yyFpUual7F4rSvxn", "X3ByPTYGa7pPDcBTRaKZ", "FOgNTyJtc8Ky3nND75v6"],
        "band": ["8rTlKYWLG16kjb0kemWH", "zpO0hTASpuRh7EqNkq8H", "J2vpebgq15ILzdOMR6M3", "hRINWcehUpMwH1LF2khi"]}
def src(g):
    for d in ("/tmp/el/full/", S + "full/"):
        if os.path.exists(d + g + ".mp3"): return d + g + ".mp3"
    raise SystemExit("missing " + g)
rd = lambda g, ch: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src(g), "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, ch).astype("f8")
def enc(x, rate): return base64.b64encode(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[1]), "-i", "-", "-b:a", rate, "-f", "mp3", "-"], input=x.astype("f4").tobytes(), capture_output=True, check=True).stdout).decode()
def talk(g):
    """A take with its pauses squeezed to a breath, and where each burst starts (seconds)."""
    x = rd(g, 1)[:, 0]; n = 441; e = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, "same")
    on = e > np.percentile(e, 97) * .11; runs = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            if runs and i - runs[-1][1] < 5: runs[-1][1] = j
            else: runs.append([i, j])
            i = j
        else: i += 1
    out = []; at = []; t = 0
    for a, b in runs:
        if b - a < 4: continue
        p = x[max(0, a * n - 300):b * n + 700].copy(); k = 260; p[:k] *= np.linspace(0, 1, k); p[-k:] *= np.linspace(1, 0, k)
        r = np.sqrt((p ** 2).mean()); p *= min(3, max(.5, .11 / r)) ** .8  # even out loud and quiet bursts a little
        at.append(round(t / SR, 3)); out += [p, np.zeros(int(SR * .05))]; t += len(p) + len(out[-1])
    y = np.concatenate(out); y *= .1 / np.sqrt((y ** 2).mean()); y = np.tanh(y * 1.1) / 1.1
    # syllables: the peaks of a smoothed envelope, for the tiny voice
    m = np.sqrt((y[:len(y) // 220 * 220].reshape(-1, 220) ** 2).mean(1)); m = np.convolve(m, np.hanning(13) / np.hanning(13).sum(), "same")
    syl = [round(i * 220 / SR, 3) for i in range(3, len(m) - 26) if m[i] == m[max(0, i - 9):i + 10].max() and m[i] > .06]
    return y, at, syl
out = {}
if __name__ == "__main__":
    for key, ids in (("theme", THEME), ("back", BACK)):
        for n, g in enumerate(ids):
            x = rd(g, 2); v = np.flatnonzero(abs(x).max(1) > .01); x = x[max(0, v[0] - 400):v[-1] + 400]
            r = np.sqrt((x ** 2).mean()); x *= .12 / r; pk = abs(x).max(); x = np.where(abs(x) > .8, np.sign(x) * (.8 + .19 * np.tanh((abs(x) - .8) / .19)), x)
            x[-2000:] *= np.linspace(1, 0, 2000)[:, None]; print(key, "ABCDE"[n], g, "%.1fs peak %.2f" % (len(x) / SR, pk))
            json.dump({"mp3": enc(x, "128k"), "s": round(len(x) / SR)}, open(f"{O}r-{key}-{'ABCDE'[n]}.json", "w"))
    d = {}
    for k, ids in TALK.items():
        for c, g in zip(CAPS, ids):
            y, at, syl = talk(g); d[k + "-" + c] = {"mp3": enc(y[:, None], "96k"), "at": at, "syl": syl, "len": round(len(y) / SR, 2)}; print(k, c, "%.1fs" % (len(y) / SR), len(at), "bursts", len(syl), "syllables")
    json.dump(d, open(O + "r-talk.json", "w"))
    json.dump({"theme": THEME, "back": BACK, "talk": TALK}, open(S + "takes5.json", "w"), indent=1)
    for g in THEME + BACK + sum(TALK.values(), []):
        if not os.path.exists(S + "full/" + g + ".mp3"): shutil.copyfile(src(g), S + "full/" + g + ".mp3")
