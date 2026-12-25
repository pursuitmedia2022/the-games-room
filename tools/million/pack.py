"""pack.py <renders dir>: the vault, the 13 tank levels (soft edges, so they sit on the vault without a seam), the notes and the phone -> webp."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
R, O = Path(sys.argv[1]), Path(__file__).resolve().parents[2]/"site/brand/last-million"; O.mkdir(parents=True, exist_ok=True)
Image.open(R/"potB.png").convert("RGB").save(O/"vault.webp", quality=84, method=6)
Image.open(R/"potp.png").convert("RGB").save(O/"phone.webp", quality=78, method=6)
def glare(im):
    """Takes the lamp's round reflection off the glass, just under the ring (it adds the same light to every level)."""
    a = np.asarray(im).astype(float); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; r = np.hypot((xx-275)/41.5, (yy-97)/31.5)
    a0 = np.asarray(Image.open(R/"tank0.png").convert("RGB")).astype(float); low = (yy > 74) & (yy < 90)
    add = np.median(a0[low & (r < .9)], 0) - np.median(a0[low & (r > 1.08) & (r < 1.5)], 0)
    a -= np.clip((1.03-r)/.08, 0, 1)[..., None]*np.clip((yy-66)/4, 0, 1)[..., None]*add
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
for i in range(13):
    im = glare(Image.open(R/f"tank{i}.png").convert("RGB")); w, h = im.size; f = 26
    x = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]; y = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]
    im.putalpha(Image.fromarray((np.clip(x/f, 0, 1)*np.clip(y/f, 0, 1)*255).astype(np.uint8))); im.save(O/f"tank{i}.webp", quality=82, method=6)
for i in (0, 1, 2, 5): n = Image.open(R/f"note{i}.png"); n.crop(n.getbbox()).save(O/f"note{i}.webp", quality=84, method=6)
print(sum(p.stat().st_size for p in O.glob("*.webp"))//1024, "KB")
