"""filmpack.py <filmsets renders> <hosts dir>: the intro film's scenery and a bigger Phantom -> site/brand/sound-check/film/*.webp"""
import sys
from pathlib import Path
from PIL import Image
R, Q = Path(sys.argv[1]), Path(sys.argv[2]); O = Path(__file__).resolve().parents[2]/"site/brand/sound-check/film"; O.mkdir(parents=True, exist_ok=True)
for n in ("lair", "crypt"): Image.open(R/f"{n}.png").convert("RGB").resize((1440, 810), Image.LANCZOS).save(O/f"{n}.webp", quality=80, method=6)
Image.open(R/"front.png").save(O/"front.webp", quality=84, method=6)
for n, w in (("curtain", 640), ("candle3", 260), ("chandelier", 800)):
    i = Image.open(R/f"{n}.png"); i = i.crop(i.getbbox()); i = i.resize((w, round(i.height*w/i.width)), Image.LANCZOS); i.save(O/f"{n}.webp", quality=84, method=6); print(n, i.size)
for n, to in (("phantom", "phantom"), ("sing", "sing"), ("ooh", "ooh")): Image.open(Q/f"{n}.png").crop((270, 350, 930, 1200)).save(O/f"{to}.webp", quality=84, method=6)
print(sum(p.stat().st_size for p in O.glob("*.webp"))//1024, "KB")
