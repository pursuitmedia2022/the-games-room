# Cuts the Banker's eyes and eyebrows loose from his picture so the Cashier can move them (css/cashier.css, .cs-face).
# python3 bankerface.py <repo>/site : reads brand/capitalism/cast/banker.webp, writes brand/cashier/banker-face.webp, four cells one under the other:
# his face without pupils and brows, the pupils, the left brow, the right brow. Box in the 640 x 732 picture: X, Y, W, H below.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S = sys.argv[1]; X, Y, W, H = 235, 385, 160, 100; K = 8
src = np.asarray(Image.open(S + "/brand/capitalism/cast/banker.webp").convert("RGB").crop((X, Y, X + W, Y + H))).astype(float)
def mask(draw, blur=0):   # drawn eight times bigger, in the coordinates of the enlarged box
    m = Image.new("L", (W * K, H * K)); draw(ImageDraw.Draw(m))
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m.resize((W, H), Image.BOX)).astype(float) / 255
def brow(pts, w): return lambda d: (d.line(pts, fill=255, width=w, joint="curve"), [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=255) for x, y in pts])
LB = [(112, 346), (190, 322), (290, 328), (390, 350), (470, 380), (532, 402)]
RB = [(775, 250), (850, 195), (925, 142), (1000, 122), (1070, 145), (1140, 200), (1212, 264)]
browL, browR = mask(brow(LB, 78), 10), mask(brow(RB, 66), 8)
# His brows throw a gold glow on his skin. Skin is a smooth slope of colour, so it is worked out from the clean parts and painted in all round the brows,
# up to the eyelids and the brim of his hat.
keep = mask(lambda d: (d.ellipse((136, 428, 540, 790), fill=255), d.ellipse((772, 436, 1176, 800), fill=255), d.polygon([(600, 0), (1280, 0), (1280, 122), (1040, 80), (850, 48)], fill=255)), 4)
near = np.maximum(mask(brow(LB, 150), 24), mask(brow(RB, 150), 24)) * (1 - keep)
gy, gx = np.mgrid[0:H, 0:W]; clean = (near < .01) & (keep < .01) & (gy > 15) & (gy < 88) & (gx > 15) & (gx < 152)
slope = np.stack([np.ones_like(gx), gx / W, gy / H, gx * gy / W / H], -1).astype(float)
skin = np.clip(slope @ np.linalg.lstsq(slope[clean], src[clean], rcond=None)[0], 0, 255)
plate = src * (1 - near[..., None]) + skin * near[..., None]
EYES = [(338, 655, 606), (975, 663, 614)]   # middle of each pupil, and where the lid ends
pup = np.zeros((H, W))
for cx, cy, lid in EYES:
    r = 92; pup = np.maximum(pup, mask(lambda d: (d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255), d.rectangle((cx - 120, 0, cx + 120, lid), fill=0)), 3))
    for y in range(int(lid / K) - 1, int((cy + r) / K) + 2):   # the white of the eye, straight across from side to side
        dy = (y + .5) * K - cy; half = (max(0, (r + 14) ** 2 - dy * dy)) ** .5
        if half < 8: continue
        a, b = int((cx - half) / K) - 1, int((cx + half) / K) + 1; t = np.linspace(0, 1, b - a + 1)[:, None]
        plate[y, a:b + 1] = src[y, a - 1:a + 1].mean(0) * (1 - t) + src[y, b:b + 2].mean(0) * t
edge = Image.new("L", (W, H)); ImageDraw.Draw(edge).rectangle((4, 4, W - 5, H - 5), fill=255); edge = np.asarray(edge.filter(ImageFilter.GaussianBlur(1.5))) / 255.
cells = [np.dstack([plate, edge * 255])] + [np.dstack([src, m * 255]) for m in (pup, browL, browR)]
Image.fromarray(np.vstack(cells).clip(0, 255).round().astype("uint8"), "RGBA").save(S + "/brand/cashier/banker-face.webp", lossless=True)
