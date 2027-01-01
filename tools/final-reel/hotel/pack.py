# Final Reel's hotel scenes: the paintings and the cast become site/brand/final-reel/ny/scenes/*.webp (lib/reelscenes.js puts them together).
# usage: python3 pack.py <project files concepts/final-reel/new-york/hotel/artworks/no-boxes/src>
# The paintings are ElevenLabs flow 3RtY1j6rQEAkVzJqlQNL; the cast is tools/profile-chips/hotel.js, rendered at 60%. Every chip gets a thin gold rim and a soft shadow, baked in so a TV has no filters to draw.
import sys, os, numpy as np
from PIL import Image as I, ImageFilter as F
S = sys.argv[1] + "/"; O = os.path.dirname(os.path.abspath(__file__)) + "/../../../site/brand/final-reel/ny/scenes/"; os.makedirs(O, exist_ok=True)
for n in "in1 in2 in3 in4 green pigeon shower shark moon stairs dog door twins saucer clock heist rain boiler duel pearl".split(): I.open(S + f"W-{n}.png").convert("RGB").resize((1280, 720), I.LANCZOS).save(O + n + ".webp", quality=84, method=6)
I.open(S + "W-win.png").convert("RGB").resize((1920, 1080), I.LANCZOS).save(O + "win.webp", quality=84, method=6)
def flat(a, c): return I.merge("RGBA", [I.new("L", a.size, v) for v in c] + [a])
for f in sorted(os.listdir(S + "chips")):
    m = I.open(S + "chips/" + f).convert("RGBA"); a = m.split()[3]
    rim = a.filter(F.MaxFilter(5)).filter(F.GaussianBlur(1.1)).point(lambda v: int(v * .85)); sh = I.new("L", a.size); sh.paste(a.filter(F.GaussianBlur(11)).point(lambda v: int(v * .6)), (0, 15))
    o = I.alpha_composite(I.alpha_composite(flat(sh, (0, 0, 0)), flat(rim, (222, 170, 78))), m); o.resize((600, 686), I.LANCZOS).save(O + f[:-4] + ".webp", quality=86, method=6)
    if f == "drip.png": flat(a.filter(F.GaussianBlur(4)).point(lambda v: v // 2), (6, 14, 16)).resize((480, 549), I.LANCZOS).save(O + "drip-shade.webp", quality=80)
I.open(S + "claws.png").convert("RGBA").save(O + "claws.webp", quality=88)
