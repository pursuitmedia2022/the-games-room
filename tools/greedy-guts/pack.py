#!/usr/bin/env python3
"""Packs the paintings of Greedy Guts for the app (site/brand/greedy).

  python3 tools/greedy-guts/pack.py [folder]     the folder with the originals, normally concepts/stack-to-twelve/real/src in the project files

empty2, awake2 = the cave with the dragon asleep and awake, items.png = the sixteen treasures on nothing, irgb2 = their colours, all "2" pictures made
twice as large with Real-ESRGAN. f-chest = a player's chest, f-chest2 = only its front. Then run tools/tv/shrink.py for the smaller TV copies.
"""
import os, sys
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/concepts/stack-to-twelve/real/src"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site", "brand", "greedy")
os.makedirs(OUT, exist_ok=True)
NAMES = "chest crown goblet shield bars vase throne helmet harp teapot toilet candles diamond plates duck ruby".split()


def save(im, name, wide=None, q=84):
    if wide and im.width > wide: im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
    im.save(f"{OUT}/{name}.webp", quality=q, method=6)
    print(name, im.size, os.path.getsize(f"{OUT}/{name}.webp") // 1024, "KB")


def cave(name):
    """94% of the size, so that the players' chests have room underneath; the edges are mirrored."""
    a = cv2.imread(f"{SRC}/{name}.png"); a = cv2.resize(a, (1804, 1015), interpolation=cv2.INTER_AREA)
    return Image.fromarray(cv2.copyMakeBorder(a, 0, 65, 58, 58, cv2.BORDER_REFLECT)[..., ::-1])


asleep, awake = cave("empty2"), cave("awake2")
save(asleep, "cave", None, 82)
# awake is laid over the cave, so only the part that is different, fading out at its edges: x 300 to 1420, y 0 to 720 of 1920
x0, y0, x1, y1 = 260, 20, 1480, 900; f = np.ones((y1 - y0, x1 - x0), "f4"); r = np.linspace(0, 1, 90)
f[:, :90] *= r; f[:, -90:] *= r[::-1]; f[:90] *= r[:, None]; f[-90:] *= r[::-1, None]
up = awake.crop((x0, y0, x1, y1)).convert("RGBA"); up.putalpha(Image.fromarray((f * 255).astype("u1"))); save(up, "awake", None, 82)

al = np.array(Image.open(f"{SRC}/items.png"))[..., 3]; lab, n = nd.label(al > 110); boxes = [b for i, b in enumerate(nd.find_objects(lab)) if (lab[b] == i + 1).sum() > 900]
al = np.where(nd.binary_dilation(np.isin(lab, [i + 1 for i in range(n) if (lab == i + 1).sum() > 900]), iterations=3), al, 0)
assert len(boxes) == 16, len(boxes)
boxes.sort(key=lambda b: (b[0].stop > 420, b[1].start)); rgb = Image.open(f"{SRC}/irgb2.png").convert("RGB"); big = Image.fromarray(np.where(al < 25, 0, al).astype("u1")).resize(rgb.size, Image.BICUBIC); rgb.putalpha(big)
for name, (ys, xs) in zip(NAMES, boxes):
    im = rgb.crop((xs.start * 2, ys.start * 2, xs.stop * 2, ys.stop * 2)); k = min(1, 260 / max(im.size)); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); save(im, "t-" + name, None, 88)
save(Image.open(f"{SRC}/f-chest.png").convert("RGBA"), "seat", None, 86)
save(Image.open(f"{SRC}/f-chest2.png").convert("RGBA").crop((0, 172, 425, 381)), "seat-front", None, 86)
# the wild card: the dragon himself, wide awake
save(Image.open(f"{SRC}/awake2.png").convert("RGB").crop((690, 80, 1175, 737)).resize((236, 320), Image.LANCZOS), "wild", None, 86)
# the dragon on his own: smug (the host of the how-to-play page), sleepy (the logo) and sobbing
heads = np.array(Image.open(f"{SRC}/heads.png").convert("RGBA")); lab, n = nd.label(heads[..., 3] > 110); parts = [i + 1 for i, b in enumerate(nd.find_objects(lab)) if (lab[b] == i + 1).sum() > 20000]; parts.sort(key=lambda i: nd.find_objects(lab)[i - 1][1].start)
for name, i in zip(("smug", "sleepy", "sob"), parts):
    cut = heads.copy(); cut[~nd.binary_dilation(lab == i, iterations=3)] = 0; im = Image.fromarray(cut); save(im.crop(im.getbbox()), name, None, 88)
