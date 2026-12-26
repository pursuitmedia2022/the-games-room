# The logo of Seven's Up (the game with the id "craps"; Kevin renamed it 2026-12-26 and had picked "The snoring A" for the old name): stone letters, and the U is the sleeping volcano.
# usage: python3 tools/craps/logo.py <up.png from project files concepts/craps/logo/src> <a .ttf for the Zs (Lilita One)>, then python3 tools/logofx/build.py
# -> site/brand/hubs/games/craps.webp (the still one), fx/craps-*.webp and logo.json. How it moves is css/logo-volcano.css.
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + "/../../site/brand/hubs/games/"; W = 900; BIG = 1.14 # the top line is painted small: this much larger
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype("f4") / 255  # painted on flat pink
al = 1 - np.clip((np.clip(np.minimum(a[..., 0], a[..., 2]) - a[..., 1], 0, 1) - .08) / .72, 0, 1); al[al < .08] = 0
c = np.clip((a - (1 - al[..., None]) * np.array([1, 0, 1])) / np.maximum(al[..., None], .05), 0, 1)
spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, 1) * (al < .999); c[..., 0] -= spill; c[..., 2] -= spill
im = Image.fromarray((np.dstack([np.clip(c, 0, 1), al]) * 255).round().astype("u1"))
def cut(poly): m = Image.new("L", im.size); ImageDraw.Draw(m).polygon(poly, fill=255); p = Image.new("RGBA", im.size); p.paste(im, (0, 0), m); return p
U = cut([(200,345),(340,345),(345,310),(440,310),(520,300),(660,300),(840,300),(845,1000),(200,1000)]); P = cut([(846,360),(1400,360),(1400,1000),(846,1000)])
top = cut([(100,0),(1450,0),(1450,345),(860,345),(860,305),(440,305),(345,308),(338,344),(100,344)]).crop((180, 50, 1356, 345)); top = top.resize((round(top.width * BIG), round(top.height * BIG)), Image.LANCZOS)
wide = Image.new("RGBA", (1536, 1124)); parts = {}
for n, p, at in (("top", top, (768 - top.width // 2 + 12, 100 + 330 - round(280 * BIG))), ("p", P, (0, 100)), ("a", U, (0, 100))): q = wide.copy(); q.paste(p, at); parts[n] = q
full = wide.copy(); [full.alpha_composite(parts[n]) for n in ("p", "a", "top")]
BOX = full.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox(); k = W / (BOX[2] - BOX[0]); H = round((BOX[3] - BOX[1]) * k); fit = lambda p: p.crop(BOX).resize((W, H), Image.LANCZOS)
def hot(p):  # only the glowing lava, brighter
    q = np.asarray(p).astype("i2"); g = np.clip((q[..., 0] - 170) * 3, 0, 255) * (q[..., 0] - q[..., 2] > 110) * (q[..., 1] > 50); return Image.fromarray(np.dstack([np.clip(q[..., :3] * 1.45, 0, 255), np.minimum(g, q[..., 3])]).astype("u1")).filter(ImageFilter.GaussianBlur(1))
L = []; at = lambda x, y: ((x - BOX[0]) * k, (y + 100 - BOX[1]) * k)
def piece(n, p, o, x=0, y=0):
    b = p.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox(); p.crop(b).save(f"{OUT}fx/craps-{n}.webp", quality=90, method=6); L.append({"n": n, "x": x + b[0], "y": y + b[1], "w": b[2] - b[0], "h": b[3] - b[1], "ox": o[0], "oy": o[1]})
u, p, t = fit(parts["a"]), fit(parts["p"]), fit(parts["top"]); foot = at(550, 940); mouth = at(560, 500)
piece("p", p, at(1080, 930)); piece("phot", hot(p), at(1080, 930))
for i in range(6):  # little blobs of lava, thrown up out of the crater from behind its front edge
    r = [15, 11, 17, 12, 16, 11][i]; b = Image.new("RGBA", (80, 80)); d = ImageDraw.Draw(b); d.ellipse((40 - r * 1.35, 40 - r * 1.35, 40 + r * 1.35, 40 + r * 1.35), fill="#e84c0a"); d.ellipse((40 - r * .8, 40 - r * .9, 40 + r * .8, 40 + r * .7), fill="#ffd654"); piece(f"blob{i}", b, mouth, mouth[0] - 40, mouth[1] - 40)
piece("a", u, foot); piece("ahot", hot(u), foot); piece("top", t, at(768, 330)); piece("tophot", hot(t), at(768, 330))
for i in range(3): z = Image.new("RGBA", (120, 120)); ImageDraw.Draw(z).text((60, 60), "Z", font=ImageFont.truetype(sys.argv[2], 78), fill="#fff6dc", stroke_width=7, stroke_fill="#3c180a", anchor="mm"); zx, zy = at(1125, 905); piece(f"z{i}", z, (zx, zy), zx - 60, zy - 60)  # in the gap under the P
json.dump({"w": W, "h": H, "parts": L}, open(HERE + "/logo.json", "w")); fit(full).save(OUT + "craps.webp", quality=90, method=6)
print(W, H, sum(os.path.getsize(f"{OUT}fx/craps-{q['n']}.webp") for q in L) // 1024, "KB")
