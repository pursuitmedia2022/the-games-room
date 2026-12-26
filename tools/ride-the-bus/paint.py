# Ride the Bus's pictures (Cliffhanger, Kevin's pick 2026-12-26): python paint.py <project files>/concepts/ride-the-bus  -> site/brand/ride-the-bus/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst): live/src/empty = the cliff with nothing on it, bus = the bus cut out and level, phone; footer/src/cases = the luggage.
import sys, os
import numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/ride-the-bus/")
os.makedirs(OUT, exist_ok=True)

def save(i, n, q=86): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def clear(i):
    """The cut-outs have a haze of nearly see-through specks round them: drop it, then trim to what is left."""
    a = np.array(i.convert("RGBA")); al = a[..., 3].astype(np.int32); a[..., 3] = np.clip((al - 14) * 255 // 241, 0, 255); i = Image.fromarray(a)
    solid = Image.fromarray(((a[..., 3] > 90) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)); return i.crop(solid.getbbox())

save(Image.open(D + "/live/src/empty.png").convert("RGB"), "cliff", 84)
save(Image.open(D + "/live/src/phone.png").convert("RGB"), "phone", 82)
save(clear(Image.open(D + "/live/src/bus.png")), "bus", 88)

# The trunk's two straps would run through the question, so above the rail they are covered with the leather next to them.
c = np.array(Image.open(D + "/footer/src/cases.png").convert("RGBA")).astype(np.float32)
for x0, x1, src in ((434, 476, 482), (808, 850, 760)):
    w = x1 - x0; ease = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / 9, 0, 1)[None, :, None]
    c[272:447, x0:x1] = c[272:447, x0:x1] * (1 - ease) + c[272:447, src:src + w] * ease
c = clear(Image.fromarray(c.astype(np.uint8))); save(c.resize((c.width * 3 // 2, c.height * 3 // 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2)), "luggage", 88)
