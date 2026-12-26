# The pictures for Chess's two films (site/js/lib/chfilm.js): python filmpack.py <folder of renders>  -> site/brand/chess/film/*.webp
# Every one is a 3D chip or prop from tools/profile-chips/chess.js (glb.cjs, then draft.sh), kept in project files concepts/chess/film/src/.
# The hall, the clash room and the two armies are the game's own pictures (paint.py). Needs pillow.
import sys, os
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/chess/film/"); os.makedirs(OUT, exist_ok=True)
TALL = {"w-king": 560, "b-king": 560, "w-king-x": 560, "b-king-x": 560, "w-king-s": 560, "w-pawn": 420, "b-pawn": 420, "w-pawn-x": 420, "b-pawn-x": 420, "p-leg": 520, "p-bone": 440, "p-throne": 640, "p-lid": 460, "p-plate": 200}
for n, h in TALL.items():
    i = Image.open(f"{D}{n}.png").convert("RGBA"); i = i.crop(i.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox()); h = min(h, i.height)
    i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS); i.save(f"{OUT}{n}.webp", quality=86, method=6); print(n, i.size, os.path.getsize(f"{OUT}{n}.webp") // 1024, "KB")
