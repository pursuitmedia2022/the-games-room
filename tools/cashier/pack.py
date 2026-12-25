"""pack.py <renders dir>: puts Inside Job's table in front of the game's own mansion picture."""
import sys, os
from PIL import Image
d = sys.argv[1]; f = f"{d}/inside-job.png"
if os.path.exists(f):
    t = Image.open(f).convert("RGBA"); k = t.width/1600
    if t.getextrema()[3][0] < 255:
        r = Image.open(os.path.dirname(os.path.abspath(__file__))+"/../../site/brand/inside-job/room.webp").convert("RGBA"); w = int(2088*k); r = r.resize((w, int(w*r.height/r.width)), 1); b = Image.new("RGBA", t.size, "#1a0806"); b.paste(r, (int(-464*k), int(-215*k))); b.alpha_composite(t); b.convert("RGB").save(f)
