# The painted pictures for Double Bill's intro film: python filmpack.py <folder with the originals>  -> site/brand/double-bill/film/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/double-bill/intro/src: jungle, swamp, map, leaves, props.
import sys, os
import numpy as np
from PIL import Image
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/double-bill/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, n, q=82): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
solid = lambda i: i.crop(i.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
wide = lambda i, w: i.resize((w, round(w * i.height / i.width)), Image.LANCZOS)
save(Image.open(D + "jungle.png").convert("RGB"), "jungle", 78)
save(wide(Image.open(D + "swamp.png").convert("RGB"), 1760), "swamp", 80)
save(wide(solid(Image.open(D + "map.png").convert("RGBA")), 1500), "map")
save(wide(Image.open(D + "leaves.png").convert("RGBA"), 1180), "leaves")
props = Image.open(D + "props.png").convert("RGBA"); a = np.asarray(props.getchannel("A")).max(0) > 30
edges = np.flatnonzero(np.diff(np.concatenate([[0], a.astype(int), [0]]))); spans = [(s, e) for s, e in zip(edges[::2], edges[1::2]) if e - s > 60]; print(spans)
for (s, e), n in zip(spans, ("stonea", "stoneb", "hat")): save(wide(solid(props.crop((int(s), 0, int(e), props.height))), 340), n, 86)
