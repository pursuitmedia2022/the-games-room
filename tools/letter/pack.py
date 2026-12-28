"""Take Me to Your Letter: makes the game's pictures (site/brand/letter/) out of the paintings and cut-outs in the project files and the saucer frames.
The saucer: serve this folder with three.js beside it (three/build/three.module.js) and field.jpg, h-ufo.png from the sources, on port 8123, then `node spr.cjs` -> spr/*.png.
usage: python3 pack.py <folder with spr/>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
SRC = Path("/mnt/project-files/concepts/wheel-word/abduction/src"); SPR = Path(sys.argv[1]); OUT = Path(__file__).resolve().parents[2] / "site/brand/letter"; OUT.mkdir(exist_ok=True)
def save(im, n, q=86): im.save(OUT / f"{n}.webp", quality=q, method=6); print(n, im.size, (OUT / f"{n}.webp").stat().st_size // 1024, "KB")
def tight(im): return im.crop(im.getchannel("A").point(lambda a: 255 if a > 10 else 0).getbbox())
def cut(n, w, out=None): im = tight(Image.open(SRC / f"{n}.png").convert("RGBA")); im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS); save(im, out or n)
def sheet(names, cols, n, w):
    ims = [Image.open(SPR / f"{x}.png").convert("RGBA") for x in names]; hh = round(w * ims[0].height / ims[0].width); rows = -(-len(ims) // cols); M = Image.new("RGBA", (w * cols, hh * rows))
    for i, im in enumerate(ims): M.paste(im.resize((w, hh), Image.LANCZOS), (i % cols * w, i // cols * hh))
    save(M, n, 84)
sheet([f"c{i:02d}" for i in range(16)] + ["a0", "a1"], 6, "saucer", 560)   # 16 frames of flying with the lights going round, then two of the alarm
sheet([f"t{i:02d}" for i in range(14)], 5, "tip", 420)                     # tipping on to its side, with nobody in it
sheet([f"h{i}" for i in range(8)], 4, "hull", 560)                          # nobody at the wheel: he's down in the field, or the winner has pinched it
rim = Image.open(SPR / "rim.png").convert("RGBA"); S = 4; m = Image.new("L", (rim.width * S, rim.height * S), 255); c = rim.width * S / 2; r = .857 / 1.15 * c
ImageDraw.Draw(m).ellipse((c - r, c - r, c + r, c + r), fill=0); m = m.resize(rim.size, Image.LANCZOS); a = rim.getchannel("A"); rim.putalpha(Image.composite(a, m, m.point(lambda v: 255 if v == 255 else 0))); save(rim, "rim", 90)
save(Image.open(SPR / "hub.png").convert("RGBA"), "hub", 90); save(tight(Image.open(SPR / "ptr.png").convert("RGBA")), "pointer", 90)
save(Image.open(SRC / "field.png").convert("RGB").resize((1600, 900), Image.LANCZOS), "field", 84)
f = Image.open(SRC / "farm.jpg").convert("RGB"); k = f.width / 1600; h = f.crop([round(v * k) for v in (768, 106, 1534, 412)]).convert("RGBA")
m = Image.new("L", h.size, 0); ImageDraw.Draw(m).rounded_rectangle((3, 3, h.width - 4, h.height - 4), 34, fill=255); h.putalpha(m); save(h, "holo", 88)
for n in ["n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8"]:
    im = Image.open(SRC / f"{n}.png").convert("RGBA"); save(im.resize((300, round(300 * im.height / im.width)), Image.LANCZOS), n)   # not cut tight: the page knows where things are
b = Image.open(SRC / "box.png").convert("RGBA"); save(tight(b.crop((round(b.width * .87), 0, b.width, round(b.height * .42)))), "flag")
for i in ["i1", "i2", "i3", "i4", "i5", "i7", "i8"]: cut(i, 260)
for n, w in [("cow", 460), ("dunny", 330), ("sheep", 230), ("ute", 480), ("h-ufo", 220)]: cut(n, w, "alien" if n == "h-ufo" else None)
# the fence: two rails of real planks that meet end to end, and the posts behind the joins (one tile is 960 wide on the page, saved at 1.5 times)
from PIL import ImageEnhance
R = [Image.open(SRC / f"rail{i}.png").convert("RGBA").resize((736, 54), Image.LANCZOS) for i in (1, 2)]; F = Image.new("RGBA", (1440, 54)); F.alpha_composite(R[0], (0, 0)); F.alpha_composite(R[1], (704, 0)); save(ImageEnhance.Brightness(F).enhance(1.12), "rail", 88)
P = Image.open(SRC / "fpost.png").convert("RGBA"); P = P.resize((66, round(66 * P.height / P.width)), Image.LANCZOS); B = Image.new("RGBA", (720, P.height)); B.alpha_composite(P, (327, 0)); save(ImageEnhance.Brightness(B).enhance(.86), "fence-post", 88)
