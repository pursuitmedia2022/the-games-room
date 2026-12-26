"""Mine's Bigger's end-of-game set. Writes site/brand/ends/mines-bigger-*.webp and its part of site/js/data/endsets.js.
usage: python3 tools/pyramid/ends.py <project files concepts/pyramid> throne|pyramid|coffin   (cashier/src = the throne cut from gvalley.png, the coffin and jar from coffin-jar.py)"""
import os, re, json, sys
from PIL import Image, ImageDraw, ImageFilter
C, LOOK = sys.argv[1:3]; SITE = os.path.dirname(os.path.abspath(__file__)) + "/../../site"; JS = SITE + "/js/data/endsets.js"; G = "mines-bigger"; K = 1.8; X0, Y0, W, H = 200, 176, 880, 570
pic = lambda p: Image.open(f"{C}/{p}").convert("RGBA")
def cut(i, box): i = i.crop(box); return i.crop(i.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
new = lambda: Image.new("RGBA", (round(W * K), round(H * K)))
def put(c, i, x, foot, w):
    """i, w wide, standing with its foot at that height; returns its top"""
    i = i.resize((round(w * K), round(w * i.height / i.width * K)), Image.LANCZOS); t = new(); t.paste(i, (round((x - X0) * K - i.width / 2), round((foot - Y0) * K - i.height))); c.alpha_composite(t); return foot - i.height / K
def shade(c, x, y, w, h=26):
    t = new(); ImageDraw.Draw(t).ellipse([(x - X0 - w / 2) * K, (y - Y0 - h / 2) * K, (x - X0 + w / 2) * K, (y - Y0 + h / 2) * K], fill=(0, 0, 0, 130)); c.alpha_composite(t.filter(ImageFilter.GaussianBlur(7 * K)))
def save(c, name):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(f"{SITE}/brand/ends/{G}-{name}.webp", quality=88, method=4)
    return [round(b[0] / K + X0, 1), round(b[1] / K + Y0, 1), round((b[2] - b[0]) / K, 1), round((b[3] - b[1]) / K, 1)]
stages = pic("src/stages.png"); props = pic("src/props.png"); cast = pic("src/cast.png")
if LOOK == "throne":
    main, foot, wide, win, cw = pic("cashier/src/throne.png"), 570, 296, [640, 420], [640, 488]; main = cut(main, (0, 0, *main.size)); small, sw, sy, cy = cut(props, (0, 130, 500, 620)), 78, 678, 578
    angry = cut(cast, (1040, 0, 1800, 680))
elif LOOK == "pyramid":
    main, foot, wide, win, cw = cut(stages, (1370, 660, 2048, 1300)), 612, 330, [640, 291], [640, 480]; small, sw, sy, cy = cut(stages, (690, 170, 1360, 600)), 100, 678, 600
else:
    main, foot, wide, win, cw = pic("cashier/src/coffin.png"), 592, 162, [640, 366], [640, 440]; main = cut(main, (0, 0, *main.size)); small = pic("cashier/src/jar.png"); small = cut(small, (0, 0, *small.size)); sw, sy, cy = 66, 678, 577
def big(c, n):
    shade(c, 640, foot - 6, wide * (1.1 if LOOK != "throne" else .8), 34); put(c, main, 640, foot, wide)
    if LOOK == "throne": put(c, angry.rotate(-16, Image.BICUBIC, expand=True), 832, 486, 134) # thrown off his own throne
def little(c, x): shade(c, x, sy, sw * 1.05, 14); put(c, small, x, sy, sw)
sets = {}
for n in range(9):
    gap = 112 if n < 8 else 104; X = [640 + (i - (n - 1) / 2) * gap for i in range(n)]; c = new(); big(c, n)
    for x in X: little(c, x)
    e = {"b": save(c, str(n)), "w": win, "cw": cw}
    if n: e["s"] = [[x, cy] for x in X]; e["c"] = [[x, 690] for x in X]
    sets[str(n)] = e
c = new(); big(c, 0); sets["w"] = {"b": save(c, "w"), "w": win, "cw": cw} # the winner's phone
c = new(); little(c, 640); sets["l"] = {"b": save(c, "l"), "s": [[640, cy]], "c": [[640, 690]]} # everybody else's
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
