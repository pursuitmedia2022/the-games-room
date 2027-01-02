"""The pictures on Broadside's instructions page (lib/bsorders.js): Buck on the cannon raft, and the four little ones beside the rules. Run from the repo's top folder."""
from PIL import Image, ImageDraw
B, OUT = "site/brand/broadside/", "site/brand/brief/"
op = lambda p: Image.open(B + p).convert("RGBA")
# Buck in the saddle: the place and the wood in front of him are ACT.rodeo's in data/bsactions.js
raft, buck, (x, y, r) = op("acts/rodeo.webp"), op("scenes/buck-o.webp"), (905, 405, 150)
s = r / 145; m = buck.resize((round(520 * s), round(900 * s)), Image.LANCZOS).rotate(12, Image.BICUBIC, center=(260 * s, 645 * s))
import json, re
front = json.loads(re.search(r"rodeo: \{.*?front: (\[\[.*?\]\])", open("site/js/data/bsactions.js").read()).group(1)) if "front" in re.search(r"rodeo: \{.*", open("site/js/data/bsactions.js").read()).group(0) else []
pad = 260; im = Image.new("RGBA", (raft.width, raft.height + pad)); im.alpha_composite(raft, (0, pad)); im.alpha_composite(m, (round(x - 260 * s), round(y - 645 * s) + pad)) if y - 645 * s + pad >= 0 else im.alpha_composite(m.crop((0, round(645 * s - y - pad), m.width, m.height)), (round(x - 260 * s), 0))
if front:
    k = Image.new("L", raft.size, 0); ImageDraw.Draw(k).polygon([tuple(p) for p in front], fill=255); f = Image.new("RGBA", raft.size); f.paste(raft, (0, 0), k); im.alpha_composite(f, (0, pad))
im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox()); im.thumbnail((1400, 1400), Image.LANCZOS); im.save(OUT + "broadside.webp", quality=80); print(im.size)
def small(name, *parts, W=360, H=230):
    c = Image.new("RGBA", (W, H))
    for p, w, px, py in parts:
        i = op(p); i = i.crop(i.getbbox()); i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS); c.alpha_composite(i, (px, py if py is not None else (H - i.height) // 2))
    c.save(OUT + name + ".webp", quality=88)
small("bs-hide", ("side-dregs.webp", 356, 2, None)); small("bs-fire", ("splash.webp", 190, 0, 62), ("raft.webp", 186, 172, 8)); small("bs-three", ("scenes/guns.webp", 350, 5, None)); small("bs-sink", ("acts/plug.webp", 340, 10, None))
