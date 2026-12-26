"""The Golden Cup, the end-of-game page of Balls Deep, put together from the game's own cup and pizza box.
Usage: python3 tools/balls-deep/cashier.py <empty dir> && python3 tools/cashier/pack.py <same dir>
Also writes site/brand/ends/balls-deep-gold.webp (one for each winner) and -gold-front.webp (its front, over the winner's chip)."""
import sys, json, os
from PIL import Image, ImageDraw, ImageFilter, ImageOps
O = sys.argv[1] + "/"; os.makedirs(O, exist_ok=True)
R = os.path.dirname(os.path.abspath(__file__)) + "/../../site/brand/"; K = 2
BIG, SMALL = (.12, .68, .16, .86), (.29, .51, .3, .84)  # the parts of the page that pack.py expects

def trim(im): return im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
cup, box = (trim(Image.open(f"{R}balls-deep/{n}.webp").convert("RGBA")) for n in ("cup", "box"))

def gold(p):
    rgb = p.convert("RGB"); red = rgb.convert("HSV").split()[1].point(lambda v: min(255, max(0, (v - 110) * 3)))
    below = Image.new("L", p.size); ImageDraw.Draw(below).rectangle((0, int(p.height * .13), p.width, p.height), fill=255)  # not the beer
    q = Image.composite(ImageOps.colorize(rgb.split()[0], (70, 34, 0), (255, 240, 170), (236, 164, 30), 0, 255, 150), rgb, Image.composite(red, Image.new("L", p.size), below))
    q.putalpha(p.getchannel("A")); return q

def front(p):
    """The cup without the back of its rim, so a chip can sit in it."""
    m = Image.new("L", p.size, 255); d = ImageDraw.Draw(m); w, h = p.size
    d.rectangle((0, 0, w, .115 * h), fill=0); d.ellipse((w * .055, .03 * h, w * .945, .2 * h), fill=0)
    q = p.copy(); q.putalpha(Image.composite(p.getchannel("A"), Image.new("L", p.size), m.filter(ImageFilter.GaussianBlur(1)))); return q

class Page:
    def __init__(s, part): s.x, s.y = part[0] * 1600, part[2] * 900; s.im = Image.new("RGBA", (round((part[1] - part[0]) * 1600 * K), round((part[3] - part[2]) * 900 * K)))
    def put(s, p, x, bottom, w, h=None):
        h = h or w * p.height / p.width; s.im.alpha_composite(p.resize((round(w * K), round(h * K)), Image.LANCZOS), (round((x - w / 2 - s.x) * K), round((bottom - h - s.y) * K)))

def save(name, a, f, spots):
    a.im.save(O + name + ".png", compress_level=1); f.im.save(O + name + "-front.png", compress_level=1)
    json.dump({k: (x / 1600, y / 900) for k, (x, y) in spots.items()}, open(O + name + ".json", "w")); open(O + name + ".done", "w").close()

G = gold(cup)
for n in range(9):  # n = the others, in red cups along the edge of the pizza box
    a, f, gap = Page(BIG), Page(BIG), 100 if n == 8 else 112; a.put(box, 640, 746, 824, 80); spots = {"w": (640, 346), "cw": (640, 448)}
    for i in range(n):
        x = 640 + (i - (n - 1) / 2) * gap; a.put(cup, x, 682, 92); f.put(front(cup), x, 682, 92); spots |= {f"s{i}": (x, 560), f"c{i}": (x, 694)}
    save(f"balls-deep-{n}", a, f, spots)
# the players' own phones: one cup on its own
for name, p, w, y in (("w", G, 240, 440), ("l", cup, 150, 540)):
    a, f = Page(SMALL), Page(SMALL); a.put(box.crop((0, 0, 760, box.height)), 640, 746, 340, 80); a.put(p, 640, 684, w); f.put(front(p), 640, 684, w)
    save("balls-deep-" + name, a, f, {"w": (640, 684 - w * cup.height / cup.width - w * .1)} if name == "w" else {"s0": (640, 684 - w * cup.height / cup.width - 4)})
G.resize((480, round(480 * G.height / G.width)), Image.LANCZOS).save(R + "ends/balls-deep-gold.webp", quality=88, method=6)
front(G).resize((480, round(480 * G.height / G.width)), Image.LANCZOS).save(R + "ends/balls-deep-gold-front.webp", quality=88, method=6)
