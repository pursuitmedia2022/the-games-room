# Puts the renders into the game: python pack.py <renders dir> [podium look]  -> site/brand/one-take/stage.webp (looks.py theatre <samples> <dir>/stage.png), podiums.webp
import sys, os
from PIL import Image
D = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/one-take/"); os.makedirs(O, exist_ok=True)
if os.path.exists(D + "stage.png"): Image.open(D + "stage.png").convert("RGB").resize((2000, 1260), Image.LANCZOS).save(O + "stage.webp", quality=82, method=5)
LOOK = sys.argv[2] if len(sys.argv) > 2 else "bands"; W, H = 416, 336  # podium.py's pictures: 8 colours across, shut and lit on top, open and dark below
if os.path.exists(f"{D}{LOOK}-0.png"):
    a = Image.new("RGBA", (W*8, H*2))
    for n in range(8): [a.paste(Image.open(f"{D}{LOOK}-{o}{n}.png").convert("RGBA").resize((W, H), Image.LANCZOS), (n*W, H*k)) for k, o in enumerate(("", "open-"))]
    a.save(O + "podiums.webp", quality=88, method=5)
for n, size in (("lounge", (1632, 918)), ("set", (900, 820)), ("cam", (900, 900))):  # film.py's pictures for the intro
    if os.path.exists(D + n + ".png"): i = Image.open(D + n + ".png"); (i.convert("RGB") if n == "lounge" else i).resize(size, Image.LANCZOS).save(O + n + ".webp", quality=84, method=5)
