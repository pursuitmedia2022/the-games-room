"""Rich Pickings logo, "Cash explosion", the calm one (Kevin 2026-12-28: "less stuff coming out of it"): the sign, its bulbs in two halves that take turns, a loose coin and the letters on their own (for the big board in the studio).
   python3 tools/bums/logo.py <cash-calm.png> <cash-busy.png>   (project files concepts/crowd-game/rich-pickings/src/; needs opencv-python-headless)"""
import sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
calm, busy = (Image.open(p).convert("RGB") for p in sys.argv[1:3]); OUT = "site/brand/bums/logo/"
def key(im):
    a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b)
    ex = g - m; al = 255 - np.clip((ex - 30) * 255 / 110, 0, 255); g = np.where((al < 255) & (ex > 0), m, g)
    return Image.fromarray(np.dstack([r, g, b, al]).astype("uint8"), "RGBA")
def cut(im, poly, slack, gone=()):
    """Finds the edge of what is inside the outline (grabCut), within `slack` pixels of it."""
    p = np.array(poly, np.int32); full = np.zeros((im.height, im.width), np.uint8); cv2.fillPoly(full, [p], 1)
    k = np.ones((2*slack+1, 2*slack+1), np.uint8); inner, outer = cv2.erode(full, k), cv2.dilate(full, k)
    m = np.full(full.shape, cv2.GC_BGD, np.uint8); m[outer > 0] = cv2.GC_PR_BGD; m[full > 0] = cv2.GC_PR_FGD; m[inner > 0] = cv2.GC_FGD
    cv2.grabCut(cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = cv2.morphologyEx(((m == 1) | (m == 3)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(a)
    a = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8) * 255
    o = key(im); al = np.minimum(np.asarray(o.getchannel("A")), np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(1)))); al = Image.fromarray(al); gone and ImageDraw.Draw(al).polygon(gone, fill=0); o.putalpha(al); return o.crop(o.getbbox())
def ellipse(x, y, a, b, deg): return cv2.ellipse2Poly((x, y), (a, b), deg, 0, 360, 6)
sign = key(calm); box = sign.getchannel("A").point(lambda v: 255 * (v > 40)).getbbox(); sign = sign.crop(box); sign.save(OUT + "sign.webp", quality=90, method=6)
print("sign", box, sign.size)
S = 3 # the coin is cut at three times the size, for a smooth edge
im = busy.crop((95, 505, 240, 625)); im = im.resize((im.width*S, im.height*S), Image.LANCZOS); coin = cut(im, ellipse(71*S, 61*S, 62*S, 42*S, -22), 14); coin.thumbnail((150, 150), Image.LANCZOS); coin.save(OUT + "coin.webp", quality=90, method=6)
# the bulbs: the bright round spots in the frame, in order round the sign; each picture is every second bulb, switched off
a = np.asarray(calm).astype(int); n, _, st, mid = cv2.connectedComponentsWithStats(((a.min(2) > 205) & (a[..., 0] > 245)).astype(np.uint8)); inner = np.array([(222,130),(1050,118),(1052,590),(238,598)], np.int32)
at = [m for m, t in list(zip(mid, st))[1:] if t[4] > 90 and .6 < t[2]/t[3] < 1.6 and cv2.pointPolygonTest(inner, (float(m[0]), float(m[1])), False) < 0 and not (840 < m[0] < 1000 and m[1] < 115)] # the bulbs right behind the H stay on
at.sort(key=lambda m: np.arctan2((m[1]-358)/300, (m[0]-638)/490)); print(len(at), "bulbs")
def off(some):
    m = Image.new("L", calm.size); d = ImageDraw.Draw(m)
    for x, y in some: d.ellipse((x-17, y-17, x+17, y+17), fill=255)
    dim = Image.fromarray(np.dstack([a[..., 0]*.62, a[..., 1]*.36, a[..., 2]*.34]).astype("uint8")).convert("RGBA"); dim.putalpha(m.filter(ImageFilter.GaussianBlur(3))); return dim.crop(box)
for k in (0, 1): off(at[k::2]).save(f"{OUT}off{k}.webp", quality=80, method=6)
WORDS = [(276,196),(430,164),(510,190),(520,182),(615,154),(624,175),(700,125),(785,118),(805,108),(972,70),(986,262),(962,300),(994,314),(1014,390),(1000,470),(950,496),(918,480),(905,505),(850,516),(815,518),(775,530),(730,548),(640,562),(600,572),(550,586),(515,592),(478,608),(436,596),(414,626),(376,640),(318,600),(334,496),(280,446),(300,300)]
w = cut(calm, WORDS, 13, [(421,594),(454,594),(466,614),(466,660),(405,660),(419,628)]) # a bit of the frame under the P goes
w.save(OUT + "words.webp", quality=90, method=6); print("words", w.size)
# the still one, for places that show a plain picture: the same three coins as in lib/logofx.js cashLogo
W, H = 1040, 640; still = Image.new("RGBA", (W, H)); still.alpha_composite(sign, (30, 20))
for x, y, w, turn in ((0, 27, 10.5, 58), (90, 45, 10, 0), (13, 84, 9, 24)):
    c = coin.rotate(-turn, Image.BICUBIC, expand=True); k = w*W/100/coin.width; c = c.resize((round(c.width*k), round(c.height*k)), Image.LANCZOS); cx, cy = x*W/100 + coin.width*k/2, y*H/100 + coin.height*k/2
    still.alpha_composite(c, (max(0, round(cx-c.width/2)), max(0, min(H-c.height, round(cy-c.height/2)))))
still.save("site/brand/hubs/games/rich-pickings.webp", quality=90, method=6)
