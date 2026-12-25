"""Cuts Phony's Masquerade pictures out of the 3D renders into site/brand/phony/. Usage: python pack.py <renders dir>
The renders (sc.py, Blender from pip): masque-ball 120 64 ball.png, masque-frame 150 48 frame.png, masque-clue 150 48
clue150.png, masque-phone 100 .. masque-phone.png, and CI=0..7 masque-hero 160 .. mask0..7.png."""
import sys
from PIL import Image
R = sys.argv[1] + "/"; OUT = __file__.rsplit("/tools/", 1)[0] + "/site/brand/phony/"
save = lambda im, name, q=86: im.save(OUT + name + ".webp", quality=q, method=6)
save(Image.open(R + "ball.png").convert("RGB"), "ballroom", 82)
save(Image.open(R + "masque-phone.png").convert("RGB"), "curtain-phone", 82)
# the frame's shape comes from its own render, its colours from the ballroom one, so the gold reflects the room
shape = Image.open(R + "frame.png"); box = shape.getbbox()
gold = Image.open(R + "clue150.png").convert("RGB"); gold.putalpha(shape.getchannel("A"))
save(gold.crop(box).resize([round(v * .8) for v in (box[2] - box[0], box[3] - box[1])], Image.LANCZOS), "frame", 88)
print("frame at", [round(v / 1.5, 1) for v in box])
for i in range(8): save(Image.open(R + f"mask{i}.png").crop((106, 463, 624, 831)), f"mask-{i + 1}", 88)
