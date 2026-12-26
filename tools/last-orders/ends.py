"""The cashier page of Last Orders, "The Winner's Arms" (Kevin's pick 2026-12-26): the pub sign with the winner's face and name on it, and a little sign
for everybody else. usage: python3 ends.py <folder with b.png, the logo's painting (project files concepts/last-orders/logo/src)>
Writes site/brand/ends/last-orders-*.webp and this game's lines in site/js/data/endsets.js. Everything is in the page's 1600 x 900, drawn at twice that."""
import sys, os, re, json
from PIL import Image, ImageDraw, ImageFilter
HD = os.path.dirname(os.path.abspath(__file__)); SITE = HD + "/../../site/"; K, X0, Y0, W, H = 2, 215, 150, 850, 640
logo = Image.open(sys.argv[1] + "/b.png").convert("RGBA"); board = Image.open(SITE + "brand/last-orders/sign.webp").convert("RGBA")
def blank(s): # the lettering painted out with the red planks beside it
    s = s.copy()
    for box, to in (((620, 330, 930, 400), (436, 398, 1102, 506)), ((234, 500, 422, 645), (420, 500, 1130, 645)), ((234, 640, 270, 875), (262, 640, 1262, 875))):
        q = s.crop(box).resize((to[2] - to[0], to[3] - to[1]), Image.BICUBIC); m = Image.new("L", q.size, 0); ImageDraw.Draw(m).rectangle((6, 4, q.width - 7, q.height - 5), fill=255); s.paste(q, to[:2], m.filter(ImageFilter.GaussianBlur(4)))
    return s
SIGN = blank(logo); CHAIN = logo.crop((296, 130, 382, 350)); r, g, b, a = board.split()
DARK = Image.merge("RGBA", (r.point(lambda v: int(v * .42)), g.point(lambda v: int(v * .14)), b.point(lambda v: int(v * .12)), a))
def put(im, p, x, y, w, h=None): q = p.resize((round(w * K), round((h or w * p.height / p.width) * K)), Image.LANCZOS); im.alpha_composite(q, (round((x - X0) * K), round((y - Y0) * K)))
def rod(im, x, y, w, h=22): # its two ends keep their shape, the plain bar between them is as long as needed
    k = h / 112; L, M, R = logo.crop((75, 30, 235, 142)), logo.crop((400, 30, 1160, 142)), logo.crop((1300, 30, 1460, 142)); e = 160 * k; put(im, M, x + e - 1, y, w - 2 * e + 2, h); put(im, L, x, y, e, h); put(im, R, x + w - e, y, e, h)
def draw(name, n, big=True, top=198, tall=168): # tall = how high the little signs are: no name goes under the face on a phone
    im = Image.new("RGBA", (W * K, H * K)); e = {}; step, wide = (112, 108) if n < 8 else (102, 98); xs = [640 + (i - (n - 1) / 2) * step for i in range(n)]
    if big: put(im, SIGN, 430, top, 420); e.update(w=[640, top + 140], cw=[640, top + 266], n=[492, top + 213, 296, 42])
    if n:
        rod(im, xs[0] - wide / 2 - 18, 510, xs[-1] - xs[0] + wide + 36); e.update(s=[[x, 618] for x in xs], c=[[x, 674] for x in xs])
        for x in xs:
            for q in (-30, 30): put(im, CHAIN, x + q - 7, 525, 14, 36)
            put(im, DARK, x - wide / 2, 556, wide, tall); ImageDraw.Draw(im).rounded_rectangle(((x - wide / 2 - X0) * K, (556 - Y0) * K, (x + wide / 2 - X0) * K, (556 + tall - Y0) * K), 16, outline=(226, 170, 72, 255), width=5)
    x, y, x1, y1 = im.getchannel("A").getbbox(); im.crop((x, y, x1, y1)).save(f"{SITE}brand/ends/last-orders-{name}.webp", quality=86, method=6); return {"b": [X0 + x / K, Y0 + y / K, (x1 - x) / K, (y1 - y) / K], **e}
sets = {str(n): draw(n, n) for n in range(1, 9)}; sets.update({"0": draw("0", 0, top=290), "w": draw("w", 0), "l": draw("l", 1, False, tall=116)})
JS = SITE + "js/data/endsets.js"; old = open(JS).read(); m = re.search(r"export default (\{.*\});", old, re.S); data = json.loads(m[1]); data["last-orders"] = dict(sorted(sets.items()))
open(JS, "w").write(old[:m.start(1)] + json.dumps(data, separators=(",", ":")).replace('},"', '},\n"') + old[m.end(1):])
