# python3 pack.py <renders dir>   packs the bare truss (rig_5, rig_1 from rig.cjs) and the pick (pick_fff3da) into site/brand/take-your-pick/*.webp.
# The cloth itself is drawn live by site/js/lib/cloth.js. The rigs get a soft shadow here, with room round it so it never ends in a hard edge.
import sys
from pathlib import Path
from PIL import Image, ImageFilter
D = Path(sys.argv[1]); O = Path(__file__).resolve().parents[2] / "site/brand/take-your-pick"; O.mkdir(parents=True, exist_ok=True)
for n in ("rig_5", "rig_1"):
    im = Image.open(D / f"{n}.png").convert("RGBA"); a = im.getchannel("A").filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * .45))
    m = Image.new("L", im.size, 0); m.paste(a, (0, 9)); s = Image.new("RGBA", im.size, (50, 10, 60, 0)); s.putalpha(m); s.alpha_composite(im)
    o = O / f"{n.replace('_', '')}.webp"; s.save(o, quality=88, method=6); print(o.name, s.size, o.stat().st_size)
if (D / "pk.png").exists(): Image.open(D / "pk.png").convert("RGBA").save(O / "pick.webp", quality=90, method=6)
