"""ends.py : Craps' end-of-game set, "Top of the volcano" (Kevin's pick 2026-12-26). The winner sits on the crater of the sleeping volcano, everybody else on the carved
stones at his feet. Writes site/brand/ends/craps-*.webp and its part of site/js/data/endsets.js.
usage: python3 tools/craps/ends.py <project files concepts/craps> (needs src/sleep.png and logo/src/k1.png, the logo with its pink cut away)"""
import os, re, json, sys
from PIL import Image, ImageDraw, ImageFilter
C = sys.argv[1]; SITE = os.path.dirname(os.path.abspath(__file__)) + "/../../site"; JS = SITE + "/js/data/endsets.js"; G = "craps"; K = 1.8; X0, Y0, W, H = 200, 196, 880, 550
pic = lambda p: Image.open(f"{C}/{p}").convert("RGBA")
logo = pic("logo/src/k1.png"); m = Image.new("L", logo.size); ImageDraw.Draw(m).polygon([(570,140),(968,140),(968,345),(948,362),(950,470),(958,590),(966,655),(976,680),(972,724),(552,724),(549,700),(562,640),(562,590),(582,440)], fill=255)
him = Image.new("RGBA", logo.size); him.paste(logo, (0, 0), m); him = him.crop(him.getbbox())
S = pic("src/sleep.png"); q = Image.new("L", S.size); ImageDraw.Draw(q).polygon([(829,390),(842,377),(960,371),(972,382),(981,480),(987,614),(980,622),(824,622),(818,612)], fill=255) # the stone with the 6
stone = Image.new("RGBA", S.size); stone.paste(S, (0, 0), q.filter(ImageFilter.GaussianBlur(1))); stone = stone.crop((816, 368, 990, 624)); ImageDraw.Draw(stone).ellipse((26, 46, 146, 166), fill="#241a19", outline="#ff8a2a", width=5) # a player goes where the number was
r, g, b, a = stone.split(); stone = Image.merge("RGBA", [i.point(lambda v: min(255, int(v * 1.4))) for i in (r, g, b)] + [a])
new = lambda: Image.new("RGBA", (round(W * K), round(H * K)))
def put(c, i, x, y, w):
    i = i.resize((round(w * K), round(w * i.height / i.width * K)), Image.LANCZOS); t = new(); t.paste(i, (round((x - X0) * K - i.width / 2), round((y - Y0) * K))); c.alpha_composite(t)
def shade(c, x, y, w, h=26):
    t = new(); ImageDraw.Draw(t).ellipse([(x - X0 - w / 2) * K, (y - Y0 - h / 2) * K, (x - X0 + w / 2) * K, (y - Y0 + h / 2) * K], fill=(0, 0, 0, 125)); c.alpha_composite(t.filter(ImageFilter.GaussianBlur(7 * K)))
def save(c, name):
    b = c.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); c.crop(b).save(f"{SITE}/brand/ends/{G}-{name}.webp", quality=88, method=6)
    return [round(b[0] / K + X0, 1), round(b[1] / K + Y0, 1), round((b[2] - b[0]) / K, 1), round((b[3] - b[1]) / K, 1)]
sets = {}
for n in range(9):
    gap = 112 if n < 8 else 104; X = [640 + (i - (n - 1) / 2) * gap for i in range(n)]; c = new(); shade(c, 640, 655, 300 if n < 3 else 300 + n * 60, 30); put(c, him, 640, 350, 240)
    for x in X: shade(c, x, 678, 84, 14); put(c, stone, x, 552, 88)
    e = {"b": save(c, str(n)), "w": [640, 318], "cw": [640, 394]}
    if n: e["s"] = [[x, 604] for x in X]; e["c"] = [[x, 690] for x in X]
    sets[str(n)] = e
c = new(); shade(c, 640, 655, 300, 30); put(c, him, 640, 350, 240); sets["w"] = {"b": save(c, "w"), "w": [640, 318], "cw": [640, 394]} # the winner's phone
c = new(); shade(c, 640, 678, 110, 16); put(c, stone, 640, 552, 88); sets["l"] = {"b": save(c, "l"), "s": [[640, 604]], "c": [[640, 690]]} # everybody else's
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[G] = sets
open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n")
