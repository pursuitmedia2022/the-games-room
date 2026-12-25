# usage: python3 crop.py out.png ../../../site/brand/games/final-reel.webp   (trims the render to 16:9 with a small margin)
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA")
l, t, r, b = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
w = (r - l) * 1.05; h = w * 9 / 16; cx, cy = (l + r) / 2, (t + b) / 2
im.crop((round(cx - w / 2), round(cy - h / 2), round(cx + w / 2), round(cy + h / 2))).save(sys.argv[2], quality=92, method=6)
