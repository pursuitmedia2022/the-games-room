# Puts studio.py's renders into the game: python pack.py <renders dir>  -> site/brand/one-take/stage.webp, traps.webp (8 colours across, shut on top, open below)
import sys, os
from PIL import Image, ImageChops
import numpy as np
D = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/one-take/"); os.makedirs(O, exist_ok=True)
if os.path.exists(D + "stage.png"): Image.open(D + "stage.png").convert("RGB").resize((2000, 1260), Image.LANCZOS).save(O + "stage.webp", quality=82, method=5)
def green(im):
    """The platforms are green (Kevin 2026-12-27): the deep blue sides and doors change, the rims keep the players' colours."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32); r, g, b = (a[..., i] for i in range(3)); hi = np.maximum(np.maximum(r, g), b); lo = np.minimum(np.minimum(r, g), b)
    w = np.clip(((hi - lo) / np.maximum(hi, 1) - .62) / .14, 0, 1) * np.clip((b - np.maximum(r, g)) / np.maximum(hi, 1) * 5, 0, 1); v = np.minimum(hi * 1.12, 255)
    for i, c in enumerate((.06, .98, .42)): a[..., i] = a[..., i] * (1 - w) + v * c * w
    return Image.fromarray(a.astype(np.uint8), "RGBA")
W, H = 480, 260; a = Image.new("RGBA", (W * 8, H * 2))
for n in range(8 if os.path.exists(D + "disc-0.png") else 0):
    d = Image.open(f"{D}disc-{n}.png").convert("RGBA"); o = Image.open(f"{D}open-{n}.png").convert("RGBA")
    o.putalpha(ImageChops.darker(o.getchannel("A"), d.getchannel("A")))  # the shaft below the floor doesn't show
    a.paste(d, (n * W, 0)); a.paste(o, (n * W, H))
if a.getbbox(): green(a).save(O + "traps.webp", quality=86, method=5)
for n, size in (("lounge", (1632, 918)), ("set", (900, 820)), ("cam", (900, 900))):  # film.py's pictures for the intro
    if os.path.exists(D + n + ".png"): i = Image.open(D + n + ".png"); (i.convert("RGB") if n == "lounge" else i).resize(size, Image.LANCZOS).save(O + n + ".webp", quality=84, method=5)
