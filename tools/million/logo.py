"""logo.py <folder of pieces>: The Last Million's logo, "Stacks" (Kevin's pick 2026-12-30): the two I's of MILLION are towers of cash that keep growing.
The pieces (Blender letters, towers, one bundle) are in the project files, concepts/million/redesign/logo-src.
-> brand/last-million/logo/{words,t0,t1,bundle}.webp for the moving one (stacksLogo in site/js/lib/logofx.js, movements in site/css/logofx.css, .stk)
   and brand/games/last-million.webp, the still one. Prints the places (%) that logofx.js needs. Then: python3 tools/tv/cards.py <running app>"""
import os, sys
from pathlib import Path
from PIL import Image, ImageFilter
R, B = Path(sys.argv[1]), Path(__file__).resolve().parents[2]/"site/brand"; (B/"last-million/logo").mkdir(parents=True, exist_ok=True)
H, P, W, BASE, H0 = 170, 14, 1108, 424, 442 # letter height, room round it, the box, where the letters stand
WIDE = {"M": 1.36, "L": .81, "O": .95, "N": 1.13}
def get(n, w, h): return Image.open(R/f"{n}.png").convert("RGBA").resize((round(w), round(h)), Image.LANCZOS)
def shade(i): # a soft shadow under it
    s = Image.new("RGBA", i.size); s.putalpha(i.getchannel("A").point(lambda v: v*.6)); o = Image.new("RGBA", i.size); o.paste(s.filter(ImageFilter.GaussianBlur(6)), (0, 7)); o.alpha_composite(i); return o
def layer(*l):
    o = Image.new("RGBA", (W, H0))
    for i, x, y in l: o.alpha_composite(i, (round(x), round(y)))
    return shade(o)
x, words, towers = P, [], []
def letter(c):
    global x; w = WIDE[c]*H; words.append((get(f"x-alfa-{c}", w, H), x, BASE-H)); x += w+2
def tower(n, h, r):
    global x; w = h*r; towers.append((get(n, w, h), x-6, BASE-h+3, w, h)); x += w-10
letter("M"); tower("x-t3", 300, 214/530); letter("L"); letter("L"); tower("x-t4", 350, .32); letter("O"); letter("N")
words += [(get("the", 196, 78), P+22, BASE-H-104), (get("last", 232, 78), P+344, BASE-H-104)]; print("width used", x+P)
def save(i, n, q=90): i.save(B/n, quality=q, method=6); print(n, i.size, os.path.getsize(B/n)//1024, "KB")
def pct(b): return [round(v, 3) for v in (b[0]/W*100, b[1]/H0*100, (b[2]-b[0])/W*100, (b[3]-b[1])/H0*100)]
out = layer(*words); save(out, "last-million/logo/words.webp")
bundle = Image.open(R/"bundle.png").convert("RGBA"); bundle = bundle.crop(bundle.getbbox())
at = {}
for k, (i, tx, ty, w, h) in enumerate(towers):
    l = layer((i, tx, ty)); b = l.getbbox(); save(l.crop(b), f"last-million/logo/t{k}.webp"); at[f"t{k}"] = pct(b); out.alpha_composite(l)
    bw = w*.66; bh = bw*bundle.height/bundle.width; bx = tx+w*(.2 if k == 0 else .14)
    for j in range(2):
        y = ty-bh*(.72+.74*j); dx = bw*(.05 if j else 0)*(1 if k else -1); at[f"b{k}{j}"] = pct((bx+dx, y, bx+dx+bw, y+bh)); s = bundle.resize((round(bw), round(bh)), Image.LANCZOS); out.alpha_composite(s, (round(bx+dx), round(y)))
save(bundle.resize((220, round(220*bundle.height/bundle.width)), Image.LANCZOS), "last-million/logo/bundle.webp")
save(out, "games/last-million.webp"); print(f"{W}/{H0}", W/H0, at)
