"""Close Call's logo, "Down the barrel" (Kevin 2026-12-26): gold circus letters, the O is a cannon's mouth and Gustavo is fired out of it.
Cuts the 3D pictures into the pieces that js/lib/logofx.js (cannonLogo) moves, writes their movement to css/logo-closecall.css
and makes the still picture brand/games/close-call.webp.
  python3 tools/close-call/logo/pack.py <folder with gold-C.png ... o-muzzle.png>
The folder: letters.py gold <folder> and cannonos.py muzzle <folder> (Blender), or concepts/close-call/logo/src/l in the project files."""
import math, sys, json, pathlib
from PIL import Image, ImageDraw, ImageFilter
SRC, ROOT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parents[3]
FX = ROOT / "site/brand/games/fx"; W, H = 1280, 720
EM, Y1, Y2 = 330, 222, 498; WID = dict(C=.62, L=.56, O=.84, S=.48, E=.59, A=.68); K = EM * .92; BORE = K * .292
LOOP, GO, FLY = 9, 3, 1.35  # seconds: the whole loop, when the cannon goes off, how long he is out

def layout(word):
    x = W / 2 - (sum(WID[c] for c in word) + .035 * (len(word) - 1)) * EM / 2; out = []
    for c in word: out.append(x + WID[c] * EM / 2); x += (WID[c] + .035) * EM
    return out
def piece(im, size):  # the picture at its size, with its soft shadow, centred on a bigger see-through square
    im = im.resize((round(size), round(size)), Image.LANCZOS); m = 40; c = Image.new("RGBA", (im.width + 2 * m,) * 2)
    a = Image.new("L", c.size); a.paste(im.getchannel("A"), (m, m + 9)); a = a.filter(ImageFilter.GaussianBlur(8)).point(lambda v: v * .45)
    c.putalpha(a); c.alpha_composite(im, (m, m)); return c
def cut(im, cx, cy, name):  # save the used part and say where it goes, in % of the logo
    b = im.getbbox(); p = im.crop(b); x, y = cx - im.width / 2 + b[0], cy - im.height / 2 + b[1]
    p.save(FX / f"close-call-{name}.webp", quality=88, method=6); still.alpha_composite(p, (round(x), round(y)))
    return dict(src=name, x=round(x / W * 100, 3), y=round(y / H * 100, 3), w=round(p.width / W * 100, 3), h=round(p.height / H * 100, 3), ox=round(cx / W * 100, 3), oy=round(cy / H * 100, 3))

still = Image.new("RGBA", (W, H)); FX.mkdir(exist_ok=True); gold = {c: piece(Image.open(SRC / f"gold-{c}.png").convert("RGBA"), EM * 1.3) for c in "CLSEA"}
xs = layout("CLOSE"); OX = xs[2]; letters = []
for i, c in enumerate("CLOSE"):
    if i != 2: letters.append(cut(gold[c], xs[i], Y1, c.lower()) | dict(row=1, push=(-1 if i < 2 else 1) * (1 if abs(i - 2) < 2 else .55), wait=0))
for i, (c, x) in enumerate(zip("CALL", layout("CALL"))): letters.append(cut(gold[c], x, Y2, c.lower()) | dict(row=2, push=0, wait=round(.05 + i * .03, 2)))
muzzle = cut(piece(Image.open(SRC / "o-muzzle.png").convert("RGBA"), K * 1.3), OX, Y1, "muzzle")

# Gustavo, big enough for when he is right in front of you; his picture's middle is 38.3% / 67% of the way in
g = Image.open(ROOT / "site/brand/close-call/film/gustavo.webp").convert("RGBA"); BIG, IN = 330, 156
mid = (g.width / 2, g.height * .766 / 1.1431); b = g.getbbox(); k = BIG * 2.26 / g.width; g = g.crop(b); man = g.resize((round(g.width * k), round(g.height * k)), Image.LANCZOS)
man.save(FX / "close-call-gustavo.webp", quality=88, method=6); off = ((b[0] - mid[0]) * k, (b[1] - mid[1]) * k); GY = Y1 + 12
def man_box(d): s = d / BIG; return [off[0] * s, off[1] * s, man.width * s, man.height * s]
def pct(v, of): return round(v / of * 100, 3)
fx, fy, fw, fh = man_box(BIG); fly = dict(x=pct(OX + fx, W), y=pct(GY + fy, H), w=pct(fw, W), h=pct(fh, H))
D = BORE * 2; ix, iy, iw, ih = man_box(IN); seat = dict(x=pct(BORE + ix, D), y=pct(BORE + 12 + iy, D), w=pct(iw, D), h=pct(ih, D)); hole = dict(x=pct(OX - BORE, W), y=pct(Y1 - BORE, H), w=pct(D, W), h=pct(D, H))
S = 4; n = round(D * S); inside = Image.new("RGBA", (n, n)); m = man.resize((round(iw * S), round(ih * S)), Image.LANCZOS); inside.alpha_composite(m, (round((BORE + ix) * S), max(0, round((BORE + 12 + iy) * S))))
r = Image.radial_gradient("L").resize((round(n * 1.4143),) * 2); q = (r.width - n) // 2; r = r.crop((q, q, q + n, q + n)); shade = Image.new("RGBA", (n, n), (10, 2, 4, 0)); shade.putalpha(r.point(lambda v: max(0, min(1, (v / 180 - .55) / .45)) * 97)); inside.alpha_composite(shade)
disc = Image.new("L", (n, n)); ImageDraw.Draw(disc).ellipse((0, 0, n - 1, n - 1), fill=255); hold = Image.new("RGBA", (n, n)); hold.paste(inside, (0, 0), disc); still.alpha_composite(hold.resize((round(D),) * 2, Image.LANCZOS), (round(OX - BORE), round(Y1 - BORE)))
still.save(ROOT / "site/brand/games/close-call.webp", quality=90, method=6)

# smoke: each puff's place when it has drifted out, and its size
noise = lambda i: (math.sin(i * 127.1 + 31.7) * 43758.5453) % 1
smoke = []
for i in range(16):
    a, s, r = noise(i + 3) * 6.28, 90 + noise(i + 12) * 270, (42 + noise(i + 5) * 40) * 2.6
    smoke.append(dict(x=pct(OX - r, W), y=pct(Y1 - r, H), w=pct(2 * r, W), h=pct(2 * r, H), dx=pct(math.cos(a) * s, 2 * r), dy=pct(math.sin(a) * s * .8 - 50, 2 * r), life=round(.8 + noise(i + 7) * .7, 2)))

# movement
P = lambda t: f"{round(max(0, min(LOOP, t)) / LOOP * 100, 2):g}%"
def frames(name, stops): return f"@keyframes {name} {{ " + " ".join(f"{P(t)} {{ {css} }}" for t, css in stops) + " }\n"
knock = [(0, 0), (GO, 0)] + [(GO + (j + .5) * math.pi / 26, math.exp(-5 * (j + .5) * math.pi / 26) * (-1) ** j) for j in range(6)] + [(GO + .85, 0), (LOOP, 0)]
css = "/* Close Call's logo: made by tools/close-call/logo/pack.py, don't edit by hand. Only moves and fades, so a TV needn't redraw anything. */\n"
css += frames("ccl-knock", [(t, f"transform: translate(calc(var(--p) * {a * 1.25:.3f}%), {-abs(a) * 1.25:.3f}%) rotate(calc(var(--p) * {a * 6.9:.2f}deg))") for t, a in knock])
css += frames("ccl-jolt", [(t, f"transform: translateY({a * 1.53:.3f}%)") for t, a in knock])
back = GO + FLY
css += frames("ccl-kick", [(0, "transform: none"), (GO, "transform: none"), (GO + .17, "transform: scale(1.1)"), (GO + .35, "transform: none"), (back, "transform: none"), (back + .07, "transform: scale(1.03)"), (back + .21, "transform: scale(.985)"), (back + .4, "transform: none"), (LOOP, "transform: none")])
shake = [(GO - .3 + j * .045, f"opacity: 1; transform: translateX({(-1) ** j * 1.7}%) scale(.8)") for j in range(1, 6)]
css += frames("ccl-seat", [(0, "opacity: 1; transform: none"), (GO - .35, "opacity: 1; transform: none")] + shake + [(GO - .01, "opacity: 1; transform: scale(.8)"), (GO, "opacity: 0; transform: scale(1.16)"), (back - .01, "opacity: 0; transform: scale(1.16)"), (back, "opacity: 1; transform: scale(1.16)"), (back + .25, "opacity: 1; transform: none"), (LOOP, "opacity: 1; transform: none")])
go = []
for j in range(19):
    u = j / 18; z = max(0, math.sin(u * math.pi)); d = IN + (BIG - IN) * z ** .8
    go.append((GO + u * FLY, f"opacity: 1; transform: translate({math.sin(u * 9) * 10 * z / W * 100:.3f}%, {z * 105 / H * 100:.2f}%) rotate({z * .35 * math.sin(u * 12):.3f}rad) scale({d / BIG:.3f})"))
hide = f"opacity: 0; transform: scale({IN / BIG:.3f})"
css += frames("ccl-fly", [(0, hide), (GO - .01, hide)] + go + [(back + .01, hide), (LOOP, hide)])
css += frames("ccl-puff", [(0, "opacity: 0; transform: scale(.3)"), (GO - .01, "opacity: 0; transform: scale(.3)")] + [(GO + v, f"opacity: {o}; transform: translate(calc(var(--x) * {1 - math.exp(-v * 3.2):.3f}), calc(var(--y) * {1 - math.exp(-v * 3.2):.3f})) scale({(1 + v * 1.4) / 2.6:.3f})") for v, o in [(0, .8), (.12, .8), (.3, .75), (.55, .48), (.85, .2), (1.2, 0)]] + [(LOOP, "opacity: 0; transform: scale(.3)")])
css += frames("ccl-flash", [(0, "opacity: 0; transform: scale(.5)"), (GO - .01, "opacity: 0; transform: scale(.5)"), (GO, "opacity: 1; transform: scale(.55)"), (GO + .22, "opacity: 0; transform: scale(1)"), (LOOP, "opacity: 0; transform: scale(.5)")])
(ROOT / "site/css/logo-closecall.css").write_text(css)
R = 300; data = dict(loop=LOOP, go=GO, letters=letters, muzzle=muzzle, hole=hole, seat=seat, fly=fly, at=[pct(OX, W), pct(GY, H)], flash=dict(x=pct(OX - R, W), y=pct(Y1 - R, H), w=pct(2 * R, W), h=pct(2 * R, H)), smoke=smoke)
(ROOT / "site/js/lib/closecall-logo.js").write_text("// The places of Close Call's logo pieces, in % of the logo. Made by tools/close-call/logo/pack.py, don't edit by hand.\nexport const CLOSECALL = " + json.dumps(data, separators=(",", ":")) + ";\n")
