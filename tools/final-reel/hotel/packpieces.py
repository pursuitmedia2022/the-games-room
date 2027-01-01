"""The cut out pieces the hotel scenes are built from (lib/reelpop.js): cuts them out of the painted sheets s1 to s7.
python3 packpieces.py <project files>/concepts/final-reel/new-york/hotel/unfolding/src"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as N
S = Path(sys.argv[1]); O = Path(__file__).resolve().parents[3] / "site/brand/final-reel/ny/pop"; O.mkdir(parents=True, exist_ok=True)
P = {  # piece: sheet, a point inside it, how tall it is in the picture (the pictures are 1280 x 720; saved half as big again for a 1080 screen)
 "shark": ("s1", 280, 800, 420), "waves": ("s1", 1100, 1000, 170), "weed": ("s1", 1900, 1000, 330),
 "hotel": ("s2", 370, 800, 540), "key": ("s2", 990, 400, 300), "die": ("s2", 1600, 300, 300), "bend": ("s2", 880, 1000, 230), "steps": ("s2", 1600, 1000, 175),
 "feather1": ("s3", 195, 700, 500), "feather2": ("s3", 530, 700, 500), "dial": ("s3", 1100, 450, 330), "moon": ("s3", 1770, 300, 380), "pointer": ("s3", 1106, 900, 260), "arrow": ("s3", 1750, 1000, 260),
 "poodle": ("s4", 880, 900, 540), "brolly": ("s4", 1500, 200, 240), "tub": ("s4", 330, 960, 510), "lamp": ("s4", 1935, 900, 480), "storm": ("s4", 1460, 950, 170),
 "saucer": ("s5", 450, 250, 290), "arch": ("s5", 1430, 900, 540), "planet": ("s5", 1130, 200, 130), "ice": ("s5", 250, 950, 380), "door": ("s5", 940, 1000, 300),
 "boiler": ("s6", 380, 700, 510), "bolt": ("s6", 960, 300, 250), "dusk": ("s6", 1580, 450, 330), "cactus": ("s6", 980, 900, 250), "rock": ("s6", 1500, 950, 360), "weedball": ("s6", 1890, 800, 100),
 "clock": ("s7", 370, 350, 480), "hand": ("s7", 950, 300, 200), "stairs": ("s7", 1700, 400, 420), "pearl": ("s7", 260, 900, 200), "stand": ("s7", 970, 1050, 180), "string": ("s7", 1550, 920, 110)}
def save(im, h, n):
    k = min(1, h * 1.5 / im.height); im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(O / f"{n}.webp", quality=86, method=6)
sheets = {}
for n, (sh, x, y, h) in P.items():
    if sh not in sheets:
        a = np.array(Image.open(S / f"{sh}.png").convert("RGBA")); sheets[sh] = a, N.label(N.binary_dilation(a[..., 3] > 10, iterations=2))[0]
    a, l = sheets[sh]; w = l[y - 25:y + 25, x - 25:x + 25]; k = np.bincount(w[w > 0]).argmax(); b = a.copy(); b[l != k] = 0; im = Image.fromarray(b); save(im.crop(im.getbbox()), h, n); print(n, im.crop(im.getbbox()).size)
# the pigeon in three, so that its wings can open
a, l = sheets["s1"]; k = np.bincount(l[200:260, 980:1080].ravel())[1:].argmax() + 1; b = a.copy(); b[l != k] = 0; yy, xx = np.mgrid[:1152, :2048]
dx = np.where(xx < 1025, 1025 - xx, xx - 1035); wing = (dx > 104) & (yy < np.clip(536 - np.clip(257 - dx, 0, None) * .35, 0, 536))
box = Image.fromarray(b).getbbox(); print("pigeon", box)
for n, m in (("pigeon", ~wing), ("wingl", wing & (xx < 1030)), ("wingr", wing & (xx >= 1030))):
    c = b.copy(); c[~m] = 0; im = Image.fromarray(c).crop(box); save(im, 350, n)
bub = a.copy(); bub[:, :1560] = 0; bub[:, 1700:] = 0; bub[:530] = 0; bub[812:] = 0; im = Image.fromarray(bub); save(im.crop(im.getbbox()), 170, "bubbles")
print(sum(p.stat().st_size for p in O.glob("*.webp")) // 1024, "KB")
