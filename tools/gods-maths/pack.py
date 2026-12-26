# Makes the app's pictures for Sum of the Gods: python3 pack.py <src folder>   -> site/brand/gods/
# src = project files concepts/gods-maths/src/s/ ; the renders come from props.py.
import sys, os
from PIL import Image
S = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/gods/"); os.makedirs(O, exist_ok=True)
def put(i, n, w=None, q=86):
    if w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    i.save(O + n + ".webp", quality=q, method=6)
put(Image.open(S + "sky.jpg").convert("RGB"), "sky", q=80)
for g in "zeus poseidon hera hades athena ares aphrodite hermes dionysus hercules".split(): put(Image.open(S + g + ".png"), g, 450) # the chip is 206 wide, its middle at x 225 and its bottom at y 440
for n in "cap shaft foot slab block".split(): put(Image.open(S + n + ".png"), n)
for g in "hercules athena poseidon aphrodite".split(): put(Image.open(S + g + ".png").convert("RGBA"), "big-" + g, 640, 84) # the giants of the gods' challenges
