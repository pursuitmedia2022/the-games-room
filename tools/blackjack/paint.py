# Club 21 (Blackjack, Kevin's pick 2026-12-26): python paint.py <folder with the originals>  -> site/brand/club21/*.webp
# The originals are in the project files, concepts/blackjack/src: vip = the VIP Room, strips = the leather bill folders and the marble bar
# (both ElevenLabs, gpt-image-2.5-sunburst), bj-dj = DJ Black Jack, a render of tools/profile-chips/blackjack.js.
# Needs opencv-python-headless and pillow. Places are in stage units, 1600 x 900 (css/club21.css).
import sys, os
import cv2, numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/club21/")
K = 1.28              # pixels a unit
SIDE, OVER = 320, 160 # the room runs this far past the stage, for wider and taller screens

def save(i, n, q=84): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
def pil(a): return Image.fromarray(cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB))

# the room, carried on past its edges as a mirror image that sinks into the dark
room = cv2.resize(cv2.imread(D + "vip.png"), (2048, 1152), interpolation=cv2.INTER_LANCZOS4)
sx, sy = round(SIDE * K), round(OVER * K)
big = cv2.copyMakeBorder(room, sy, sy, sx, sx, cv2.BORDER_REFLECT_101)
soft = cv2.resize(cv2.GaussianBlur(cv2.resize(big, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), (0, 0), 5), big.shape[1::-1])
y = np.arange(big.shape[0], dtype=np.float32)[:, None]; x = np.arange(big.shape[1], dtype=np.float32)[None]
up = np.clip((sy - y) / sy, 0, 1); side = np.clip(np.maximum(sx - x, x - (big.shape[1] - sx)) / sx, 0, 1)
b = np.clip(up * 3, 0, 1)[..., None]; dark = ((1 - .8 * up) * (1 - .55 * side))[..., None]
save(pil((big * (1 - b) + soft * b) * dark), "room", 82)
# the phone's backdrop: the middle of the room, tall
save(pil(room[:, 700:1348]).resize((900, 1600), Image.LANCZOS), "phone", 76)

# a bill folder, cut out clean, with a fresh receipt in it
st = Image.open(D + "strips.png").convert("RGB"); Z = 4; bx = (31, 480, 157, 634)
f = st.crop(bx).resize(((bx[2] - bx[0]) * Z, (bx[3] - bx[1]) * Z), Image.LANCZOS)
at = lambda pts: [((a - bx[0]) * Z, (c - bx[1]) * Z) for a, c in pts]
SS = 2; m = Image.new("L", (f.width * SS, f.height * SS)); d = ImageDraw.Draw(m); big2 = lambda pts: [(a * SS, c * SS) for a, c in at(pts)]
d.polygon(big2([(40.5, 505.5), (53, 505.5), (53, 482), (125, 482), (126, 504), (144, 504), (147, 516), (155.5, 627), (137, 630), (34, 630), (33, 627)]), fill=255)
paper = [(53, 482), (125, 482), (120.3, 566), (47, 588)]
r = Image.new("RGB", f.size, "#f3dfc0"); g = Image.new("L", (f.width * SS, f.height * SS)); ImageDraw.Draw(g).polygon(big2(paper), fill=255)
shade = Image.linear_gradient("L").resize(f.size).point(lambda v: int(v * .22)); r.paste("#b98f5c", mask=shade)
f.paste(r, mask=g.resize(f.size, Image.LANCZOS)); f.putalpha(m.resize(f.size, Image.LANCZOS)); save(f.resize((f.width * 3 // 4, f.height * 3 // 4), Image.LANCZOS), "tab", 90)

# the marble bar the folders stand on: a clean stretch from between two folders' feet, mirrored so it runs on for ever
bar = cv2.imread(D + "strips.png")[634:720]
bar = cv2.resize(bar, None, fx=1.6, fy=1.6, interpolation=cv2.INTER_LANCZOS4); save(pil(np.hstack([bar, bar[:, ::-1]])), "bar", 82)
i = Image.open(D + "bj-dj.png").convert("RGBA"); save(i.resize((420, round(420 * i.height / i.width)), Image.LANCZOS), "dj", 90)
