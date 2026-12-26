"""Cuts Wordsmith's logo into the pieces that move (css/logo-wordsmith.css): SMITH and the four tiles. "Spelling mistake", Kevin's pick 2026-12-26.
usage: python3 tools/wordsmith/logo.py && python3 tools/logofx/build.py   (after the logo itself changes, check that the boxes still fit)"""
import os, json
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); G = HERE + "/../../site/brand/hubs/games/"
im = Image.open(G + "wordsmith.webp").convert("RGBA"); parts = []
for n, box in {"smith": (0, 169, im.width, im.height), "w": (100, 57, 203, 169), "r": (303, 56, 402, 169), "o": (203, 46, 303, 169), "d": (402, 43, 505, 169)}.items(): # the O is in front of the R when they pass
    p = im.crop(box); x0, y0, x1, y1 = p.getchannel("A").point(lambda v: 255 * (v > 6)).getbbox(); x, y, w, h = box[0] + x0, box[1] + y0, x1 - x0, y1 - y0
    p.crop((x0, y0, x1, y1)).save(f"{G}fx/wordsmith-{n}.webp", quality=92, method=6); parts.append(dict(n=n, x=x, y=y, w=w, h=h, ox=x + w / 2, oy=y + h / 2))
json.dump(dict(w=im.width, h=im.height, parts=parts), open(HERE + "/logo.json", "w")); print(parts)
