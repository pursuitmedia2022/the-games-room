# Pictures for the bigger Sum of the Gods (29 Dec 2026): python3 more.py <src>   -> site/brand/gods/more/
# src = project files concepts/gods-maths/bigger/src (raw/ has the paintings). The turned gods for the cut scenes: turns.py.
# A ride is two pictures, what is behind the god sitting in it and what is in front (-f), so they really are inside.
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = sys.argv[1] + "/raw/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/gods/"); M = O + "more/"; os.makedirs(M, exist_ok=True)
def save(i, n, w=None, q=88):
    if w and i.width > w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    i.save(f"{M}{n}.webp", quality=q, method=6); print(n, i.size)
def cut(f, b):
    im = Image.open(R + f + ".png").convert("RGBA"); W, H = im.size; c = im.crop([int(b[0] * W), int(b[1] * H), int(b[2] * W), int(b[3] * H)]); a = np.array(c)[:, :, 3] > 16
    ys, xs = np.where(a.sum(1) > 2)[0], np.where(a.sum(0) > 2)[0]; return c.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))
def front(im, polys):
    m = Image.new("L", (im.width * 3, im.height * 3)); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([(x * 3, y * 3) for x, y in p], fill=255)
    m = m.resize(im.size, Image.LANCZOS); o = im.copy(); o.putalpha(Image.fromarray((np.array(im)[:, :, 3].astype(float) * np.array(m) / 255).astype("uint8"))); return o
for n in "icarus2 courtyard bar2 storm throne".split(): save(Image.open(R + n + ".png").convert("RGB"), "bg-" + n.rstrip("2"), 2048, 82)
c = cut("rides", (.495, .44, 1, 1)); save(c, "chariot")
save(front(c, [[(38, 108), (52, 132), (85, 147), (130, 160), (175, 184), (215, 211), (255, 233), (295, 243), (330, 240), (352, 215), (372, 200), (392, 196), (440, 192), (990, 192), (990, 484), (0, 484), (0, 230), (38, 230)]]), "chariot-f")
c = cut("rides", (0, .42, .495, 1)); save(c, "sandal")
save(front(c, [[(300, 282), (328, 282), (334, 318), (356, 352), (400, 380), (470, 402), (530, 420), (640, 459), (715, 473), (780, 481), (850, 477), (925, 456), (965, 430), (965, 537), (260, 537), (260, 300)],
    [(392, 262), (418, 240), (470, 292), (520, 335), (539, 372), (532, 424), (484, 408), (497, 368), (482, 336), (440, 300)], [(722, 308), (790, 328), (792, 346), (770, 372), (716, 475), (640, 460), (690, 398), (716, 345)], [(800, 350), (862, 362), (860, 400), (838, 480), (785, 480), (806, 420)]]), "sandal-f")
# the bolt: only the gold, with a hard clean edge. The electricity round it is drawn by the game, so it stays sharp at any size
c = cut("rides", (0, 0, .53, .42)); a = np.array(c).astype(int); gold = Image.fromarray(((a[:, :, 0] > a[:, :, 2] + 18) & (a[:, :, 3] > 200)).astype("uint8") * 255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MedianFilter(5))
big = c.resize((c.width * 2, c.height * 2), Image.LANCZOS); g = gold.resize(big.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(2)).point(lambda v: max(0, min(255, (v - 100) * 5))); big.putalpha(g); big = big.filter(ImageFilter.UnsharpMask(3, 90, 2))
edge = g.filter(ImageFilter.MaxFilter(9)); o = Image.new("RGBA", big.size, (255, 250, 220, 0)); o.putalpha(edge); o.alpha_composite(big); save(o.crop(o.getbbox()), "bolt", 1400)
for n, b in dict(wings=(.28, 0, .69, .42), disc=(.705, .05, 1, .46), bill=(.36, .415, .64, 1), medal=(.66, .46, 1, 1)).items(): save(cut("props", b), n, 800)
h2 = cut("horse2", (0, 0, 1, 1)); al = h2.getchannel("A"); h2 = h2.convert("RGB").point(lambda v: min(255, int(v * 1.16))).convert("RGBA"); h2.putalpha(al); save(h2, "horse", 1600)  # the serious one, no eyes (Kevin 29 Dec)
for n, b in dict(beam=(0, 0, 1, .18), post=(0, .19, .34, 1), pan=(.4, .2, .79, 1), bar=(.8, .78, 1, 1)).items(): save(cut("scaleparts", b), "scale-" + n, 1800)
for n in "spa wait2 school parcels couple library".split(): save(Image.open(R + n + ".png").convert("RGBA"), "cut-" + n.rstrip("2"), 1700, 86)
S = sys.argv[1] + "/../../src/s/"
for g in "ares hades dionysus hermes hera zeus".split():
    p = Image.open(S + g + ".png").convert("RGBA").resize((640, round(640 * Image.open(S + g + ".png").height / Image.open(S + g + ".png").width)), Image.LANCZOS); p.save(f"{O}big-{g}.webp", quality=84, method=6)
