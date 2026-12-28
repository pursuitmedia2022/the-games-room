#!/usr/bin/env python3
"""Smaller copies of the biggest pictures, for TVs only (Kevin 2026-12-26: the TV kept running out of memory and crashing).

A picture takes width x height x 4 bytes once it's unpacked, however small its file is: a 2868 x 1664 room is 19 MB. A TV shows the
page at 1920 wide, so it gets these copies instead, under the same address (worker/tvpics.js lists them, worker/index.js swaps
them). Only pictures that are always stretched to a set box belong here, so a smaller one looks the same and lands in the same place.

Run it again after changing one of these pictures:  python3 tools/tv/shrink.py
(moving SVG logos: node tools/tv/logos.mjs first)
"""
import json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
SCENES = """kings-cup/bath-room pyramid/drop/palace slope/scene balls-deep/room last-orders/flood disgrace/hall five-dice/saloon
double-bill/board/plate doghouse/club chess/hall inside-job/room inside-job/room-police
letter/field capitalism/island/wide one-take/stage one-take/podiums chickens/barn chickens/nests greedy/cave greedy/awake""".split()
DICE = [f"five-dice/{k}{n}" for k in ("in", "up") for n in range(1, 7)]  # 6 x 4 frames each, all twelve loaded at once
# Scenes fill the whole screen, so a TV gets them as they are, and only the ones wider than it can show are cut down (Kevin 2026-12-28: the Snakes Alive! and
# Capitalism boards were blurry on the TV; at 0.75 of their size they were being stretched to fit).
JOBS = [(n, 1, 2700) for n in SCENES] + [(n, 0.6, 9999) for n in DICE] \
     + [(f"vegas/{n}", 0.75, 9999) for n in ("sign", "lit-red", "lit-gold")]  # the main logo: three layers as big as each other, 845 dots wide at most (the curtain)

# Moving pictures (logos on the menu cards). The browser keeps every frame unpacked while one is on screen: four of them on the Trivia
# table came to 240 MB. On a TV they are smaller and, where they have frames to spare, use every other one: (picture, size, every nth frame).
MOVING = [("hubs/games/fx/five-dice-smoke", 0.75, 2), ("hubs/games/fx/capitalism-moving", 0.6, 2),
          ("games/fx/sound-check-mask", 0.6, 2),
          ("games/fx/uphill-battle-snow", 0.5, 1)]

done, before, after = [], 0, 0
for name, k, nth in MOVING:
    im = Image.open(f"{ROOT}/site/brand/{name}.webp"); size = (round(im.width * k), round(im.height * k)); frames, times = [], []
    for n in range(im.n_frames):
        im.seek(n); im.load(); ms = im.info.get("duration", 0)
        if n % nth: times[-1] += ms; continue
        frames.append(im.convert("RGBA").resize(size, Image.LANCZOS)); times.append(ms)
    out = f"{ROOT}/site/_tv/brand/{name}.webp"; os.makedirs(os.path.dirname(out), exist_ok=True)
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=times, loop=0, quality=80, method=4)
    before += im.width * im.height * 4 * im.n_frames; after += size[0] * size[1] * 4 * len(frames); done.append(f"/brand/{name}.webp")
for name, k, most in JOBS:
    src = f"{ROOT}/site/brand/{name}.webp"
    im = Image.open(src); im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
    w = min(round(im.width * k), most)
    if name in DICE: w = round(w / 6) * 6
    if w >= im.width:  # nothing to save: no copy
        if os.path.exists(old := f"{ROOT}/site/_tv/brand/{name}.webp"): os.remove(old)
        continue
    h = round(im.height * w / im.width)
    if name in DICE: h = round(h / 4) * 4  # whole frames stay whole pixels
    out = f"{ROOT}/site/_tv/brand/{name}.webp"; os.makedirs(os.path.dirname(out), exist_ok=True)
    im.resize((w, h), Image.LANCZOS).save(out, quality=88, method=6)
    before += im.width * im.height * 4; after += w * h * 4; done.append(f"/brand/{name}.webp")
LOGOS = f"{ROOT}/site/_tv"  # the logos made by logos.mjs
done += [f"/{os.path.relpath(os.path.join(d, f), LOGOS)}" for d, _, fs in os.walk(LOGOS) for f in fs if f.endswith(".svg")]
with open(f"{ROOT}/worker/tvpics.js", "w") as f:
    f.write("// Made by tools/tv/shrink.py: pictures that have a smaller copy for TVs in site/_tv.\nexport const TV_PICS = new Set(" + json.dumps(sorted(done), indent=1) + ");\n")
print(f"{len(done)} pictures, {before/1e6:.0f} MB unpacked down to {after/1e6:.0f} MB")
