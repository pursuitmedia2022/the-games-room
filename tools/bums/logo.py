"""Rich Pickings logo: cuts the painted squares apart, makes a back with a gold $ and the still picture.
   python3 tools/bums/logo.py <d-tiles-cut.png> <bold font.ttf>   (the painting: project files concepts/crowd-game/rich-pickings/src/)"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src = Image.open(sys.argv[1]).convert("RGB")
BOX = [(296,1,171,179),(470,1,169,179),(645,1,168,179),(819,1,167,179),(27,212,155,178),(185,212,146,178),(335,212,153,178),(493,212,153,178),(649,212,149,178),(800,212,148,178),(952,212,150,178),(1104,212,150,178)]
IN = 4
def tile(b):
    x, y, w, h = b; return src.crop((x+IN, y+IN, x+w-IN, y+h-IN))
def rounded(im, r):
    m = Image.new("L", (im.width*4, im.height*4)); ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width-1, m.height-1), r*4, fill=255)
    im = im.convert("RGBA"); im.putalpha(m.resize(im.size, Image.LANCZOS)); return im
# the back: the I square with its letter painted over from the sides, and a dollar sign on top
t = tile(BOX[1]); back = t.copy(); p = back.load(); a, b = 46, t.width-46
for y in range(16, t.height-16):
    for x in range(a, b):
        k = (x-a)/(b-a); p[x, y] = tuple(round(p[a-1, y][c]*(1-k) + p[b, y][c]*k) for c in range(3))
S = 4; big = back.resize((back.width*S, back.height*S), Image.LANCZOS); f = ImageFont.truetype(sys.argv[2], 142*S)
c = (big.width//2, big.height//2 - 2*S)
def layer(fill, dx=0, dy=0, sw=0):
    m = Image.new("L", big.size); ImageDraw.Draw(m).text((c[0]+dx, c[1]+dy), "$", font=f, fill=255, anchor="mm", stroke_width=sw); return m
sh = layer(255, 0, 5*S, 6*S).filter(ImageFilter.GaussianBlur(3*S)).point(lambda v: v*.6); big.paste((14, 4, 50), mask=sh)
big.paste((150, 82, 0), mask=layer(255, 0, 3*S, 4*S)); big.paste((255, 236, 130), mask=layer(255, 0, -1*S, 4*S))
g = Image.new("RGB", big.size); d = ImageDraw.Draw(g)
for y in range(big.height):
    k = y/big.height; d.line((0, y, big.width, y), fill=(255, round(222-70*k), round(50-50*k)))
big.paste(g, mask=layer(255, 0, 0, 2*S)); back = big.resize(back.size, Image.LANCZOS)
# the layout: RICH a little bigger over PICKINGS
W, GAP, tw, th = 1228, 6, 215, 226
cells = [((W-4*tw-3*8)/2 + i*(tw+8), 0, tw, th) for i in range(4)]
bw, bh = (W-7*GAP)/8, 176
cells += [(i*(bw+GAP), th+9, bw, bh) for i in range(8)]
H = th+9+bh; still = Image.new("RGBA", (W, H))
for n, (b, (x, y, w, h)) in enumerate(zip(BOX, cells)):
    im = tile(b); im = rounded(im, 17); im.save(f"site/brand/bums/logo/t{n}.webp", quality=90, method=6)
    im = im.resize((round(w), round(h)), Image.LANCZOS); still.alpha_composite(im, (round(x), y))
rounded(back, 17).save("site/brand/bums/logo/back.webp", quality=90, method=6)
still.save("site/brand/hubs/games/rich-pickings.webp", quality=90, method=6)
print("aspect", W, H, "[" + ",".join(f"[{x/W*100:.2f},{y/H*100:.2f},{w/W*100:.2f},{h/H*100:.2f}]" for x, y, w, h in cells) + "]")
