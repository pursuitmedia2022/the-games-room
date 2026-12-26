# The pictures for Last Orders' two films (site/js/lib/lofilm.js): python filmpack.py <folder with the originals>  -> site/brand/last-orders/film/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) and the goat's render (tools/profile-chips) are in the project files, concepts/last-orders/film/src. Needs pillow.
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/last-orders/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, n, q=82): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
read = lambda n: Image.open(D + n + ".png")
o = read("outside").convert("RGB").resize((1600, 900), Image.LANCZOS); save(o, "outside", 84)
save(o.crop((690, 252, 801, 564)), "doorl", 86); save(o.crop((801, 252, 919, 564)), "doorr", 86)
r = read("room").convert("RGB").resize((1600, 900), Image.LANCZOS) # it is night outside, so the daylight in the windows goes
m = Image.new("L", (1600, 900)); d = ImageDraw.Draw(m)
for p in ([(0, 40), (50, 56), (50, 312), (0, 306)], [(944, 190), (990, 176), (990, 362), (958, 362), (944, 330)]): d.polygon(p, fill=255)
bright = r.convert("L").point(lambda v: max(0, min(255, (v - 105) * 4))); m = ImageChops.multiply(m, bright).filter(ImageFilter.GaussianBlur(1.2))
save(Image.composite(ImageChops.multiply(r, Image.new("RGB", r.size, (44, 62, 122))), r, m), "room", 84)
p = read("props"); clear = lambda i: (i.putalpha(i.getchannel("A").point(lambda v: max(0, round((v - 24) * 255 / 231)))), i)[1]
for n, b, w in (("fiddle", (30, 10, 265, 590), 200), ("bow", (268, 30, 350, 590), 70), ("accordion", (460, 120, 1080, 590), 420), ("banjo", (1160, 10, 1450, 600), 220), ("drum", (1530, 90, 2020, 590), 330), ("table", (10, 700, 1262, 1110), 1000), ("wave", (1266, 590, 2046, 1140), 780)):
    c = clear(p.crop(b)); c = c.crop(c.getchannel("A").getbbox()); save(c.resize((w, round(w * c.height / c.width)), Image.LANCZOS), n, 86)
save(read("goat").crop((120, 380, 1080, 1360)).resize((640, 653), Image.LANCZOS), "goat", 88) # his chip is 367 wide here, its middle at 320, 347
# the winner's film: the whole pub at night, a jet of beer, bits of roof, the moon and a tablecloth parachute
save(read("wide").convert("RGB").resize((1920, 1080), Image.LANCZOS), "wide", 84); p = read("props2")
for n, b, w in (("jet", (0, 0, 690, 1152), 560), ("chute", (700, 0, 1343, 646), 520), ("moon", (780, 646, 1262, 1116), 420), ("bit0", (1343, 37, 1742, 462), 220), ("bit1", (1710, 70, 2040, 375), 210), ("bit2", (1749, 424, 2012, 786), 170), ("bit3", (1337, 466, 1723, 770), 200), ("bit4", (1337, 800, 1722, 1112), 220), ("bit5", (1736, 804, 2036, 1124), 190)):
    c = clear(p.crop(b)); c = c.crop(c.getchannel("A").getbbox()); save(c.resize((w, round(w * c.height / c.width)), Image.LANCZOS), n, 86)
