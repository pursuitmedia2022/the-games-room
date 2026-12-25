# Makes the app's pictures for Sum of the Gods: python3 pack.py <src folder> <hydra renders folder>   -> site/brand/gods/
# src = project files concepts/gods-maths/src/s/ ; the renders come from props.py (hydra-body, hydra-0..5)
import sys, os
from PIL import Image
S, H = sys.argv[1] + "/", sys.argv[2] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/gods/"); os.makedirs(O, exist_ok=True)
def put(i, n, w=None, q=86):
    if w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    i.save(O + n + ".webp", quality=q, method=6)
put(Image.open(S + "sky.jpg").convert("RGB"), "sky", q=80)
for g in "zeus poseidon hera hades athena ares aphrodite hermes dionysus".split(): put(Image.open(S + g + ".png"), g, 450) # the chip is 206 wide, its middle at x 225 and its bottom at y 440
for n in "cap shaft foot slab block".split(): put(Image.open(S + n + ".png"), n)
put(Image.open(H + "hydra-body.png"), "body", 1000) # heads: 300 wide, on the same scale
for k in range(6): put(Image.open(H + f"hydra-{k}.png"), f"head{k}", 300)
