"""Mine's Bigger: makes every picture in site/brand/pyramid/.

1. tools/pyramid/stones.py renders the pyramids stone by stone in Blender (pip install bpy):
     python3 tools/pyramid/stones.py <r>/4 0 30 48 4; python3 tools/pyramid/stones.py <r>/3 0 14 48 3; python3 tools/pyramid/stones.py <r>/3 0 0 48 1
2. python3 tools/pyramid/paint.py <src> <r> [scene|cast|stones]
     src = project files concepts/pyramid: grand/src/gvalley.png (the empty valley, 2048 x 1152 = 1600 x 900 stage units) and src/cast.png (the four characters)

The valley is carried on past its edges for other screen shapes: 320 units each side, 200 above and below.
"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter

SRC, REN, ONLY = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else ""
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/pyramid")
os.makedirs(OUT, exist_ok=True)


def scene():
    im = Image.open(f"{SRC}/grand/src/gvalley.png").convert("RGB")
    W, H = im.size
    k = W / 1600
    sx, sy = round(320 * k), round(200 * k)
    a = np.asarray(im)
    # the sides: the picture again in the mirror, sinking into the dark
    left, right = a[:, :sx][:, ::-1].astype(np.float32), a[:, W - sx:][:, ::-1].astype(np.float32)
    fall = lambda start, over: np.clip(1 - (np.arange(sx) / k - start) / over, .05, 1)[None, :, None]
    dark = np.array([7, 17, 42], np.float32)
    fl, fr = fall(50, 90)[:, ::-1], fall(40, 200)
    left, right = left * fl + dark * (1 - fl), right * fr + dark * (1 - fr)
    wide = np.concatenate([left, a.astype(np.float32), right], 1)
    # above: more night, with stars. below: more of the dark stone
    rng = np.random.default_rng(5)
    row = np.repeat(np.median(wide[:30, :, :], (0, 1))[None, None], wide.shape[1], 1) # one night blue, so the moon leaves no mark
    sky = np.repeat(row, sy, 0) * np.linspace(.6, 1.15, sy)[:, None, None]
    n = 900
    ys, xs, b = rng.integers(0, sy, n), rng.integers(0, wide.shape[1], n), rng.random(n) ** 3 * 190 + 25
    stars = np.zeros(sky.shape[:2], np.float32); stars[ys, xs] = b
    big = rng.random(n) > .9; stars[np.minimum(ys[big] + 1, sy - 1), xs[big]] = b[big]
    soft = np.asarray(Image.fromarray(np.clip(stars, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), np.float32) * 2.2
    sky += soft[..., None] * np.array([.86, .93, 1.0])
    blend = np.linspace(0, 1, 90)[:, None, None] # the top edge melts into it
    wide[:90] = wide[:90] * blend + row * 1.15 * (1 - blend)
    floor = wide[H - sy:][::-1] * np.linspace(1, .45, sy)[:, None, None]
    full = np.clip(np.concatenate([sky, wide, floor], 0), 0, 255).astype(np.uint8)
    full = Image.fromarray(full)
    full.save(f"{OUT}/valley.webp", quality=80, method=6)
    # the phone's wallpaper: the temple under the moon
    im.crop((round(556 * k), 0, round(1076 * k), H)).resize((720, 1246), Image.LANCZOS).save(f"{OUT}/phone.webp", quality=78, method=6)


def cast():
    im = Image.open(f"{SRC}/src/cast.png").convert("RGBA")
    w, h = im.size
    for name, x, y in (("pharaoh", 0, 0), ("pharaoh-cross", 1, 0), ("croc", 0, 1), ("cat", 1, 1)):
        p = im.crop((x * w // 2, y * h // 2, (x + 1) * w // 2, (y + 1) * h // 2))
        p = p.crop(p.getchannel("A").point(lambda v: 255 * (v > 30)).getbbox())
        s = max(p.size)
        q = Image.new("RGBA", (s, s))
        q.paste(p, ((s - p.width) // 2, (s - p.height) // 2))
        q.resize((420, 420), Image.LANCZOS).save(f"{OUT}/{name}.webp", quality=86, method=6)


def stones():
    for base in (4, 3): # the box lib/pyramidstage.js lays on the ground: 520 x 500 of the 600 x 600 render
        for f in sorted(glob.glob(f"{REN}/{base}/s*.png")):
            Image.open(f).crop((40, 60, 560, 560)).save(f"{OUT}/{'full' if base == 4 else 'quick'}-{int(os.path.basename(f)[1:3])}.webp", quality=84, method=6)
    b = Image.open(f"{REN}/3/block.png")
    b = b.crop(b.getchannel("A").point(lambda v: 255 * (v > 30)).getbbox())
    b.save(f"{OUT}/stone.webp", quality=86, method=6)
    print("stone", b.size)


for f in (scene, cast, stones):
    if not ONLY or ONLY == f.__name__:
        f()
