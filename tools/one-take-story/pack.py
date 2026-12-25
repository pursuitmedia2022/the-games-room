# Puts studio.py's renders into the game: python pack.py <renders dir>  -> site/brand/one-take/stage.webp, traps.webp (8 colours across, shut on top, open below)
import sys, os
from PIL import Image, ImageChops
D = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/one-take/"); os.makedirs(O, exist_ok=True)
if os.path.exists(D + "stage.png"): Image.open(D + "stage.png").convert("RGB").resize((2000, 1260), Image.LANCZOS).save(O + "stage.webp", quality=82, method=5)
W, H = 480, 260; a = Image.new("RGBA", (W * 8, H * 2))
for n in range(8 if os.path.exists(D + "disc-0.png") else 0):
    d = Image.open(f"{D}disc-{n}.png").convert("RGBA"); o = Image.open(f"{D}open-{n}.png").convert("RGBA")
    o.putalpha(ImageChops.darker(o.getchannel("A"), d.getchannel("A")))  # the shaft below the floor doesn't show
    a.paste(d, (n * W, 0)); a.paste(o, (n * W, H))
if a.getbbox(): a.save(O + "traps.webp", quality=86, method=5)
for n, size in (("lounge", (1632, 918)), ("set", (900, 820)), ("cam", (900, 900))):  # film.py's pictures for the intro
    if os.path.exists(D + n + ".png"): i = Image.open(D + n + ".png"); (i.convert("RGB") if n == "lounge" else i).resize(size, Image.LANCZOS).save(O + n + ".webp", quality=84, method=5)
