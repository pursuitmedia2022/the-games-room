# Double Bill's pictures for the scenes inside the game (lib/dbscenes.js): python scenepack.py <folder with the painted originals>  -> site/brand/double-bill/scenes/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/double-bill/scenes/src: stuffed and burpface = Gerald, inside = the view
# from inside his mouth, bridgeside = the bridge close up, chamber = the treasure room, heap = golden popcorn. pop = bucket and kernel, from new-look/src.
import sys, os
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/double-bill/scenes/"); os.makedirs(OUT, exist_ok=True)
def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
solid = lambda i: i.crop(i.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
for n in ("stuffed", "burpface"):  # as paint.py places his other two faces, so they can be swapped without a jump
    c = solid(Image.open(D + n + ".png").convert("RGBA")); c = c.resize((588, round(588 * c.height / c.width)), Image.LANCZOS); o = Image.new("RGBA", (600, 960)); o.alpha_composite(c, (6, 851 - c.height)); save(o, n)
for n in ("chamber", "bridgeside"): save(Image.open(D + n + ".png").convert("RGB").resize((1760, 990), Image.LANCZOS), n, 82)
for n in ("inside", "heap"): save(Image.open(D + n + ".png").convert("RGBA").resize((1600, 900), Image.LANCZOS), n, 82)
b = solid(Image.open(D + "pop.png").convert("RGBA").crop((0, 0, 660, 720))); save(b.resize((520, round(520 * b.height / b.width)), Image.LANCZOS), "treasure")
