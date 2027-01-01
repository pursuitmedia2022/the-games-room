# The six jackpot scenes of Five Dice (site/js/lib/fdscene.js): python scenes.py <folder with the paintings>  -> site/brand/five-dice/scenes/*.webp
# The paintings (ElevenLabs, gpt-image-2.5-sunburst, see-through, 2048 x 1360) are in the project files, concepts/five-dice/overhaul/src/raw. Needs pillow.
import sys, os
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/five-dice/scenes/"); os.makedirs(OUT, exist_ok=True)
for n in ("bank", "train", "outhouse", "oil", "sand", "jail"): i = Image.open(f"{sys.argv[1]}/{n}.png").convert("RGBA").resize((1600, 1062), Image.LANCZOS); i.save(OUT + n + ".webp", quality=86, method=6); print(n, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
