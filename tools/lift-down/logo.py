# Never Have I Ever's logo (Kevin 2026-12-26: "Logo A", The lift): python logo.py <concepts/never-have-i-ever/logo/src>, then python tools/logofx/build.py
#   -> site/brand/hubs/games/never-have-i-ever.webp (all of it), fx/never-have-i-ever-ld{words,hot,car}.webp and logo-parts.json. The ride: site/css/logo-liftdown.css.
# The original, a-shaft.png (ElevenLabs), has the shaft standing beside all three words: here it goes beside HAVE and EVER, as the letter I, and NEVER runs on over it.
import sys, os, json
import numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); GAMES = os.path.join(HERE, "../../site/brand/hubs/games/"); LZ = Image.LANCZOS
a = np.array(Image.open(os.path.join(sys.argv[1], "a-shaft.png")).convert("RGBA"))
solid = nd.binary_dilation(nd.binary_opening(a[..., 3] > 200, iterations=3), iterations=14); a[..., 3] = np.where(solid, a[..., 3], 0)  # stray specks
a = Image.fromarray(a)

def cut(*box): c = a.crop(box); return c.crop(c.getbbox())
never, have, ever, shaft = cut(416, 100, 1400, 444), cut(440, 444, 1390, 768), cut(440, 768, 1390, 1090), cut(1406, 30, 1624, 1106)
W = have.width + 16 + shaft.width; never = never.resize((W, round(never.height * W / never.width)), LZ); top = never.height + 12
h, t = have.height + ever.height + 48, 156  # the shaft keeps its two ends, and its middle is squeezed
s = Image.new("RGBA", (shaft.width, h)); s.paste(shaft.crop((0, 0, s.width, t)), (0, 0)); s.paste(shaft.crop((0, shaft.height - t, s.width, shaft.height)), (0, h - t))
s.paste(shaft.crop((0, t, s.width, shaft.height - t)).resize((s.width, h - 2 * t), LZ), (0, t))
words = Image.new("RGBA", (W, top + h)); words.alpha_composite(never)
for i, x, y in (have, 0, top + 20), (ever, have.width - ever.width - 4, top + 32 + have.height), (s, W - s.width, top): words.alpha_composite(i, (x, y))
K = 800 / W; H = round(words.height * K); words = words.resize((800, H), LZ)

def glow(w, h, cx, cy, r, stops):  # a round light: stops = (distance 0 to 1, r, g, b, alpha)
    y, x = np.mgrid[0:h, 0:w]; d = np.hypot((x + .5 - cx) / r[0], (y + .5 - cy) / r[1]); q = [p[0] for p in stops]
    return Image.fromarray(np.dstack([np.interp(d, q, [p[k] for p in stops]) for k in (1, 2, 3, 4)]).round().astype(np.uint8), "RGBA")
cx = (W - shaft.width / 2) * K; u = 2 * K  # u = one pixel of the mock-up
cw, ch = round(46 * u), round(64 * u); cage = Image.open(os.path.join(HERE, "../../site/brand/liftdown/cage.webp")).convert("RGBA").resize((cw, ch), LZ)
alpha = cage.getchannel("A"); cage = ImageEnhance.Brightness(cage).enhance(1.35); cage.putalpha(alpha)
light = glow(cw, ch, cw / 2, ch * .42, (cw * .5, ch * .5), [(0, 255, 251, 224, 255), (.6, 255, 200, 74, 255), (1, 217, 133, 18, 255)])
room = np.zeros((ch, cw), np.uint8); room[round(14 * u):round(-8 * u), round(6 * u):round(-6 * u)] = 255; light.putalpha(Image.fromarray(nd.uniform_filter(room, 3)))
car = Image.alpha_composite(light, cage)
hw, hh = round(150 * u), round(200 * u); hot = glow(hw, hh, hw / 2, hh / 2, (hw / 2, hh / 2), [(0, 255, 90, 30, 190), (.5, 255, 42, 10, 100), (1, 255, 20, 0, 0)])
place = {"words": (words, 0, 0), "hot": (hot, round(cx - hw / 2), round(H - 158 * u)), "car": (car, round(cx - cw / 2), round(top * K + 38 * u))}
for n, (i, x, y) in place.items(): i.save(GAMES + f"fx/never-have-i-ever-ld{n}.webp", quality=90, method=6)
whole = words.copy(); whole.alpha_composite(car, place["car"][1:]); whole.save(GAMES + "never-have-i-ever.webp", quality=90, method=6)
json.dump({"w": 800, "h": H, "parts": [{"n": "ld" + n, "x": x, "y": y, "w": i.width, "h": i.height, "ox": x + i.width / 2, "oy": y + i.height / 2} for n, (i, x, y) in place.items()]}, open(os.path.join(HERE, "logo-parts.json"), "w"), indent=1)
print(whole.size, {n: v[0].size + v[1:] for n, v in place.items()})
