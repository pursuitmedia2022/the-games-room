"""The clouds behind Zeus's words on the how-to-play page: site/brand/gods/more/say-*.webp. Built from the game's own painted clouds (film/cloud0-3), whitened, with a calm middle to read on.
Run: python3 tools/gods-maths/briefclouds.py [preview.png]"""
import sys, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops, ImageOps
R = Path(__file__).resolve().parents[2] / "site/brand/gods"
SRC = [Image.open(R / f"film/cloud{i}.webp").convert("RGBA") for i in range(4)]
def white(im):
    a = im.getchannel("A"); rgb = im.convert("RGB"); g = ImageOps.grayscale(rgb)
    tint = ImageOps.colorize(g, (112, 136, 196), (255, 255, 255), mid=(214, 226, 250), blackpoint=95, midpoint=175, whitepoint=228)
    out = Image.blend(tint, ImageEnhance.Brightness(rgb).enhance(1.12), .22).convert("RGBA"); out.putalpha(a); return out
PUFF = [white(s) for s in SRC]
def cloud(W, H, seed, core, big=1, calmer=1):
    """One big bank of cloud, W x H. core: how much of it the calm middle takes (across, down)."""
    r = random.Random(seed); c = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    def put(x, y, pw, up=1.0):
        s = PUFF[r.randrange(4)]; s = ImageOps.mirror(s) if r.random() < .5 else s; pw = int(pw); ph = int(s.height * pw / s.width * up); s = s.resize((pw, ph), Image.LANCZOS); c.alpha_composite(s, (max(0, min(W - pw, int(x - pw / 2))), max(0, min(H - ph, int(y - ph / 2)))))
    # a rounded shape, fuller than an ellipse and flatter underneath
    half = lambda v: (1 - abs(v) ** 2.6) ** (1 / 2.2)
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m); a, b = W * core[0] / 2, H * core[1] / 2
    d.polygon([(W / 2 + sx * a * half(v), H * .52 + v * b) for sx, vs in ((1, [i / 60 for i in range(-60, 61)]), (-1, [i / 60 for i in range(60, -61, -1)])) for v in vs], fill=255); soft = m.filter(ImageFilter.GaussianBlur(H * .035))
    base = Image.merge("RGBA", (*Image.new("RGB", (W, H), (240, 245, 255)).split(), soft)); c.alpha_composite(base)
    rows = 9
    for j in range(rows):
        v = -1 + 2 * j / (rows - 1); w = a * max(.42, half(v * .93)); n = max(2, round(w * 2 / (W * .2))); y = H * .52 + v * b * .98
        for i in range(n):
            t = -1 + 2 * i / (n - 1); size = big * W * r.uniform(.30, .40) * (1 if abs(t) > .8 or abs(v) > .7 else .9); put(W / 2 + t * w * .86, y + r.uniform(-.02, .02) * H, size, r.uniform(1.15, 1.4))
    q = .9 * calmer; calm = m.resize((int(W * q), int(H * .84))); cm = Image.new("L", (W, H), 0); cm.paste(calm, (int(W * (1 - q) / 2), int(H * .52 - H * .84 * .52))); cm = cm.filter(ImageFilter.GaussianBlur(H * .045)).point(lambda p: int(p * .93))
    c.alpha_composite(Image.merge("RGBA", (*Image.new("RGB", (W, H), (253, 254, 255)).split(), cm))); return c
made = {"wide": cloud(1960, 1360, 11, (.80, .80)), "tall": cloud(1000, 1240, 7, (.80, .84), 1.45, .98)}
for k, im in made.items(): im.save(R / f"more/say-{k}.webp", quality=88, method=6)
if len(sys.argv) > 1:
    bg = Image.open(R / "film/olympus.webp").convert("RGBA").resize((1700, 800)); bg.alpha_composite(made["wide"].resize((980, 680)), (20, 60)); bg.alpha_composite(made["tall"].resize((500, 590)), (1100, 100)); bg.convert("RGB").save(sys.argv[1])
