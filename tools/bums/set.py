"""Rich Pickings' studio: the painted set with the big board, made one row of bulbs taller, and the light copies.
   python3 tools/bums/set.py <set-board.png>   (project files concepts/crowd-game/rich-pickings/src/)"""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); W, H = im.size; k = W / 1600; r = lambda v: round(v * k)
P = r(56.6); A = r(202); L, R = r(56), r(1176)          # one bulb to the next, a cut between two bulbs, the frame's sides
out = Image.new("RGB", (W, H + P))
out.paste(im.crop((0, 0, W, A)), (0, 0)); out.paste(im.crop((0, A, W, H)), (0, A + P))
out.paste(im.crop((0, A, W, A + P)), (0, A))            # the frame: the same bulb row twice
for x0, x1 in ((0, L), (R, W)):                          # beside it: a stretch, so the beam of light has no step in it
    top, bot = r(100), r(490); out.paste(im.crop((x0, top, x1, bot)).resize((x1 - x0, bot - top + P), Image.LANCZOS), (x0, top)); out.paste(im.crop((x0, bot, x1, H)), (x0, bot + P))
out = out.crop((0, 0, W, H)); out.save("site/brand/bums/set.webp", quality=88, method=6); print(out.size)
