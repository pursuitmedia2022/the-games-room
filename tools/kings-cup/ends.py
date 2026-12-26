"""ends.py <folder with props.png> : Kings Cup's end-of-game set, "Morning after" (Kevin's pick 2026-12-26). The winner has the King's bath to themselves, everybody else gets
a pile of towels. Writes site/brand/ends/kings-cup-*.webp and its part of site/js/data/endsets.js. props.png (the towels, on green) is in the project files,
concepts/kings-cup/cashier/src/; the rest is the game's own pictures."""
import sys, os, re, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SITE = os.path.dirname(os.path.abspath(__file__)) + "/../../site"; JS = SITE + "/js/data/endsets.js"; G = "kings-cup"; K = 1.6; X0, Y0, W, H = 225, 196, 830, 550
p = np.asarray(Image.open(sys.argv[1] + "/props.png").convert("RGB").crop((350, 400, 730, 670))).astype("f4"); top = np.maximum(p[..., 0], p[..., 2]); a = 1 - np.clip((p[..., 1] - top - 25) / 110, 0, 1); p[..., 1] = np.minimum(p[..., 1], top)
towels = Image.fromarray(np.dstack([p, a * 255]).round().astype("uint8")); towels = towels.crop(towels.getchannel("A").point(lambda v: 255 * (v > 40)).getbbox())
pic = lambda n: Image.open(f"{SITE}/brand/kings-cup/{n}.webp").convert("RGBA"); tub, rim, duck, foam = pic("bath-tub"), pic("bath-front"), pic("film/discoduck"), [pic(f"bath-foam{i}") for i in range(3)]
new = lambda: Image.new("RGBA", (round(W * K), round(H * K)))
def put(c, i, mid, y, w, h=None): i = i.resize((round(w * K), round((h or w * i.height / i.width) * K)), Image.LANCZOS); t = new(); t.paste(i, (round((mid - w / 2) * K), round(y * K))); c.alpha_composite(t)
def shade(c, x, y, w, h=14): t = new(); ImageDraw.Draw(t).ellipse([(x - w / 2) * K, (y - h / 2) * K, (x + w / 2) * K, (y + h / 2) * K], fill=(20, 2, 14, 90)); c.alpha_composite(t.filter(ImageFilter.GaussianBlur(5 * K)))
def make(name, others, bath=True):
    b, f, e = new(), new(), {}
    if bath:
        tw = 385 if others else 520; k = tw / 1064; m = W / 2; y = 146 if others else 150; z = tw / 385
        shade(b, m, y + 655 * k, 230 * z, 18); put(b, tub, m, y, tw); put(f, rim, m - tw / 2 + 534.5 * k, y + 137 * k, 481 * k)
        for i, (x, v, w) in enumerate([(-73, 42, 80), (75, 44, 80), (-25, 50, 66), (27, 51, 66)]): put(f, foam[i % 3], m + x * z, y + v * z, w * z)
        for i, (x, v, w) in enumerate([(-119, 206, 120), (-63, 218, 84), (105, 210, 100)]): put(b, foam[i % 3], m + x * z, y + v * z, w * z)
        put(b, duck, m + 175 * z, y + 158 * z, 84 * z); put(b, foam[0].transpose(Image.FLIP_LEFT_RIGHT), m + 172 * z, y + 212 * z, 120 * z)
        e.update(w=[X0 + m, round(Y0 + y + 10 * z, 1)], cw=[X0 + m, round(Y0 + y + 124 * z, 1)])
    s = []; gap, wide = (101, 84) if others == 8 else (112, 92)
    for i in range(others): x = W / 2 + (i - (others - 1) / 2) * gap; shade(b, x, 475, wide + 4); put(b, towels, x, 438, wide, 42); s.append([X0 + x, Y0 + 412])
    if s: e.update(s=s, c=[[x, Y0 + 488] for x, _ in s])
    for im, key, end in ((b, "b", ""), (f, "f", "-front")):
        q = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox()
        if q: im.crop(q).save(f"{SITE}/brand/ends/{G}-{name}{end}.webp", quality=86, method=6); e[key] = [round(v, 1) for v in (X0 + q[0] / K, Y0 + q[1] / K, (q[2] - q[0]) / K, (q[3] - q[1]) / K)]
    return e
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); sets = json.loads(m[1])
sets[G] = {**{str(n): make(str(n), n) for n in range(9)}, "l": make("l", 1, False), "w": make("w", 0)}
open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(sets, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
