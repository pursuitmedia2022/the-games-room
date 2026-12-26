# Turns the town's pictures (town.py) into the app's: brand/spectrum/film/town-<name>.webp and the same in grey (-g).
# usage: python3 pack.py <folder with street.png, tower.png, fountain.png, hills.png>
import sys, os
from PIL import Image, ImageOps
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/spectrum/film/")
for n in ("street", "tower", "fountain", "hills"):
    m = Image.open(f"{sys.argv[1]}/{n}.png").convert("RGBA"); a = m.getchannel("A"); m.save(f"{D}town-{n}.webp", quality=84, method=6)
    g = ImageOps.colorize(m.convert("L"), "#23252c", "#e4e6ea", mid="#85888f"); g.putalpha(a); g.save(f"{D}town-{n}-g.webp", quality=78, method=6); print(n, m.size)
