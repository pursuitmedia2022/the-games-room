"""pack.py <renders dir>: puts Inside Job's table in front of the game's own mansion picture."""
import sys, os
from PIL import Image
d = sys.argv[1]; f = f"{d}/inside-job.png"
if os.path.exists(f):
    t = Image.open(f).convert("RGBA"); k = t.width/1600
    if t.getextrema()[3][0] < 255:
        r = Image.open(os.path.dirname(os.path.abspath(__file__))+"/../../site/brand/inside-job/room.webp").convert("RGBA").crop((625, 350, 1775, 1010)); q = 2088*.88/2400; b = Image.new("RGBA", t.size)  # the wall and chairs, inside the wooden frame
        b.paste(r.resize((int(r.width*q*k), int(r.height*q*k)), 1), (int((580-575*q)*k), int((459-585+350*q)*k))); b.alpha_composite(t); b.save(f)
