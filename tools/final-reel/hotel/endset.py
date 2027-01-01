"""Final Reel: the end-of-game set (lib/endpage.js), Kevin's pick "A. Peacock" 1 Jan 2027, 10% smaller than first drawn: the winner on the red steps in front of
a peacock's tail with a jewel on every other feather, everybody else in a row underneath. Made from pieces the game already has. Writes site/brand/ends/final-reel-p*.webp
and the final-reel lines of site/js/data/endsets.js. Usage: python tools/final-reel/hotel/endset.py"""
import os, re, json, math
from PIL import Image
site = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site"); NY = f"{site}/brand/final-reel/ny/"; Z = 2  # pixels to a unit of the 1600 x 900 page
X, Y, W, H = 225, 196, 830, 550  # the part of the page the sets are drawn in
CX, PIV, TALL, BASE, ROW = 640, 568, 371, 612, 668  # the middle, where the feathers meet, the tallest feather, the foot of the steps, the others' row
def pic(n, h): im = Image.open(NY + n + ".webp").convert("RGBA"); return im.resize((round(im.width * h * Z / im.height), round(h * Z)), Image.LANCZOS)
def put(b, im, x, y): b.alpha_composite(im, (round((x - X) * Z - im.width / 2), round((y - Y) * Z - im.height / 2)))
def blank(): return Image.new("RGBA", (W * Z, H * Z))
def tail():
    b = blank()
    for i in list(range(0, 11, 2)) + list(range(1, 11, 2)):  # the feathers with jewels behind, the others over them
        a, h = (i - 5) / 5 * 78, TALL - abs(i - 5) * 13.5; f = pic("pop/feather2" if i % 2 else "pop/feather1", h); big = Image.new("RGBA", (f.width, f.height * 2)); big.alpha_composite(f, (0, 0)); put(b, big.rotate(-a, Image.BICUBIC, expand=True), CX, PIV)
    for i in range(0, 11, 2): a, r = math.radians((i - 5) / 5 * 78), (TALL - abs(i - 5) * 13.5) * .83; put(b, pic(f"big{i // 2}", 56), CX + math.sin(a) * r, PIV - math.cos(a) * r)
    put(b, pic("pop/steps", 135), CX, BASE - 67.5); return b
def out(im, name): box = im.getbbox(); im.crop(box).save(f"{site}/brand/ends/final-reel-{name}.webp", quality=86, method=6); return [round(box[0] / Z + X, 1), round(box[1] / Z + Y, 1), round((box[2] - box[0]) / Z, 1), round((box[3] - box[1]) / Z, 1)]
b = out(tail(), "p"); lose = blank(); put(lose, pic("mural/sfan", 90), CX, ROW + 10); lb = out(lose, "l")
w, cw = [CX, PIV - 92], [CX, BASE - 66]
def row(n): gap = min(126, 800 / n); return [[round(CX + (i - (n - 1) / 2) * gap, 1), ROW] for i in range(n)]
sets = {str(n): {"a": "p", "b": b, **({"s": row(n), "c": [[x, y + 36] for x, y in row(n)]} if n else {}), "w": w, "cw": cw} for n in range(9)}
sets["l"] = {"b": lb, "s": [[CX, ROW - 40]], "c": [[CX, ROW + 70]]}
f = f"{site}/js/data/endsets.js"; t = open(f).read(); new = '"final-reel":{' + ",\n".join(f'"{k}":' + json.dumps(v, separators=(",", ":")) for k, v in sets.items()) + "}"
t, k = re.subn(r'"final-reel":\{.*?\}\}', lambda m: new, t, count=1, flags=re.S); assert k == 1; open(f, "w").write(t); print(new[:400])
