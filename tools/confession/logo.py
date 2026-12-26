# Truth or Sip's logo, "Halo and Horns" (Kevin's pick, 2026-12-26), cut into the letters, the halo and the tail, which each move a little.
# The painting is in project files. usage: python3 tools/confession/logo.py -> site/brand/hubs/games/truth-or-sip.webp + fx/. Its places are "truth-or-sip" in tools/logofx/build.py.
from PIL import Image, ImageChops, ImageDraw
OUT, X, Y = "site/brand/hubs/games/", 112, 40
im = Image.open("/mnt/project-files/concepts/truth-or-sip/logo/src/1.png").convert("RGBA")
a = im.getchannel("A").point(lambda v: 0 if v < 10 else v); im.putalpha(a) # without the painting's faint haze
def part(mask, name):
    p = im.copy(); p.putalpha(ImageChops.multiply(a, mask)); p.crop((X, Y, X + 804, Y + 672)).save(OUT + name, "WEBP", quality=90, method=6)
def shape(poly):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m
halo, tail = shape([(380, 30), (650, 30), (650, 119), (380, 119)]), shape([(772, 588), (800, 578), (822, 520), (930, 500), (930, 650), (772, 650)])
part(Image.new("L", im.size, 255), "truth-or-sip.webp"); part(halo, "fx/truth-or-sip-halo.webp"); part(tail, "fx/truth-or-sip-tail.webp")
part(ImageChops.invert(ImageChops.lighter(halo, tail)), "fx/truth-or-sip-base.webp")
