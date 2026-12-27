"""trivia.py <pieces dir> <game...> : the end-of-game sets of the last six trivia games (Kevin's picks, 2026-12-26), put together from the games' own pictures and a few
painted pieces (project files concepts/cashier/trivia/src/pr). Writes site/brand/ends/<game>-*.webp and that game's part of site/js/data/endsets.js.
Everything is placed on the page's 1600 x 900, drawn at K times that. One picture for each number of others (0 to 8), l = one of the others alone, w = the winner alone (phones)."""
import os, re, sys, json
from PIL import Image, ImageDraw, ImageFilter, ImageOps
SITE = os.path.dirname(os.path.abspath(__file__)) + "/../../site"; JS = SITE + "/js/data/endsets.js"; PR = sys.argv[1]; K = 1.6; X0, Y0, W, H = 200, 180, 880, 590
trim = lambda im: im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
piece = lambda n: Image.open(f"{PR}/{n}.png").convert("RGBA"); pic = lambda n: Image.open(f"{SITE}/brand/{n}.webp").convert("RGBA"); new = lambda: Image.new("RGBA", (round(W * K), round(H * K)))
def lay(im, q, x, y):
    x, y = round(x), round(y); cut = (max(0, -x), max(0, -y)); im.alpha_composite(q, (max(0, x), max(0, y)), cut)
def put(im, p, x, y, w, h=None):
    "x = the middle, y = the bottom"
    h = h or w * p.height / p.width; lay(im, p.resize((round(w * K), round(h * K)), Image.LANCZOS), (x - X0 - w / 2) * K, (y - Y0 - h) * K)
def shade(im, x, y, w, h):
    s = Image.new("RGBA", im.size); ImageDraw.Draw(s).ellipse([(x - X0 - w / 2) * K, (y - Y0 - h / 2) * K, (x - X0 + w / 2) * K, (y - Y0 + h / 2) * K], fill=(0, 0, 0, 120)); im.alpha_composite(s.filter(ImageFilter.GaussianBlur(6 * K)))
def bar(im, x0, y0, x1, y1, c, r=10, line=None, dark=.55):
    "the block with the names on it, darker towards the bottom"
    w, h = round((x1 - x0) * K), round((y1 - y0) * K); g = Image.new("RGBA", (w, h)); d = ImageDraw.Draw(g)
    for y in range(h): d.line((0, y, w, y), fill=tuple(int(v * (1 - (1 - dark) * y / h)) for v in c) + (255,))
    m = Image.new("L", (w * 2, h * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), r * K * 2, fill=255); g.putalpha(m.resize((w, h), Image.LANCZOS))
    if line: ImageDraw.Draw(g).rounded_rectangle((1, 1, w - 2, h - 2), r * K, outline=line, width=round(2 * K))
    lay(im, g, (x0 - X0) * K, (y0 - Y0) * K)
STEP = lambda n: 112 if n < 8 else 101
XS = lambda n: [round(640 + (i - (n - 1) / 2) * STEP(n), 1) for i in range(n)]
HALF = lambda n, least=170: max(least, n * STEP(n) / 2 + 20)  # half the block's width
def save(game, which, back, front, spots):
    e = {}
    for key, im, tail in (("b", back, ""), ("f", front, "-front")):
        b = im and im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox()
        if b: im.crop(b).save(f"{SITE}/brand/ends/{game}-{which}{tail}.webp", quality=86, method=4); e[key] = [round(v, 1) for v in (b[0] / K + X0, b[1] / K + Y0, (b[2] - b[0]) / K, (b[3] - b[1]) / K)]
    return {**e, **spots}
def sets(game, winner, other, block, w, cw, s, c, least=170):
    "winner(back, front) and other(back, front, x, i) draw their part; w, cw = where the winner's chip and score go; s, c = how high the others' chips and names are"
    out = {}
    for n in range(9):
        a, f = new(), new(); block(a, 640 - HALF(n, least), 640 + HALF(n, least), bool(n)); winner(a, f)
        for i, x in enumerate(XS(n)): other(a, f, x, i)
        out[str(n)] = save(game, n, a, f, {"w": w, "cw": cw, **({"s": [[x, s] for x in XS(n)], "c": [[x, c] for x in XS(n)]} if n else {})})
    a, f = new(), new(); winner(a, f); out["w"] = save(game, "w", a, f, {"w": w, "cw": cw})
    a, f = new(), new(); shade(a, 640, 684, 110, 16); other(a, f, 640, 0); out["l"] = save(game, "l", a, f, {"s": [[640, s]], "c": [[640, c]]})
    return out

def sound_check():
    "The Last Candle: the winner is the flame on the one candle still burning, the others are burnt-out stubs"
    candle, stub = piece("candle"), piece("stub").crop((0, 0, 621, 640)); stub = trim(stub.crop((0, 300, 621, 640)))  # no smoke: it would hang behind the chips
    px = candle.load(); L, R = 122, 204
    for y in range(733):  # its own flame off: nothing above the wax, and the pool of wax carries on across where it stood
        for x in range(L if y >= 156 else 0, R + 1 if y >= 156 else 326):
            if y < 156: px[x, y] = (0, 0, 0, 0)
            elif y < 187: q = (x - L) / (R - L); px[x, y] = tuple(round(px[L - 1, y][i] * (1 - q) + px[R + 1, y][i] * q) for i in range(4))
    ImageDraw.Draw(candle).line([(164, 187), (163, 172), (167, 162)], fill=(44, 26, 20, 255), width=8, joint="curve"); top = candle.crop((0, 146, 326, 733))
    def winner(a, f): shade(a, 640, 672, 200, 26); put(a, top, 640, 678, 186)
    def other(a, f, x, i): put(a, stub, x + 6, 684, 114)
    def block(a, l, r, names): bar(a, l, 672, r, 752 if names else 700, (96, 20, 34), 10, (236, 190, 100, 255))
    return sets("sound-check", winner, other, block, [640, 324], [640, 452], 608, 694)

def double_bill():
    "Glug: the winner is the golden sun god of the Lost City, everybody else is up to the chin in quicksand (pieces: tools/double-bill/jungle/endpage.py)"
    idol, sand = trim(piece("sungod")), trim(piece("quicksand")); w, y = 120, 692; line = y - w * sand.height / sand.width * .54
    near = Image.new("L", sand.size, 0); ImageDraw.Draw(near).rectangle((0, sand.height * .46, *sand.size), fill=255) # the sand in front of the chip
    u = sand.width / w; ImageDraw.Draw(near).ellipse((sand.width / 2 - 31 * u, sand.height * .46 - 8 * u, sand.width / 2 + 31 * u, sand.height * .46 + 8 * u), fill=0)
    front = sand.copy(); front.putalpha(Image.composite(sand.getchannel("A"), Image.new("L", sand.size), near))
    def winner(a, f): shade(a, 640, 606, 330, 40); put(a, idol, 640, 618, 350)
    def other(a, f, x, i): shade(a, x, 682, 112, 16); put(a, sand, x, y, w); put(f, front, x, y, w)
    return sets("double-bill", winner, other, lambda *_: None, [640, 336], [640, 466], round(line - 13, 1), 696)

def mines_bigger():
    "Is that it?: the winner's tower stands on the Pharaoh's head, everybody else managed one tiny stone"
    sheet = pic("pyramid/drop/stones"); tile = lambda k: sheet.crop((k % 2 * 320 + 1, k // 2 * 98 + 1, k % 2 * 320 + 319, k // 2 * 98 + 97)); face = trim(pic("pyramid/pharaoh-cross"))
    def winner(a, f):
        shade(a, 640, 612, 250, 26); put(a, tile(4), 640, 616, 236, 40); put(a, face, 640, 588, 136)
        for i, k in enumerate((8, 1, 9)): put(a, tile(k), 640 + (0, 5, -3)[i], 482 - i * 44, 168, 45)
    def other(a, f, x, i): shade(a, x, 682, 96, 14); put(a, tile((0, 5, 3, 1, 7, 4, 6, 2)[i]), x, 684, 88, 27)
    return sets("mines-bigger", winner, other, lambda *_: None, [640, 298], [640, 404], 629, 694)

ALL = {"sound-check": sound_check, "double-bill": double_bill, "mines-bigger": mines_bigger}
if __name__ == "__main__":
    for g in sys.argv[2:]:
        done = ALL[g](); src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); d = json.loads(m[1]); d[g] = done
        open(JS, "w").write(src[:m.start()] + "export default " + json.dumps(d, separators=(",", ":")).replace('},"', '},\n"') + ";\n"); print(g)
