"""pack.py <renders dir>: puts Inside Job's table in front of the game's own mansion picture."""
import sys, os
from PIL import Image
d = sys.argv[1]; f = f"{d}/inside-job.png"
if os.path.exists(f):
    t = Image.open(f).convert("RGBA"); k = t.width/1600
    if t.getextrema()[3][0] < 255:
        r = Image.open(os.path.dirname(os.path.abspath(__file__))+"/../../site/brand/inside-job/room.webp").convert("RGBA"); q = .88; w = int(2088*q*k); r = r.resize((w, int(w*r.height/r.width)), 1); b = Image.new("RGBA", t.size, "#1a0806"); x, y, n = int((580-1044*q)*k), int((459+(-215-450)*q)*k), int(60*k); b.paste(r, (x, y)); b.paste(r.transpose(0), (x+w, y)); e = b.crop((0, y, b.width, y+n)).transpose(1)
        while y > 0: b.paste(e, (0, y-n)); y -= n; e = e.transpose(1)
        b.alpha_composite(t); b.convert("RGB").save(f)
