# The pictures for Roulette's intro film (site/js/lib/rlfilm.js), made small enough for the app. usage: python3 filmpack.py
# From project files concepts/roulette/video/src/: front, palace and stop painted with ElevenLabs; house, car, barrel and case cut out of props.png. Gaston, the wheel and the
# table's layout are the game's own pictures. Gaston for the close-ups is the full-size render, concepts/roulette/src/live/gaston.png.
import os
from PIL import Image
SRC, OUT = "/mnt/project-files/concepts/roulette/", os.path.dirname(os.path.abspath(__file__)) + "/../../site/brand/roulette/film/"; os.makedirs(OUT, exist_ok=True)
def save(i, name, w=None, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w and w < i.width else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size)
for n in ("front", "stop"): save(Image.open(f"{SRC}video/src/{n}.png").convert("RGB"), n)
save(Image.open(SRC + "video/src/palace.png").convert("RGB"), "palace", 1600, 82)
for n in ("house", "car", "barrel", "case"): save(Image.open(f"{SRC}video/src/{n}.png").convert("RGBA"), n, q=88)
g = Image.open(SRC + "src/live/gaston.png").convert("RGBA"); save(g.crop(g.getchannel("A").getbbox()), "host", 640, 88)
b = Image.open(OUT + "../board.webp"); save(b, "layout", 1900, 84)
