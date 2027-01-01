"""endpage.py: The Last Million's end-of-game set (Kevin 2026-12-30: match the auction house). The winner's portrait hangs in the big gold frame with the cash spilling out,
everybody else hangs in a small one, a little crooked. Made of pictures the game already has. Writes brand/ends/last-million-*.webp and the game's part of js/data/endsets.js."""
import json, math, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
SITE = Path(__file__).resolve().parents[2]/"site"; B = SITE/"brand"; K = 1.75  # dots for one unit of the 1600 x 900 page
G = lambda n: Image.open(B/"last-million"/n).convert("RGBA")
frame, coins, tower, bags = G("film/square.webp"), G("gallery/pile2.webp"), G("gallery/pile3.webp"), G("gallery/pile4.webp"); bag = bags.crop((55, 440, 180, 585)); room = G("gallery/room.webp")
page = lambda: Image.new("RGBA", (round(1600*K), round(900*K)))
def put(im, src, cx, foot, w, flip=False, turn=0, shade=1):  # cx, foot, w on the page
    s = src.resize((round(w*K), round(w*K*src.height/src.width)), Image.LANCZOS)
    if flip: s = s.transpose(Image.FLIP_LEFT_RIGHT)
    if turn: s = s.rotate(turn, Image.BICUBIC, expand=True)
    if shade != 1: a = s.getchannel("A"); s = Image.eval(s.convert("RGB"), lambda v: int(v*shade)).convert("RGBA"); s.putalpha(a)
    a = s.getchannel("A").filter(ImageFilter.GaussianBlur(4*K)).point(lambda v: int(v*.45)); d = Image.new("RGBA", s.size, (6, 14, 8, 0)); d.putalpha(a)
    x, y = round(cx*K - s.width/2), round(foot*K - s.height); im.alpha_composite(d, (x, y + round(3*K))); im.alpha_composite(s, (x, y))
def canvas(w, h, mid, edge):  # an old painting's glowing middle
    g = Image.radial_gradient("L").resize((w, h)); return Image.composite(Image.new("RGBA", (w, h), edge), Image.new("RGBA", (w, h), mid), g.point(lambda v: min(255, int(v*1.35))))
def framed(w, inside, turn=0):  # the frame's hole is 17% to 83% across
    h = round(w*frame.height/frame.width); im = Image.new("RGBA", (w, h)); i = inside.resize((round(w*.72), round(h*.72)), Image.LANCZOS); im.alpha_composite(i, (round(w*.14), round(h*.14)))
    s = Image.new("L", (w, h)); ImageDraw.Draw(s).rectangle((w*.17, h*.17, w*.83, h*.83), fill=255); s = ImageChops.subtract(s, s.filter(ImageFilter.GaussianBlur(w*.03)).point(lambda v: max(0, 2*v-255))); d = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d.putalpha(s.point(lambda v: v//2)); im.alpha_composite(d)
    im.alpha_composite(frame.resize((w, h), Image.LANCZOS)); return im
WX, WW, WTOP = 640, 326, 204  # the winner's frame
silk = room.crop((round(room.width*.2), 0, round(room.width*.8), round(room.height*.72)))
def winner(back, front):
    put(back, framed(round(WW*K), silk), WX, WTOP + WW*frame.height/frame.width, WW); foot = 556
    for dx, w, f in [(-78, 58, 0), (78, 58, 1), (-46, 46, 1), (45, 46, 0)]: put(back, tower.crop((0, 200, tower.width, tower.height)), WX+dx, foot-46, w*1.25, f, 0, .86)
    for dx, up, w, f in [(-134, 5, 72, 1), (136, 5, 72, 0), (-88, 0, 72, 0), (90, 0, 72, 1)]: put(front, coins, WX+dx, foot-up, w, f)
    for dx, up, w, t in [(-186, -2, 54, 4), (187, -2, 54, -4)]: put(front, bag, WX+dx, foot-up, w, turn=t)
def save(im, n):
    b = im.getbbox(); im.crop(b).save(B/f"ends/last-million-{n}.webp", quality=88, method=6); return [round(v/K, 1) for v in (b[0], b[1], b[2]-b[0], b[3]-b[1])]
CW = [WX, 503]; W = [WX, 356]; tilt = [-3, 2.5, -1.5, 3.5, -2.5, 1.5, -3.5, 2]; sets = {}
def rest(im, n):
    w, gap = (118, 132) if n < 7 else (100, 105 if n > 7 else 116); at = []
    for i in range(n):
        x = 640 + (i-(n-1)/2)*gap; put(im, framed(round(w*K*2), canvas(400, 400, (166, 128, 84, 255), (40, 24, 14, 255))), x, 686 + (w == 118)*2, w, turn=tilt[i]); at.append(x)
    return dict(s=[[round(x, 1), round(686 - w*.52, 1)] for x in at], c=[[round(x, 1), 692] for x in at])
for n in range(9):
    back, front = page(), page(); winner(back, front); r = rest(back, n) if n else {}
    sets[str(n)] = dict(b=save(back, n), f=save(front, f"{n}-front"), **r, w=W, cw=CW)
back = page(); r = rest(back, 1); sets["l"] = dict(b=save(back, "l"), **r); (B/"ends/last-million-l-front.webp").unlink(missing_ok=True)
p = SITE/"js/data/endsets.js"; s = p.read_text(); i = s.index('"last-million":'); j = re.compile(r'\}\},?\n?').search(s, i).end()
tail = "," if s[i:j].rstrip().endswith(",") else ""; p.write_text(s[:i] + '"last-million":{' + ",\n".join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in sets.items()) + "}" + tail + "\n" + s[j:])
