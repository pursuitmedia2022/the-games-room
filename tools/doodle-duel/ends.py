"""ends.py <project files>/concepts/doodle-duel : Doodle Duel's end-of-game set, "On the Wall" (Kevin's pick 2026-12-26). The winner is up on a slab of cave wall in a painted sun with the
stick people dancing round, and everybody else gets a rock. Writes site/brand/ends/doodle-duel-*.webp and its part of site/js/data/endsets.js. The stick people are the film's own (cashier/src/a)."""
import os, re, sys, json, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
SITE = os.path.dirname(os.path.abspath(__file__)) + "/../../site"; SRC = sys.argv[1] + "/cashier/src/a/"; JS = SITE + "/js/data/endsets.js"; G = "doodle-duel"; K = 1.6; X0, Y0, W, H = 200, 150, 880, 600; RED = (163, 32, 15, 235)
wall, rock = [Image.open(f"{SITE}/brand/doodle-duel/{n}.webp").convert("RGBA") for n in ("wall", "stone")]; pic = lambda n: Image.open(SRC + n + ".webp").convert("RGBA")
new = lambda: Image.new("RGBA", (round(W * K), round(H * K))); q = lambda x, y: ((x - X0) * K, (y - Y0) * K)
def put(c, i, x, y, w, turn=0, flip=False, h=None):
    if flip: i = i.transpose(Image.FLIP_LEFT_RIGHT)
    i = i.resize((round(w * K), round((h or w * i.height / i.width) * K)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True); t = new(); t.paste(i, tuple(map(round, q(x, y)))); c.alpha_composite(t)
def shade(c, x, y, w, h=26):
    t = new(); ImageDraw.Draw(t).ellipse([*q(x - w / 2, y - h / 2), *q(x + w / 2, y + h / 2)], fill=(0, 0, 0, 120)); c.alpha_composite(t.filter(ImageFilter.GaussianBlur(7 * K)))
def slab(c, x, y, w, h, seed=5):
    """A piece of the cave wall, broken off all the way round."""
    r = random.Random(seed); p = []
    for a, b, d, e in ((0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1), (0, 1, 0, 0)):
        n = round((w if b == e else h) / 24)
        for i in range(n):
            t = (i + r.random() * .5) / n; k = r.random() * 9 + (16 * (1 - min(t, 1 - t) / .12) if min(t, 1 - t) < .12 else 0) # rounder at the corners
            px, py = a + (d - a) * t, b + (e - b) * t; p.append((x + px * w + (k if a == d == 0 else -k if a == d == 1 else 0), y + py * h + (k if b == e == 0 else -k if b == e == 1 else 0)))
    m = Image.new("L", (round(W * K), round(H * K))); ImageDraw.Draw(m).polygon([q(*i) for i in p], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.2))
    side = Image.new("RGBA", m.size, (74, 38, 16, 255)); s = new(); s.paste(side, (0, round(9 * K)), m); face = new(); f = wall.crop((60, 60, 830, 60 + round(770 * h / w))).resize((round(w * K), round(h * K)), Image.LANCZOS); face.paste(f, tuple(map(round, q(x, y))))
    rim = ImageChops.subtract(m, ImageChops.offset(m.filter(ImageFilter.GaussianBlur(3)), 0, round(3 * K))); low = ImageChops.subtract(m, m.filter(ImageFilter.GaussianBlur(16 * K)).point(lambda v: min(255, v * 2 - 250) if v > 125 else 0))
    face.alpha_composite(Image.merge("RGBA", [Image.new("L", m.size, v) for v in (60, 26, 8)] + [low.point(lambda v: v * 3 // 5)])); face.alpha_composite(Image.merge("RGBA", [Image.new("L", m.size, v) for v in (255, 226, 170)] + [rim.point(lambda v: v * 2 // 3)])); s.paste(face, (0, 0), m)
    d = new(); d.paste((0, 0, 0, 130), (0, round(16 * K)), m); c.alpha_composite(d.filter(ImageFilter.GaussianBlur(9 * K))); c.alpha_composite(s)
def sun(c, x, y, r):
    t = new(); d = ImageDraw.Draw(t); v = random.Random(3)
    for i in range(18):
        a = i * math.pi / 9 + v.uniform(-.03, .03); s, e = r * v.uniform(.98, 1.04), r * (1.42 if i % 2 else 1.22) * v.uniform(.96, 1.04)
        for j in range(26): u = j / 25; z = s + (e - s) * u; w = (6.4 - 2.6 * u) * r / 92 * v.uniform(.9, 1.1); d.ellipse([*q(x + math.cos(a) * z - w, y + math.sin(a) * z - w), *q(x + math.cos(a) * z + w, y + math.sin(a) * z + w)], fill=RED)
    rub = Image.effect_noise(t.size, 60).point(lambda v: 90 if v > 186 else 255); on = c.getchannel("A").point(lambda v: 255 if v > 250 else 0).filter(ImageFilter.MinFilter(9)); t.putalpha(ImageChops.multiply(ImageChops.multiply(t.getchannel("A"), rub), on)); c.alpha_composite(t) # none of it off the edge
def save(c, name):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(f"{SITE}/brand/ends/{G}-{name}.webp", quality=86, method=6)
    return [round(b[0] / K + X0, 1), round(b[1] / K + Y0, 1), round((b[2] - b[0]) / K, 1), round((b[3] - b[1]) / K, 1)]
S = {n: pic("s_" + n) for n in "rwbk"}; sets = {}; base = new(); slab(base, 330, 206, 620, 350); sun(base, 640, 340, 96)
for n, x, y, w, f in (("r", 372, 300, 112, 0), ("w", 800, 288, 112, 1), ("b", 470, 408, 68, 0), ("k", 748, 402, 66, 1)): put(base, S[n], x, y, w, flip=f)
for n in range(9):
    c = base.copy(); gap = 112 if n < 8 else 102; at = [640 + (i - (n - 1) / 2) * gap for i in range(n)]
    for i, x in enumerate(at): shade(c, x, 648, 100, 14); put(c, rock, x - 50, 596, 100, (2, -1, -2, 1, -1, 2, -2, 1)[i], h=50)
    e = {"b": save(c, str(n)), "w": [640, 342], "cw": [640, 446]}
    if n: e["s"] = [[x, 572] for x in at]; e["c"] = [[x, 672] for x in at]
    sets[str(n)] = e
c = new(); slab(c, 500, 400, 280, 230, 9); sun(c, 640, 500, 70); sets["w"] = {"b": save(c, "w"), "w": [640, 502], "cw": [640, 596]} # the winner's phone
c = new(); shade(c, 640, 632, 130, 16); put(c, rock, 575, 566, 130, 1, h=64); sets["l"] = {"b": save(c, "l"), "s": [[640, 536]], "c": [[640, 660]]} # everybody else's
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
