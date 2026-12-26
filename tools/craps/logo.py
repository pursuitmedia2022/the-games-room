# Craps' logo, "The snoring A" (Kevin's pick 2026-12-26): stone letters, and the A is the sleeping volcano.
# usage: python3 tools/craps/logo.py <1.png from project files concepts/craps/logo/src> <a .ttf for the Zs (Lilita One)>, then python3 tools/logofx/build.py
# -> site/brand/hubs/games/craps.webp (the still one), fx/craps-*.webp and logo.json. How it moves is css/logo-volcano.css.
import json, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + "/../../site/brand/hubs/games/"; W = 900; TOP = 80  # room over the crater for the Zs and the lava, so they keep clear of the words above on the start screen
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype("f4") / 255  # painted on flat pink
al = 1 - np.clip((np.clip(np.minimum(a[..., 0], a[..., 2]) - a[..., 1], 0, 1) - .08) / .72, 0, 1); al[al < .08] = 0
c = np.clip((a - (1 - al[..., None]) * np.array([1, 0, 1])) / np.maximum(al[..., None], .05), 0, 1)
spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, 1) * (al < .999); c[..., 0] -= spill; c[..., 2] -= spill
im = Image.fromarray((np.dstack([np.clip(c, 0, 1), al]) * 255).round().astype("u1")); BOX = im.getbbox(); BOX = (BOX[0], BOX[1] - round(TOP * (BOX[2] - BOX[0]) / W), BOX[2], BOX[3]); k = W / (BOX[2] - BOX[0]); H = round((BOX[3] - BOX[1]) * k)
m = Image.new("L", im.size); ImageDraw.Draw(m).polygon([(570,140),(968,140),(968,345),(948,362),(950,470),(958,590),(966,655),(976,680),(972,724),(552,724),(549,700),(562,640),(562,590),(582,440)], fill=255)
def cut(mask): p = im.copy(); p.putalpha(ImageChops.multiply(im.getchannel("A"), mask)); return p.crop(BOX).resize((W, H), Image.LANCZOS)
def hot(p):  # only the glowing lava, brighter
    q = np.asarray(p).astype("i2"); g = np.clip((q[..., 0] - 170) * 3, 0, 255) * (q[..., 0] - q[..., 2] > 110) * (q[..., 1] > 50); return Image.fromarray(np.dstack([np.clip(q[..., :3] * 1.45, 0, 255), np.minimum(g, q[..., 3])]).astype("u1")).filter(ImageFilter.GaussianBlur(1))
P = []; at = lambda x, y: ((x - BOX[0]) * k, (y - BOX[1]) * k)
def piece(n, p, o, x=0, y=0, name=None):
    b = p.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox(); p.crop(b).save(f"{OUT}fx/craps-{n}.webp", quality=90, method=6); P.append({"n": n, "x": x + b[0], "y": y + b[1], "w": b[2] - b[0], "h": b[3] - b[1], "ox": o[0], "oy": o[1]})
A, rest = cut(m), cut(ImageChops.invert(m)); foot = at(762, 712); mouth = at(762, 200)
piece("word", rest, foot); piece("wordhot", hot(rest), foot)
for i in range(6):  # little blobs of lava, thrown out of the crater from behind its edge
    r = [15, 11, 17, 12, 16, 11][i]; b = Image.new("RGBA", (80, 80)); d = ImageDraw.Draw(b); d.ellipse((40 - r * 1.35, 40 - r * 1.35, 40 + r * 1.35, 40 + r * 1.35), fill="#e84c0a"); d.ellipse((40 - r * .8, 40 - r * .9, 40 + r * .8, 40 + r * .7), fill="#ffd654"); piece(f"blob{i}", b, mouth, mouth[0] - 40, mouth[1] - 40)
piece("a", A, foot); piece("ahot", hot(A), foot)
for i, s in enumerate((62, 62, 62)): z = Image.new("RGBA", (110, 110)); ImageDraw.Draw(z).text((55, 55), "Z", font=ImageFont.truetype(sys.argv[2], s), fill="#fff6dc", stroke_width=6, stroke_fill="#3c180a", anchor="mm"); zx, zy = at(900, 225); piece(f"z{i}", z, (zx, zy), zx - 55, zy - 55)
json.dump({"w": W, "h": H, "parts": P}, open(HERE + "/logo.json", "w")); im.crop(BOX).resize((W, H), Image.LANCZOS).save(OUT + "craps.webp", quality=90, method=6)
print(W, H, sum(os.path.getsize(f"{OUT}fx/craps-{p['n']}.webp") for p in P) // 1024, "KB")
