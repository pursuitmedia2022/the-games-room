#!/usr/bin/env python3
"""Timeline's stops: the painted scenes, their lettering and the phone backgrounds.
usage: python3 tools/timeline-past/eras.py <folder with e0..e11.png, w0..w12.png (lettering, see-through; 12 = Today) and tun.jpg>
The paintings are kept in the project files, concepts/timeline/eras/src and lettering/src. The little logos on the river: logos.py."""
import os, sys
from PIL import Image, ImageFilter
S = sys.argv[1]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/timeline/eras"); os.makedirs(O, exist_ok=True)
SEE = [.6, .72, .62, .72, .7, .72, .55, .6, .72, .8, .72, .66]  # the most telling part of each scene, for a tall phone (0 = left, 1 = right)
for n in range(12):
    e = Image.open(f"{S}/e{n}.png").convert("RGB"); W, H = e.size
    e.resize((1920, round(1920 * H / W)), Image.LANCZOS).save(f"{O}/e{n}.webp", quality=84, method=6)
    w = round(H * .5); x = round((W - w) * SEE[n]); e.crop((x, 0, x + w, H)).resize((560, 1120), Image.LANCZOS).save(f"{O}/p{n}.webp", quality=74, method=6)
for n in range(13):
    if not os.path.exists(f"{S}/w{n}.png"): continue
    w = Image.open(f"{S}/w{n}.png").convert("RGBA"); k = min(1, 960 / w.width, 420 / w.height); w.resize((round(w.width * k), round(w.height * k)), Image.LANCZOS).save(f"{O}/w{n}.webp", quality=88, method=6)
if os.path.exists(f"{S}/tun.jpg"): t = Image.open(f"{S}/tun.jpg").convert("RGB"); t.resize((1600, round(1600 * t.height / t.width)), Image.LANCZOS).save(f"{O}/trip.webp", quality=80, method=6)
