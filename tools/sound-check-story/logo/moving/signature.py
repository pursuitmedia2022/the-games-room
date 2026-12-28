# The Phantom's Signature, the logo's gold handwriting (Kevin's pick 2026-12-28): python signature.py <c3.png>
# c3.png is in the project files, concepts/sound-check/logo/redesign-2/src/. Makes brand/games/fx/sound-check-name.webp and the still logo,
# brand/games/sound-check.webp. NAME and MASK are the places in lib/desklogo.js. The mask itself still comes from turn.py, pieces.cjs and pieces.py.
import os, sys
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../site/brand/games/"); NAME, MASK = (51, 88, 880, 595), (809, -33, 555, 676)
src = Image.open(sys.argv[1]).convert("RGBA"); src.resize((1100, 744), Image.LANCZOS).save(B+"fx/sound-check-name.webp", quality=88, method=6)
still = Image.new("RGBA", (1280, 720)); mask = Image.open(B+"fx/sound-check-mask-still.webp").convert("RGBA")
for im, (x, y, w, h) in ((src, NAME), (mask, MASK)): layer = Image.new("RGBA", still.size); layer.paste(im.resize((w, h), Image.LANCZOS), (x, y)); still.alpha_composite(layer)
still.save(B+"sound-check.webp", quality=88, method=6)
