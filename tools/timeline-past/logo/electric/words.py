"""The six painted words of Timeline's electric logo -> site/brand/timeline/logo/era0..5.webp.
python3 words.py <folder with s1.png and s2.png>   (project files: concepts/timeline/logo/electric/src)
Each sheet holds three words, one per row, on a clear background. Afterwards run still.cjs for the still logo."""
import os, sys
from PIL import Image, ImageChops
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../site/brand/timeline/logo")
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
        if n == 1:  # the rock was too dark to read on the black menu card: it glows from inside, more towards the bottom
            r, g, b, a = word.split()
            ember = Image.linear_gradient("L").resize(word.size)
            cold = Image.eval(Image.merge("RGB", (r, g, b)).convert("L"), lambda v: max(0, 255 - 2 * v))
            hot = Image.composite(ember.point(lambda v: 45 + v * 75 // 255), Image.new("L", word.size), cold)
            word = Image.merge("RGBA", (ImageChops.add(r, hot), ImageChops.add(g, hot.point(lambda v: v * 30 // 100)), b, a))
        word.resize((round(word.width * k), round(word.height * k)), Image.LANCZOS).save(f"{OUT}/era{n}.webp", quality=88, method=6)
        n += 1
print(n, "words")
