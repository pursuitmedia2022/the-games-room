# Turns the renders into the game's pictures: python pack.py <backgrounds dir> <cut-outs dir>   -> site/brand/motive/ and site/js/data/motiveart.js
import sys, os, json, glob; from PIL import Image, ImageFilter, ImageChops
bg, sp = sys.argv[1:3]; R = os.path.dirname(os.path.abspath(__file__))+"/../../site/"; O = R+"brand/motive/"; os.makedirs(O, exist_ok=True)
ROOMS = "pent roof film cards bar bath kitchen lobby cellar".split(); WHO = "flambe ida donna fiasco quackett weeds bags dottie hunch monty".split(); WEAP = "salmon cigar trifle chandelier swordfish piano".split(); art = {"who": {}, "weapon": {}, "floor": {}, "hotel": {}}
lift = lambda im, g: im.point([round(255*(i/255)**g) for i in range(256)]*len(im.getbands()))  # brightens the shadows
def glow(im):  # a soft halo round everything that shines
    q = im.resize((im.width//4, im.height//4)); b = q.point([max(0, i-222)*7 for i in range(256)]*3); m = ImageChops.multiply(b, Image.new("RGB", b.size, (190, 120, 56)))
    return ImageChops.screen(im, ImageChops.add(m.filter(ImageFilter.GaussianBlur(5)), m.filter(ImageFilter.GaussianBlur(16))).resize(im.size, Image.BICUBIC))
def save(im, name, q=80): im.save(O+name+".webp", quality=q, method=5)
save(Image.open(f"{bg}/hotel.png").convert("RGB"), "hotel", 84); save(lift(Image.open(f"{bg}/cell.png").convert("RGB"), .62), "cell", 82)
d = Image.open(f"{bg}/desk.png").convert("RGBA"); a = d.getchannel("A"); d = lift(d.convert("RGB"), .62); d.putalpha(a); save(d, "desk", 82)
for n in ROOMS: im = Image.open(f"{bg}/r-{n}.png").convert("RGB"); im = lift(im, {"cellar": .66, "cards": .76}.get(n, 1)); im = glow(im); save(im, "r-"+n, 78); save(im.crop((150, 40, 1450, 771)).resize((288, 162), Image.LANCZOS), "t-"+n, 78); art["floor"][n] = round(json.load(open(f"{bg}/r-{n}.json"))["a"][1]*900)
# a character's picture is 200 px to a unit with the chip (2 units wide) centred at 380, 860. [left, top, width, height] in chip widths, from the chip's top left corner
for n in WHO:
    a, b = Image.open(f"{sp}/{n}.png"), Image.open(f"{sp}/{n}-t.png"); A = a.getbbox(); B = b.getbbox(); x = (min(A[0], B[0]), min(A[1], B[1]), max(A[2], B[2]), max(A[3], B[3])); save(a.crop(x), n, 84); save(b.crop(x), n+"-t", 84); art["who"][n] = [round(v/400, 4) for v in (x[0]-180, x[1]-660, x[2]-x[0], x[3]-x[1])]
    c = a.crop(A); s = max(c.size); q = Image.new("RGBA", (s, s)); q.paste(c, ((s-c.width)//2, s-c.height)); save(q.resize((200, 200), Image.LANCZOS), "f-"+n, 84)
for n in WEAP: a = Image.open(f"{sp}/{n}.png"); a = a.crop(a.getbbox()); save(a, n, 84); art["weapon"][n] = [a.width, a.height]; s = max(a.size); q = Image.new("RGBA", (s, s)); q.paste(a, ((s-a.width)//2, (s-a.height)//2)); save(q.resize((200, 200), Image.LANCZOS), "f-"+n, 84)
P = json.load(open(f"{bg}/hotel.json")); px = lambda k: [round(P[k][0]*1600), round(P[k][1]*900)]
for n in ROOMS: (x0, y1), (x1, y0), (f0, fy), (f1, _) = px("r_"+n), px("q_"+n), px(f"f_{n}0"), px(f"f_{n}1"); art["hotel"][n] = [x0, y0, x1-x0, y1-y0, f0, f1, fy]
art["sign"] = px("sign0")+px("sign1")
open(R+"js/data/motiveart.js", "w").write("// Made by tools/motive/pack.py. who: [left, top, width, height] in chip widths. floor: where feet go in a room's picture. hotel: [x, y, w, h, first and last place to stand, floor].\nexport const ART = "+json.dumps(art)+";\n")
print(sum(os.path.getsize(f) for f in glob.glob(O+"*"))//1024, "KB")
