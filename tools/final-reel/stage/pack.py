# Turns the Final Reel renders into the small pictures the app uses: site/brand/final-reel/.
# python3 pack.py <stage dir: board.png, die/, set-*.png, felt.png> <film dir: a/> <site dir>   (sources: project files concepts/final-reel)
import sys, glob, os, json, numpy as np
from PIL import Image
stage, film, site = sys.argv[1:4]
O = site + "/brand/final-reel/"; F = O + "film/"; os.makedirs(F, exist_ok=True)
def save(im, path, q, alpha_q=85): im.save(path, "WEBP", quality=q, method=5, alpha_quality=alpha_q); print(path[len(O):], im.size, os.path.getsize(path) // 1024, "KB")
def fit(im, w): return im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
CX, CY, CW, CH = 574, 100, 996, 800  # the part of the 1600 x 900 picture the board sits in (lib/reelstage.js uses the same numbers)
if os.path.exists(stage + "/board.png"):
    b = Image.open(stage + "/board.png"); k = b.width / 1600
    save(b.crop(tuple(round(v * k) for v in (CX, CY, CX + CW, CY + CH))), O + "board.webp", 80)
if os.path.exists(stage + "/die/sh.json"):
    sh = json.load(open(stage + "/die/sh.json")); C = 208; K = 1.2; cell = 240
    for v in "123456":
        s = Image.new("RGBA", (cell * 9, cell * 9))
        for f in range(74):
            p = f"{stage}/die/{v}-{f:02d}.png"
            if not os.path.exists(p): continue
            im = Image.open(p).convert("RGBA"); cx, cy = sh[str(f)][:2]; x0, y0 = max(0, cx - 104), max(0, cy - 104)
            t = Image.new("RGBA", (round(C * K), round(C * K))); t.paste(im, (round((x0 - cx + 104) * K), round((y0 - cy + 104) * K)))
            s.paste(t.resize((cell, cell), Image.LANCZOS), (f % 9 * cell, f // 9 * cell))
        save(s, f"{O}die{v}.webp", 74, 80)
    json.dump([sh[str(f)] for f in range(74)], open(O + "die.json", "w"), separators=(",", ":"))
for c in "gen his geo mus sci spo".split(): save(fit(Image.open(f"{stage}/set-{c}.png"), 320), f"{O}set-{c}.webp", 82)
save(Image.open(stage + "/felt.png"), O + "felt.webp", 80)
A = film + "/a/"
for n in "earth desert toaster street hangar boom door sofa temple heaven late sky palace".split(): save(Image.open(A + n + ".png").convert("RGB"), F + n + ".webp", 80)
save(Image.open(stage + "/bg03.png").convert("RGB"), F + "studio.webp", 78); save(Image.open(stage + "/bg05.png").convert("RGB"), F + "rome.webp", 78)
for n in "toast pop1 pop2 nacho rock1 rock2 car pretzel balloon smoke fire".split(): save(fit(Image.open(f"{A}p/{n}.png"), 300), f"{F}p-{n}.webp", 78)
for d, l, w in (("n", "steve olaf dave nacho", 640), ("s", "bea dave fuzz nana olaf pete phil rita steve ted tony wizzo yeti nacho chum ribbit", 640), ("z", "nana phil rita", 380), ("nn", "yeti fuzz bea tony", 300)):
    for n in l.split(): save(fit(Image.open(f"{A}{d}/{n}.png"), 800 if n == "steve" else w if n in "olaf dave nacho" or d == "z" else 420 if d == "s" else 300), f"{F}{d}-{n}.webp", 80)
for p in sorted(glob.glob(A + "c/*.webp")): save(fit(Image.open(p), 230), F + "c-" + os.path.basename(p), 78)
s = Image.new("RGBA", (6 * 460, 4 * 460))
for i in range(24): s.paste(Image.open(f"{A}roll/{i:02d}.png").resize((460, 460), Image.LANCZOS), (i % 6 * 460, i // 6 * 460))
save(s, F + "roll.webp", 72, 80)
