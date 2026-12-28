#!/usr/bin/env python3
"""Don't Count Your Chickens: the fox's voice, the theme song and the background tune (Kevin's picks 2026-12-28).

usage: cd tools/sounds && python3 chickens.py [voice|music]
  -> site/audio/s/fox-<id>.ogg|.m4a, site/js/data/foxlines.js, site/audio/n-chickensong, n-hoedown

The takes are in the project files under concepts/box-deal: fox-voice/raw/lines-1.mp3 and lines-2.mp3 (ElevenLabs, voice "Crazy
Eddie", eleven_v4), music/theme-song-barnyard-party.mp3 and music/raw/fast-3.npy (the loop, no gap).
Each line: where it is, how it is set out (* = the big yellow row; words must be the ones spoken) and when each word starts.
"""
import json, os, subprocess, sys
import numpy as np
import finalreel as f

BOX = "/mnt/project-files/concepts/box-deal/"
SR = 48000
L = {
 # id: (take, scene, rows, word starts, end of the last word)
 "welcome": (1, "stage", ["*Welcome to the henhouse!", "Twenty-four eggs.", "One million dollars.", "Absolutely no foxes."], [.24,.8,.96,1.12,2.16,2.88,3.68,4.08,4.64,5.6,6.56,6.88], 7.72),
 "goose": (1, "office", ["*I rang my accountant.", "He’s a goose.", "He says that’s", "my best offer."], [8.872,8.96,9.2,9.48,10.32,10.52,10.64,11.52,11.68,12,12.28,12.56,12.8], 13.28),
 "million": (1, "storm", ["*There goes the million.", "I’m going to be", "very brave about it.", "I lied."], [14.4,14.64,14.96,15.12,16.4,16.56,16.76,16.88,17.12,17.52,17.84,18.08,19.68,19.84], 20.28),
 "dollar": (1, "stink", ["*One dollar!", "That one’s been there", "since Easter."], [21.52,21.92,22.8,22.96,23.28,23.44,23.6,23.92], 24.88),
 "two": (1, "perch", ["*Two eggs left.", "Nobody here but us chickens."], [30.08,30.32,30.64,31.52,32,32.32,32.48,32.72], 33.44),
 "wallet": (2, "office", ["*That’s a good offer.", "I’d take it. I’d also", "take your wallet."], [.08,.44,.56,.8,1.52,1.88,2.08,2.64,2.96,3.2,3.52,3.76], 4.2),
 "face": (2, "stage", ["*Look at this face.", "Would this face", "rip you off?"], [5.04,5.28,5.48,5.68,6.56,6.8,7.04,7.36,7.6,7.76], 8.08),
 "cash": (2, "tractor", ["*Cash in hand.", "No questions.", "Especially from the police."], [8.976,9.12,9.28,10,10.32,11.28,12.08,12.28,12.4], 12.987),
 "mother": (2, "office", ["*My mother says I’m", "being too generous.", "She bites."], [13.68,13.92,14.24,14.48,14.64,14.96,15.2,16.16,16.56], 17.12),
 "hens": (2, "perch", ["*The hens had a meeting.", "They said no.", "So here’s my offer."], [17.76,17.92,18.32,18.44,18.56,19.36,19.6,19.92,20.64,20.88,21.2,21.44], 21.9),
 "final": (2, "office", ["*Final offer.", "After this, you get", "what you’re sitting on."], [22.48,22.96,23.76,24.16,24.72,24.96,25.2,25.32,25.56,25.92], 26.2),
 "tail": (2, "storm", ["*Ooh, that was a big one.", "I felt that in my tail."], [26.72,27.36,27.52,27.64,27.92,28.16,28.8,29.04,29.36,29.48,29.6,29.84], 30.4),
 "peanuts": (2, "stink", ["*Peanuts!", "Now my offer goes up.", "I hate that."], [30.953,31.92,32.16,32.44,32.64,32.96,33.52,33.84,34.24], 34.5),
 "sold": (2, "tractor", ["*Sold!", "Pleasure doing business.", "No refunds."], [35.12,35.92,36.32,36.56,37.44,37.68], 38.347),
 "nobody": (2, "office", ["*Nobody? Fine.", "I didn’t want your", "eggs anyway."], [39.04,40,40.64,40.8,41.04,41.2,41.36,41.6], 42.24),
}


def voice():
    out, take = {}, {}
    for n in (1, 2):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{BOX}fox-voice/raw/lines-{n}.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        take[n] = np.frombuffer(raw, "f4").astype("f8")
    for name, (n, scene, rows, words, end) in L.items():
        assert sum(len(r.split()) for r in rows) == len(words), name
        x = take[n]
        a, b = max(0, words[0] - .1), min(len(x) / SR, end + .3)
        nxt = [w[3][0] for w in L.values() if w[0] == n and w[3][0] > end]
        if nxt: b = min(b, min(nxt) - .06)
        s = x[int(a * SR):int(b * SR)].copy()
        s *= .115 / np.sqrt((s ** 2).mean())
        s = np.tanh(s * 1.1)
        s[:480] *= np.linspace(0, 1, 480); s[-3600:] *= np.linspace(1, 0, 3600)
        step = SR // 20  # how loud it is, 20 times a second, so that the fox's face moves with the words
        env = [min(9, round(float(np.sqrt((s[i:i + step] ** 2).mean())) / .25 * 9)) for i in range(0, len(s), step)]
        for ext, enc in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "96k"])):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", *enc, f"../../site/audio/s/fox-{name}.{ext}"], input=s.astype("f4").tobytes(), check=True)
        out[name] = {"scene": scene, "rows": rows, "at": [round(w - a, 2) for w in words], "len": round(len(s) / SR, 2), "loud": "".join(map(str, env))}
        print(name, out[name]["len"])
    with open("../../site/js/data/foxlines.js", "w") as g:
        g.write("// Made by tools/sounds/chickens.py: what the fox says in Don't Count Your Chickens. at = when each word starts (seconds), loud = how loud he is,\n// 20 times a second (0 to 9). A row with * is the big one.\nexport const FOX_LINES = {\n")
        for k, v in out.items(): g.write(f'  {k}: {json.dumps(v, ensure_ascii=False)},\n')
        g.write("};\n")


def music():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{BOX}music/theme-song-barnyard-party.mp3", "-f", "f32le", "-ac", "2", "-ar", str(f.SR), "-"], capture_output=True, check=True).stdout
    f.save("chickensong", np.frombuffer(raw, "f4").reshape(-1, 2).astype("f8"))
    f.save("hoedown", np.load(f"{BOX}music/raw/fast-3.npy").astype("f8"))


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else ""
    if what != "music": voice()
    if what != "voice": music()
