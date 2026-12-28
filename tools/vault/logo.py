# The Vault's moving logo (site/brand/fx): the door without its spokes, the wheel of twelve gold spokes, and the lettering, each on its own layer.
# python3 tools/vault/logo.py
import numpy as np, os
from PIL import Image, ImageFilter
from scipy import ndimage as N
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
im = np.asarray(Image.open(f"{ROOT}/site/brand/the-vault.webp").convert("RGBA")).astype(np.float32)
H, W = im.shape[:2]; CX, CY = 345, 266
rgb, al = im[..., :3], im[..., 3]
# lettering: the gold faces, plus the black edge that sits close round them
gold = (rgb[..., 0] - rgb[..., 2] > 55) & (al > 120)
l, n = N.label(N.binary_opening(gold, iterations=2)); m = np.zeros((H, W), bool)
for i, (ys, xs) in enumerate(N.find_objects(l)):
    the = ys.start > 140 and ys.stop < 200 and xs.start > 262 and xs.stop < 418
    vault = ys.start > 200 and ys.stop < 372
    if (l[ys, xs] == i + 1).sum() > (250 if the else 5000) and (the or vault): m |= l == i + 1
faces = N.binary_dilation(m, iterations=3)
near = N.distance_transform_edt(~faces)
dark = (rgb.max(2) < 70) & (near < 20)
disk = np.hypot(*np.mgrid[-6:7, -6:7]) <= 6
m = N.binary_opening(faces | (dark & (near < 13)), structure=disk) | N.binary_dilation(faces, iterations=5)
l, n = N.label(~m); sz = N.sum(~m, l, range(1, n + 1)); m |= np.isin(l, [i + 1 for i in range(n) if sz[i] < 150])
words = im.copy(); a = np.asarray(Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)
words[..., 3] = al * a / 255
# the door: smooth steel, blended from the steel round about, wherever a spoke or a letter sat on the inner plate
yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot(xx - CX, yy - CY); t = np.degrees(np.arctan2(yy - CY, xx - CX))
off = np.abs((t + 15) % 30 - 15); spoke = (r * np.sin(np.radians(off)) < 25) & (r < 211)
plate = r < 211; gold = N.binary_dilation(gold, iterations=5); ok = plate & ~spoke & ~gold & ~N.binary_dilation(m, iterations=7); fill = np.zeros_like(rgb); done = np.zeros((H, W))
for sg in (5, 12, 30, 80):
    w = N.gaussian_filter(ok.astype(np.float32), sg); f = np.stack([N.gaussian_filter(rgb[..., k] * ok, sg) for k in range(3)], 2) / np.maximum(w, 1e-4)[..., None]
    k = np.clip(w / .15, 0, 1) * (1 - done); fill += f * k[..., None]; done += k
fill /= np.maximum(done, 1e-3)[..., None]
sm = N.gaussian_filter((plate & ~ok).astype(np.float32), 1.2) * np.clip((208 - r) / 3, 0, 1)
door = im.copy(); door[..., :3] = rgb * (1 - sm[..., None]) + fill * sm[..., None]
# the wheel: the top spoke with its shaft stretched to the middle, copied round
sp = Image.fromarray(im.astype("uint8")).crop((CX - 10, 65, CX + 12, 135))
s = np.asarray(sp).astype(np.float32); s[..., 3] = 255
s[:, 0, 3] = s[:, -1, 3] = 90; s[0, :, 3] = 90
sp = Image.fromarray(s.astype("uint8")); R = 220; big = Image.new("RGBA", (2 * R, 2 * R))
one = Image.new("RGBA", (2 * R, 2 * R)); top = R - (CY - 65)
one.paste(sp.crop((0, 40, 22, 60)).resize((22, R - 20 - top - 40)), (R - 10, top + 40)); one.paste(sp.crop((0, 0, 22, 40)), (R - 10, top))
for k in range(12): big.alpha_composite(one.rotate(30 * k, resample=Image.BICUBIC))
OUT = f"{ROOT}/site/brand/games/fx"
def save(x, n): (x if isinstance(x, Image.Image) else Image.fromarray(np.clip(x, 0, 255).astype("uint8"))).save(f"{OUT}/the-vault-{n}.webp", quality=90, alpha_quality=95, method=6)
save(words, "words"); save(door, "door"); save(big, "wheel")
print("wheel box %", [round(v, 3) for v in ((CX - R) / W * 100, (CY - R) / H * 100, 2 * R / W * 100, 2 * R / H * 100)])
