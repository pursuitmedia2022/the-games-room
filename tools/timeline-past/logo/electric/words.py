"""The six painted words of Timeline's electric logo -> site/brand/timeline/logo/era0..5.webp.
python3 words.py <folder with s1.png and s2.png>   (project files: concepts/timeline/logo/electric/src)
Each sheet holds three words, one per row, on a clear background. Afterwards run still.cjs for the still logo."""
import os, sys
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../site/brand/timeline/logo")

# Kevin 2026-12-28: "the different fonts need to all be lighter/brighter colours. Some are too dark ... Against the spiral background".
# For each word: how much the shadows lift (below 1 lifts), how much colour stays, and new colours for its dark hues: (from hue, to hue, colour it goes to, how far)
LOOK = [
    dict(lift=.52, sat=.95, paint=[(170, 260, (84, 206, 255), .72), (18, 65, (255, 224, 104), .6)]),                             # Egypt: deep blue enamel to sky blue
    dict(lift=.60, sat=1, paint=[], molten=True),                                                # Pompeii: molten rock, yellow at the top to orange
    dict(lift=.42, sat=.95, paint=[(190, 265, (120, 214, 255), .85), (330, 372, (255, 100, 84), .8), (18, 65, (255, 224, 104), .6)]),  # medieval: sky blue and bright red
    dict(lift=.40, sat=.9, paint=[(5, 65, (255, 226, 112), .6)]),                              # 1492: bright yellow gold
    dict(lift=.50, sat=1, paint=[]),                                                             # 1969
    dict(lift=.70, sat=.9, paint=[]),                                                            # 1989
]
def brighten(word, n):
    look, px = LOOK[n], np.asarray(word).astype(np.float32) / 255
    rgb, a = px[..., :3], px[..., 3:]
    hi, lo = rgb.max(-1, keepdims=True), rgb.min(-1, keepdims=True)
    grey = hi - lo + 1e-6
    r, g, b = rgb[..., :1], rgb[..., 1:2], rgb[..., 2:]
    hue = np.where(hi == r, ((g - b) / grey) % 6, np.where(hi == g, (b - r) / grey + 2, (r - g) / grey + 4)) * 60
    sat = grey / (hi + 1e-6)
    up = rgb / (hi + 1e-6) * hi ** look["lift"]                       # brighter, same colour
    lum = up.max(-1, keepdims=True)
    up = lum + (up - lum) * look["sat"]
    for h0, h1, colour, far in look["paint"]:
        inside = ((hue >= h0) & (hue <= h1)) | ((hue + 360 >= h0) & (hue + 360 <= h1))
        k = inside * np.clip((sat - .3) / .25, 0, 1) * far
        up = up * (1 - k) + np.array(colour, np.float32) / 255 * (.55 + .55 * lum) * k
    if look.get("molten"):
        y = np.linspace(0, 1, rgb.shape[0], dtype=np.float32)[:, None, None]
        hot = np.array([255, 222, 64], np.float32) / 255 * (1 - y) + np.array([255, 122, 20], np.float32) / 255 * y
        rock = np.clip(1.25 - hi * 1.25, 0, 1)
        up = up * (1 - rock) + hot * (.97 + .9 * hi) * rock
        up = np.where(hi > .8, up * .55 + np.array([1, .97, .72], np.float32) * .45, up)   # the cracks and the rim go nearly white
    return Image.fromarray((np.clip(np.concatenate([up, a], -1), 0, 1) * 255).astype(np.uint8))

n = 0
for f in ("s1.png", "s2.png"):
    im = Image.open(os.path.join(sys.argv[1], f)).convert("RGBA")
    solid = im.getchannel("A").point(lambda v: 255 if v > 40 else 0)
    runs, start = [], None
    for y in range(im.height + 1):
        ink = y < im.height and solid.crop((0, y, im.width, y + 1)).getbbox()
        if ink and start is None: start = y
        if not ink and start is not None:
            if y - start > 60: runs.append((start, y))
            start = None
    for y0, y1 in runs:
        x0, a, x1, b = solid.crop((0, y0, im.width, y1)).getbbox()
        word = im.crop((x0, y0 + a, x1, y0 + b))
        k = min(1100 / word.width, 285 / word.height) * .8  # drawn on a stage 1280 wide; .8 is sharp enough on a TV
        word = brighten(word, n)
        word.resize((round(word.width * k), round(word.height * k)), Image.LANCZOS).save(f"{OUT}/era{n}.webp", quality=88, method=6)
        n += 1
print(n, "words")
