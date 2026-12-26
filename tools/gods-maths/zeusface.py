# Zeus's 24 faces for the intro film (site/js/lib/sgfilm.js): python3 zeusface.py <renders> -> site/brand/gods/film/z0.webp to z23.webp
# The faces are LOOKS in tools/profile-chips/gods.js. First, from tools/profile-chips (about ten seconds a face; the denoiser needs it):
#   THREE=... node glb.cjs <renders> $(seq -s, -f "zeus-%g" 0 23)   and   python3 render.py <renders> <renders> 60 32 $(seq -f "zeus-%g" 0 23)
import os, sys
from PIL import Image
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/gods/film/")
for i in range(24): Image.open(f"{sys.argv[1]}/zeus-{i}.png").convert("RGBA").save(f"{O}z{i}.webp", quality=82, method=6)
