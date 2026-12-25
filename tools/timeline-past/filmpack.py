# The intro film's pictures: python filmpack.py <worlds.py renders> <guests: ../trivia-stories/hosts.cjs then ../profile-chips/render.py>  -> site/brand/timeline/film/*.webp
# The vortex and its letters come from logo/ (swirl.webp, and number 11 of vortex-logos.html as <renders>/letters.png)
import sys, os
from PIL import Image
D, G = sys.argv[1] + "/", sys.argv[2] + "/"; HERE = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(HERE, "../../site/brand/timeline/film/"); os.makedirs(O, exist_ok=True)
J = [(D + n + ".png", n, w, q) for n, w, q in (("home", 1920, 84), ("oven", 1440, 82), ("egypt", 1600, 82), ("shipb", 1200, 82), ("shipf", 1200, 84), ("moon", 780, 80), ("seat0", 480, 84), ("seat1", 480, 84), ("letters", 1280, 86))]
J += [(G + ("moon" if n == "spaceman" else n) + ".png", n, 600, 84) for n in ("pharaoh", "viking", "gudrun", "norman", "wig", "spaceman")] + [(HERE + "/logo/swirl.webp", "swirl", 900, 84)]
for f, n, w, q in J:
    if not os.path.exists(f): print("no", f); continue
    i = Image.open(f); i = i.convert("RGB" if n in ("home", "oven", "egypt") else "RGBA"); i = i if i.width <= w else i.resize((w, round(i.height*w/i.width)), Image.LANCZOS); i.save(O + n + ".webp", quality=q, method=5); print(n, i.size, os.path.getsize(O + n + ".webp")//1024, "KB")
