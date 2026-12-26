# Zeus's faces for the two films (site/js/lib/sgfilm.js), and his thunderbolt: python3 zeusface.py <renders> -> site/brand/gods/film/z0 to z23 (intro), r0 to r15 (winner's film, no thunderbolt on his cloud) and bolt.webp
# The faces are LOOKS and ROBBED in tools/profile-chips/gods.js. First, from tools/profile-chips (about ten seconds a face; the denoiser needs it):
#   ids: $(seq -f "zeus-%g" 0 23) $(seq -f "robbed-%g" 0 15) bolt
#   THREE=... node glb.cjs <renders> <ids with commas>   and   python3 render.py <renders> <renders> 60 32 <ids>
# Only what is in <renders> is made again.
import os, sys
from PIL import Image
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/gods/film/")
for old, new, n in (("zeus-", "z", 24), ("robbed-", "r", 16), ("bolt", "bolt", 1)):
    for i in range(n):
        k = "" if n == 1 else i; f = f"{sys.argv[1]}/{old}{k}.png"
        if not os.path.exists(f): continue
        p = Image.open(f).convert("RGBA"); (p.crop(p.getbbox()) if n == 1 else p).save(f"{O}{new}{k}.webp", quality=82, method=6)
