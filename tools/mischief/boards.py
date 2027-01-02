"""Mischief in Colour: the four leadlight boards, ready for the game. Evens out the paths (Garden: lilies over the short gold paths, so all four home runs
are four long; Peacock: three more spaces at his feet, so the path goes all the way round), sharpens them to 1920 across and packs the painted pieces.
Sources: project files concepts/art-nouveau/race-home/leadlight/ (windows w_*.png, cut-outs c_*.png, creatures). usage: python3 boards.py <windows and cut-outs> <creatures> <winner.png>"""
import sys, glob
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
P, C, WIN = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]; OUT = Path(__file__).resolve().parents[2] / "site/brand/mischief"
def spot(im, src, to, r=27.5):
    """One space of the path, copied to another place."""
    k = 4; x, y = src; m = Image.new("L", (int(2 * r * k + 8), ) * 2); ImageDraw.Draw(m).ellipse((4, 4, 2 * r * k + 4, 2 * r * k + 4), fill=255); R = int(r + 1)
    t = im.crop((x - R, y - R, x + R, y + R)); m = m.resize(t.size, Image.LANCZOS)
    sh = Image.new("RGBA", im.size); ImageDraw.Draw(sh).ellipse((to[0] - r - 2, to[1] - r - 1, to[0] + r + 2, to[1] + r + 4), fill=(8, 10, 14, 190)); im.paste(Image.alpha_composite(im.convert("RGBA"), sh.filter(ImageFilter.GaussianBlur(3))).convert("RGB")); im.paste(t, (to[0] - R, to[1] - R), m)
def flower(im, name, x, y, size, turn):
    q = Image.open(P / f"c_{name}.png").convert("RGBA"); q.thumbnail((size * 3, size * 3), Image.LANCZOS); q = q.rotate(turn, Image.BICUBIC, expand=True); q = q.resize((q.width // 3, q.height // 3), Image.LANCZOS)
    at = (round(x - q.width / 2), round(y - q.height / 2)); s = Image.new("RGBA", im.size); s.paste((12, 20, 8, 150), (at[0] + 2, at[1] + 4), q.getchannel("A")); o = Image.alpha_composite(im.convert("RGBA"), s.filter(ImageFilter.GaussianBlur(4))); o.alpha_composite(q, at); im.paste(o.convert("RGB"))
ONLY = sys.argv[4:] # names of boards: only redraw those
for k in ONLY or ("garden", "peacock", "lamp", "seasons"):
    im = Image.open(P / f"w_{k}.png").convert("RGB")
    if k == "peacock":
        for s, t in (((797, 651), (692, 675)), ((483, 651), (588, 675)), ((743, 667), (640, 678))): spot(im, s, t)
    if k == "garden":
        for x, y, r in ((770, 228, -35), (510, 228, 35), (749, 458, 200), (531, 458, 160)): flower(im, "leaf", x + (9 if x > 640 else -9), y, 74, r if x < 640 else r + 180); flower(im, "lily", x, y, 108, r)
    big = im.resize((1920, 1080), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2)); big.save(OUT / f"{k}.webp", quality=86, method=6); im.resize((960, 540), Image.LANCZOS).save(OUT / f"{k}-s.webp", quality=84, method=6)
if ONLY: sys.exit()
for f in glob.glob(str(P / "c_*.png")):
    q = Image.open(f).convert("RGBA"); q.thumbnail((720, 720), Image.LANCZOS); q.save(OUT / "bits" / (Path(f).stem[2:] + ".webp"), quality=88, method=6)
Image.open(P / "f_hall.png").save(OUT / "art/hall.webp", quality=88, method=6); Image.open(WIN).convert("RGB").resize((1600, 900), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 60, 2)).save(OUT / "art/winner.webp", quality=86, method=6)
for n in ("bee", "bird", "moth", "butterfly"):
    for i in range(1, 9): q = Image.open(C / f"{n}-{i}.png").convert("RGBA"); q.thumbnail((300, 300), Image.LANCZOS); q.save(OUT / "pieces" / f"{n}-{i}.webp", quality=88, method=6)
