# Rider style examples: 1 the medieval riders redrawn like the player characters, 2 the player characters themselves on the pieces. python cast.py <originals> <out.jpg>
import sys, os; sys.argv, a = [sys.argv[0], sys.argv[1], "none"], sys.argv
from PIL import Image, ImageDraw, ImageFont, ImageFilter
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "paint.py")).read().split("for d in DO")[0])
from PIL import ImageOps
R = os.path.join(OUT, "../../"); trim = lambda p: p.crop(p.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
pic = lambda n: Image.open(f"{OUT}{n}.webp").convert("RGBA")
new = dict(zip("PRNBQK", [trim(p) for p in parts("riders2", 3)]))
def chip(who, tall, col): c = trim(Image.open(f"{R}img/chips/{who}-{col}.webp").convert("RGBA")); return c.resize((round(c.width * tall / c.height), round(tall)), Image.LANCZOS)
def rider(k, who, army, size=1.0):
    """The empty piece with a real character on it. x, y = where the bottom of the chip sits, in parts of the empty piece."""
    col = 1 if army == "w" else 2; base = pic(f"x-{army}{k}") if k != "K" else None
    if k == "K": b = pic(f"{army}K"); base = b.crop((0, round(b.height * .425), b.width, b.height))
    if army == "b": base = ImageOps.mirror(base)
    W2, H2 = base.size; at = dict(P=(.43, .36, .62), R=(.51, .20, .72), N=(.33, .43, .60), B=(.60, .30, .52), Q=(.62, .16, .66), K=(.52, .13, .80))[k]
    if army == "b" and k == "K": at = (.55, .13, .80)
    c = chip(who, H2 * at[2] * size, col); pad = 400; im = Image.new("RGBA", (W2 + 2 * pad, H2 + pad)); spot = (round(pad + W2 * at[0] - c.width / 2), round(pad + H2 * at[1] - c.height))
    if k in "RB": im.alpha_composite(c, spot); im.alpha_composite(base, (pad, pad))
    else: im.alpha_composite(base, (pad, pad)); im.alpha_composite(c, spot)
    if k == "K": cr = new["K"]; cr = np.array(cr); hh, ww = cr.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]; cr[yy > hh * (.218 + .05 * (2 * (xx - ww * .56) / (ww * .7)) ** 2), 3] = 0; cr = trim(Image.fromarray(cr)); w = round(W2 * .62); cr = cr.resize((w, round(cr.height * w / cr.width)), Image.LANCZOS); im.alpha_composite(cr, (round(pad + W2 * at[0] - w / 2), max(0, spot[1] - round(cr.height * .62))))
    return trim(im)
def row(bg, items, y, talls):
    n = len(items); step = 1600 / n
    for i, (p, t) in enumerate(zip(items, talls)):
        q = p.resize((round(p.width * t / p.height), round(t)), Image.LANCZOS); x = round(step * (i + .5) - q.width / 2)
        sh = Image.new("RGBA", bg.size); ImageDraw.Draw(sh).ellipse((x + q.width * .1, y - 22, x + q.width * .95, y + 22), fill=(10, 4, 0, 190)); bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9))); bg.alpha_composite(q, (x, y - q.height + 8))
def sheet(items, talls, text, y=690):
    bg = Image.open(OUT + "clash.webp").convert("RGBA").resize((1600, 900)); bg = bg.filter(ImageFilter.GaussianBlur(5)); d = Image.new("RGBA", bg.size, (16, 7, 2, 90)); bg.alpha_composite(d); row(bg, items, y, talls)
    f = ImageFont.truetype("/tmp/ch/Pirata.ttf", 74); ImageDraw.Draw(bg).text((800, 820), text, font=f, anchor="mm", fill=(255, 240, 207), stroke_width=3, stroke_fill=(50, 16, 6)); return bg.convert("RGB")
if __name__ == "__main__":
    t = dict(P=330, R=400, N=430, B=460, Q=470, K=490); one = sheet([new[k] for k in "PRNBQK"], [t[k] for k in "PRNBQK"], "1. New riders, drawn like your characters")
    cast = [("P", "chum", "w"), ("R", "nana", "w"), ("N", "olaf", "w"), ("K", "ted", "w"), ("K", "rita", "b"), ("Q", "bea", "b"), ("P", "pete", "b"), ("R", "flo", "b")]
    two = sheet([rider(*c) for c in cast], [dict(P=380, R=420, N=430, K=540, Q=560)[c[0]] for c in cast], "2. Your actual characters on the pieces")
    three = sheet([new[k] for k in "PRNBQ"] + [rider("K", "ted", "w")], [t[k] for k in "PRNBQ"] + [560], "3. New riders, and you are the king"); three.save(a[2] + "/riders-3.jpg", quality=92)
    one.save(a[2] + "/riders-1.jpg", quality=92); two.save(a[2] + "/riders-2.jpg", quality=92)
