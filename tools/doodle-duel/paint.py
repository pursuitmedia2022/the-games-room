# Doodle Duel's pictures (Before Words, Kevin's pick 2026-12-26): python paint.py <project files>/concepts/doodle-duel  -> site/brand/doodle-duel/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst): live/src/wide = the cave with a big blank wall, live/src/props = the cut-out sheet.
import sys, os
import numpy as np
from PIL import Image
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/doodle-duel/")
os.makedirs(OUT, exist_ok=True)

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def cut(sheet, x0, y0, x1, y1, w=0, soft=False):
    """One prop, without the haze of nearly see-through specks, trimmed (and narrowed to w)."""
    a = np.array(sheet.crop((x0, y0, x1, y1))); al = a[..., 3].astype(np.int32)
    if not soft: a[..., 3] = np.clip((al - 14) * 255 // 241, 0, 255)
    i = Image.fromarray(a); i = i.crop(Image.fromarray(((a[..., 3] > (12 if soft else 60)) * 255).astype(np.uint8)).getbbox())
    return i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i

cave = Image.open(D + "/live/src/wide.png").convert("RGB"); save(cave, "cave", 86)
save(cave.crop((560, 60, 1450, 850)), "wall", 80)                                        # a plain piece of the wall, for the phones
s = Image.open(D + "/live/src/props.png").convert("RGBA")
save(cut(s, 0, 300, 470, 620), "embers"); save(cut(s, 480, 180, 680, 600, soft=True), "flame"); save(cut(s, 710, 180, 850, 600, soft=True), "smoke")
save(cut(s, 890, 280, 1455, 600), "stone"); save(cut(s, 1465, 240, 2048, 620), "hide"); save(cut(s, 0, 690, 2048, 1080), "log", 88)
