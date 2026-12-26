"""pack.py <renders dir>: the laboratory, the tank's parts and the Professor -> site/brand/truth-machine/*.webp"""
import sys
from pathlib import Path
from PIL import Image
R, O = Path(sys.argv[1]), Path(__file__).resolve().parents[2]/"site/brand/truth-machine"; O.mkdir(parents=True, exist_ok=True)
for n, q in (("room", 84), ("phone", 78)): Image.open(R/f"{n}.png").convert("RGB").save(O/f"{n}.webp", quality=q, method=6)
for n in ("tub", "glass", "goo", "top", "nozzle", "cap", "puddle"): Image.open(R/f"{n}.png").save(O/f"{n}.webp", quality=86, method=6)
F = O/"film"; F.mkdir(exist_ok=True); Image.open(R/"disco.png").convert("RGB").save(F/"disco.webp", quality=84, method=6)   # the music video's own
for n in ("dial", "drip", "splat"): Image.open(R/f"{n}.png").save(F/f"{n}.webp", quality=84, method=6)
p = Image.open(R/"prof.png"); p = p.crop(p.getbbox()); p.thumbnail((360, 360), Image.LANCZOS); p.save(O/"prof.webp", quality=88, method=6)
print(sum(f.stat().st_size for f in O.rglob("*.webp"))//1024, "KB")
