"""ends.py : Ride the Bus's end-of-game set, "Best seat" (Kevin's pick 2026-12-26, "Bus one"). The winner sits on the luggage on the roof, everybody else rides inside, best at the
back like in the game. Writes site/brand/ends/ride-the-bus-*.webp and its part of site/js/data/endsets.js. Made only from the game's own pictures (bus, luggage)."""
import os, re, json
from PIL import Image, ImageDraw, ImageFilter
SITE = os.path.dirname(os.path.abspath(__file__)) + "/../../site"; JS = SITE + "/js/data/endsets.js"; G = "ride-the-bus"; K = 1.6; X0, Y0, W, H = 200, 196, 880, 550
pic = lambda n: Image.open(f"{SITE}/brand/ride-the-bus/{n}.webp").convert("RGBA"); bus, bags = pic("bus"), pic("luggage")
teal, tan = bags.crop((22, 7, 406, 297)), bags.crop((1560, 0, 1902, 296))
new = lambda: Image.new("RGBA", (round(W * K), round(H * K)))
def put(c, i, x, y, w, turn=0):
    i = i.resize((round(w * K), round(w * i.height / i.width * K)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True); t = new(); t.paste(i, (round((x - X0) * K), round((y - Y0) * K))); c.alpha_composite(t)
def shade(c, x, y, w, h=26):
    t = new(); ImageDraw.Draw(t).ellipse([(x - X0 - w / 2) * K, (y - Y0 - h / 2) * K, (x - X0 + w / 2) * K, (y - Y0 + h / 2) * K], fill=(0, 0, 0, 120)); c.alpha_composite(t.filter(ImageFilter.GaussianBlur(7 * K)))
def save(c, name):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(f"{SITE}/brand/ends/{G}-{name}.webp", quality=86, method=6)
    return [round(b[0] / K + X0, 1), round(b[1] / K + Y0, 1), round((b[2] - b[0]) / K, 1), round((b[3] - b[1]) / K, 1)]
SEAT = [round(215 + s * 850 / 1335, 1) for s in (260, 381, 498, 615, 725, 838, 954, 1071)]
SIT = [[], [3], [2, 5], [1, 3, 5], [0, 2, 4, 6], [0, 1, 3, 4, 6], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6, 7]] # which seats are taken
sets = {}; c = new(); shade(c, 640, 640, 800); put(c, tan, 532, 342, 106, 2); put(c, teal, 640, 344, 110, -2); put(c, bus, 215, 406, 850)
for n in range(9):
    e = {"b": save(c, str(n)), "w": [640, 316], "cw": [640, 418]}
    if n: e["s"] = [[SEAT[i], 524] for i in SIT[n]]; e["c"] = [[SEAT[i], 692 if n > 4 and j % 2 else 650] for j, i in enumerate(SIT[n])] # five or more: the names take turns, high and low
    sets[str(n)] = e
c = new(); shade(c, 640, 640, 220, 20); put(c, tan, 522, 542, 118, 2); put(c, teal, 638, 544, 122, -2); sets["w"] = {"b": save(c, "w"), "w": [640, 516], "cw": [640, 600]} # the winner's phone
c = new(); shade(c, 640, 640, 100, 14); put(c, teal, 585, 558, 110); sets["l"] = {"b": save(c, "l"), "s": [[640, 536]], "c": [[640, 650]]} # everybody else's
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
