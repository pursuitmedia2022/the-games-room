# The biting shark's pictures: python3 bitepack.py <folder with s1 .66 .33 0 and f1 ... (bite.py)> <out dir>
#   bite-s0..3 = from the side, bite-f0..3 = from the front, bite-l0..3 = just its lower jaw and teeth, for in front of whoever is in the mouth (0 = wide open, 3 = shut)
import sys
import numpy as np
from PIL import Image, ImageFilter
R, O = sys.argv[1:3]
for i, j in enumerate(("1", ".66", ".33", "0")):
    Image.open(f"{R}/s{j}.png").convert("RGBA").save(f"{O}/bite-s{i}.webp", quality=84, method=6)
    f = Image.open(f"{R}/f{j}.png").convert("RGBA"); f.save(f"{O}/bite-f{i}.webp", quality=84, method=6)
    lip = np.asarray(Image.open(f"{R}/f{j}-lip.png").convert("RGBA")).astype(int); a = np.asarray(f).astype(int)
    m = (lip[..., 3] > 128) & (np.abs(lip[..., :3]-a[..., :3]).max(-1) < 26)  # the jaw where nothing hides it
    m = Image.fromarray((m*255).astype("uint8")).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.7)); al = np.minimum(np.asarray(m), a[..., 3]).astype("uint8")
    q = f.copy(); q.putalpha(Image.fromarray(al)); q.save(f"{O}/bite-l{i}.webp", quality=84, method=6); print(i, f.size, q.getbbox())
