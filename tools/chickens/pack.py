#!/usr/bin/env python3
"""Packs the paintings of Don't Count Your Chickens for the app (site/brand/chickens).

  python3 tools/chickens/pack.py [folder]     the folder with the originals, normally concepts/box-deal/src in the project files

Then run tools/tv/shrink.py for the smaller TV copies.
"""
import os, sys
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/concepts/box-deal/src"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site", "brand", "chickens")
os.makedirs(OUT, exist_ok=True)


def save(im, name, wide=None, q=84):
    if wide and im.width > wide: im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
    im.save(f"{OUT}/{name}.webp", quality=q, method=6)
    print(name, im.size, os.path.getsize(f"{OUT}/{name}.webp") // 1024, "KB")


save(Image.open(f"{SRC}/eggs.png").convert("RGB"), "barn", 2048, 82)
save(Image.open(f"{SRC}/f-nest.png").convert("RGBA"), "nests", 2048, 84)
save(Image.open(f"{SRC}/c-eggs.png").convert("RGBA"), "egg", 220, 88)
save(Image.open(f"{SRC}/o-eggs.png").convert("RGBA"), "open", 220, 88)
for scene in ("stage", "office", "storm", "stink", "tractor", "perch"):
    save(Image.open(f"{SRC}/s-{scene}.png").convert("RGB"), f"s-{scene}", 1600, 80)
for mood in ("host", "phone", "cry", "peg", "smug", "hen"):
    im = Image.open(f"{SRC}/x-{mood}.png").convert("RGBA")
    save(im.crop(im.getbbox()), f"fox-{mood}", 480, 86)
