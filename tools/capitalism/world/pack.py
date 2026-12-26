# Puts the finished pictures into the game: python pack.py <renders folder> [only these...]
# needs A-wide/mid/tall.png + lay-*.json (luxe.py atlas), glass.png, st/*.png (stage.py, ALONE=1), nm/*.png (names.py), gem/*.png, cast/*.png, tok/*.png
import sys, os, json
from PIL import Image, ImageDraw, ImageFilter, ImageChops
R = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), "../../../site/brand/capitalism")
ONLY = sys.argv[2:]   # e.g. "tile/tall" or "gem": just the pictures whose name starts so
def save(im, name, q=84):
    if ONLY and not name.startswith(tuple(ONLY)): return
    p = f"{OUT}/{name}.webp"; os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, quality=q, method=6)
for n in ("wide", "mid", "tall"):
    if not os.path.exists(f"{R}/A-{n}.png"): continue
    im = Image.open(f"{R}/A-{n}.png").convert("RGB"); D = json.load(open(f"{R}/lay-{n}.json")); k = im.width/(D["BW"]+16)
    for i, (x, y, w, h, _) in enumerate(D["RECTS"]):   # each tile cut out with its own rounded corners
        a, b, c, d = (x+9)*k, (y+9)*k, (x+7+w)*k, (y+7+h)*k; t = im.crop(tuple(round(v) for v in (a, b, c, d))); m = Image.new("L", (t.width*3, t.height*3)); e = 1.3*k*3
        ImageDraw.Draw(m).rounded_rectangle((e, e, m.width-e, m.height-e), 6.6*k*3, fill=255); t.putalpha(m.resize(t.size, Image.LANCZOS)); save(t.resize((round(t.width*.9), round(t.height*.9)), Image.LANCZOS), f"tile/{n}-{i}", 86)
if os.path.exists(f"{R}/glass.png"): save(Image.open(f"{R}/glass.png").convert("RGB").filter(ImageFilter.GaussianBlur(2)), "glass", 88)
for f in sorted(os.listdir(f"{R}/st")): save(Image.open(f"{R}/st/{f}").convert("RGB").resize((1600, 900), Image.LANCZOS), "scene/"+f[:-4], 86)
NB = (330, 130, 850, 300)   # where the colour bar sits in the 1760 x 990 picture (.st-name in the CSS is the same box)
def shaded(im):   # a small soft shadow, so the gold lifts off the colour (Kevin)
    a = im.getchannel("A"); tight = ImageChops.offset(a, 1, 3).filter(ImageFilter.GaussianBlur(1.6)); soft = ImageChops.offset(a, 2, 6).filter(ImageFilter.GaussianBlur(5)); sh = Image.new("RGBA", im.size, (20, 6, 0, 0)); sh.putalpha(ImageChops.lighter(tight.point(lambda v: int(v*.62)), soft.point(lambda v: int(v*.5)))); sh.alpha_composite(im); return sh
for f in sorted(os.listdir(f"{R}/nm")): save(shaded(Image.open(f"{R}/nm/{f}").convert("RGBA").crop(NB)), "name/"+f[:-4], 88)
if os.path.isdir(f"{R}/gem"):
  for f in sorted(os.listdir(f"{R}/gem")): save(Image.open(f"{R}/gem/{f}").convert("RGBA"), "gem/"+f[:-4], 90)
for f in sorted(os.listdir(f"{R}/cast")):
    im = Image.open(f"{R}/cast/{f}").convert("RGBA"); save(im.resize((640, round(640*im.height/im.width)), Image.LANCZOS), "cast/"+f[:-4], 88)   # not trimmed: they all stand on the same line at the same size
for f in sorted(os.listdir(f"{R}/tok")): im = Image.open(f"{R}/tok/{f}").convert("RGBA"); im = im.crop(im.getbbox()); save(im.resize((round(im.width*260/im.height), 260), Image.LANCZOS), "tok/"+f[:-4], 88)
