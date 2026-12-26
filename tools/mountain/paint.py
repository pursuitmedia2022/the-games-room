"""Get Off My Mountain!: makes every picture in site/brand/mountain/ from the two paintings.

python3 tools/mountain/paint.py <folder>     (project files concepts/mountain/src: goat.png = the scene, goats.png = the six goats)

The scene is 2048 x 1152 (1600 x 900 stage units). The goat painted on his crag is taken out, because the game moves him about. The picture is then
carried on past its edges for other screen shapes: the sky and snow above and below, and the forest and peaks from its right-hand side on the left.
Needs: pip install opencv-python-headless pillow numpy
"""
import os, sys
import cv2
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(__file__), "../../site/brand/mountain")
os.makedirs(OUT, exist_ok=True)
S = 2048 / 1600
u = lambda n: int(round(n * S))
im = cv2.imread(os.path.join(SRC, "goat.png")).astype(np.float32)
H, W = im.shape[:2]


def soft(shape, x0, y0, x1, y1, r):
    m = np.zeros(shape[:2], np.float32)
    m[y0:y1, x0:x1] = 1
    return cv2.GaussianBlur(m, (0, 0), r)[..., None]


# 1. the goat goes: open sky from a clear strip on his right, down to the snow he sits on
x0, x1, y0, y1 = u(1252), u(1412), u(44), u(190)
left, right = im[y0:y1, x0 - u(14):x0].mean(1), im[y0:y1, x1:x1 + u(14)].mean(1)
k = np.linspace(0, 1, x1 - x0)[None, :, None]
sky = left[:, None] * (1 - k) + right[:, None] * k
sky = cv2.GaussianBlur(sky.astype(np.float32), (0, 0), 7) + np.random.default_rng(3).normal(0, 1.6, (y1 - y0, x1 - x0, 1))
m = np.zeros((H, W), np.uint8)
goat = np.array([[1254, 50], [1410, 50], [1410, 112], [1394, 176], [1372, 186], [1330, 189], [1290, 187], [1262, 178], [1254, 110]], np.float32) * S
cv2.fillPoly(m, [goat.astype(np.int32)], 255)
m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2.2)[y0:y1, x0:x1, None]
im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - m) + sky * m

# 2. more picture past the edges, for screens that are wider or squarer than 16:9
PX, PY = u(320), u(200)
big = cv2.copyMakeBorder(im, PY, PY, PX, PX, cv2.BORDER_REFLECT_101)
strip = big[:, PX + W - PX - u(40):PX + W][:, ::-1]                 # the forest on the right, mirrored, stands in for the far left
w = strip.shape[1]
n = u(24)                                                           # the sunrise on the left warms it, less and less the further out
warm = big[:, w:w + n].mean(1) - strip[:, -n:].mean(1)
warm = cv2.blur(warm[:, None].astype(np.float32), (1, u(60)))
strip = strip + warm * np.exp(-(w - 1 - np.arange(w)) / u(110))[None, :, None]
fade = np.clip((np.arange(w) - (w - u(64))) / u(56), 0, 1)[None, :, None]
big[:, :w] = strip * (1 - fade) + big[:, :w] * fade


def smear(row, n, dark):
    """n rows that carry a row on, softer the further away they are."""
    levels = [cv2.GaussianBlur(row[None], (0, 0), r)[0] for r in (2, 12, 40, 110, 240)]
    out = np.empty((n, *row.shape), np.float32)
    for i in range(n):
        t = min(1, i / n * 2.4) * 4
        j = min(3, int(t))
        out[i] = (levels[j] * (1 - (t - j)) + levels[j + 1] * (t - j)) * (1 - dark * i / n)
    return out


big[:PY] = smear(big[PY:PY + 4].mean(0), PY, .22)[::-1]             # sky, softer and deeper the higher it goes
y = PY + H
big[y:] = smear(big[y - 5:y - 1].mean(0), big.shape[0] - y, .3)     # snow below the fence
big = np.clip(big, 0, 255).astype(np.uint8)
rgb = Image.fromarray(cv2.cvtColor(big, cv2.COLOR_BGR2RGB))
rgb.save(os.path.join(OUT, "scene.webp"), quality=86, method=6)
print("scene", rgb.size)

# 3. the phone's picture: the mountain on its own, tall
phone = rgb.crop((PX + u(860), PY - u(170), PX + u(1470), PY + u(900) + u(0))).resize((720, int(720 * 1070 / 610)), Image.LANCZOS)
phone.save(os.path.join(OUT, "phone.webp"), quality=80, method=6)

# 4. a plank of the sign, for the plaques along the bottom and the buttons on the phone
Image.fromarray(cv2.cvtColor(np.clip(im[u(306):u(386), u(118):u(598)], 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)).save(os.path.join(OUT, "plank.webp"), quality=84, method=6)

# 5. the goats, each trimmed and put on the same square with the chip in the middle
sheet = Image.open(os.path.join(SRC, "goats.png")).convert("RGBA")
cw, ch = sheet.width / 3, sheet.height / 2
for i, name in enumerate(["scowl", "shout", "charge", "laugh", "shock", "sulk"]):
    cx, cy = i % 3, i // 3
    g = sheet.crop((int(cx * cw), int(cy * ch), int((cx + 1) * cw), int((cy + 1) * ch)))
    a = np.array(g)
    a[a[..., 3] < 12] = 0
    _, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8))
    a[lab != 1 + st[1:, cv2.CC_STAT_AREA].argmax()] = 0             # no stray specks
    g = Image.fromarray(a)
    g = g.crop(g.getbbox())
    print(name, g.size)
    s = 400 / max(g.size)
    g = g.resize((round(g.width * s), round(g.height * s)), Image.LANCZOS)
    sq = Image.new("RGBA", (400, 400))
    sq.paste(g, ((400 - g.width) // 2, 400 - g.height))
    sq.save(os.path.join(OUT, f"goat-{name}.webp"), quality=88, method=6)
