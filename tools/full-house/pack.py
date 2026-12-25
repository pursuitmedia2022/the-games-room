# python3 pack.py <layers dir>   packs the rendered layers into site/brand/full-house/*.webp
import sys, numpy as np
from pathlib import Path
from PIL import Image
D = Path(sys.argv[1]); O = Path(__file__).resolve().parents[2] / "site/brand/full-house"; O.mkdir(parents=True, exist_ok=True)
im = lambda n: Image.open(D / f"{n}.png").convert("RGBA")
im("stand").save(O / "stand.webp", quality=90, method=6)
def strip(names, box, out):
    w, h = box[2] - box[0], box[3] - box[1]; s = Image.new("RGBA", (w * len(names), h))
    for i, n in enumerate(names): s.paste(im(n).crop(box), (i * w, 0))
    s.save(O / out, quality=84, method=6); print(out, box, s.size, (O / out).stat().st_size)
def bounds(names):
    b = [im(n).getchannel("A").getbbox() for n in names]; return (min(x[0] for x in b) - 2, min(x[1] for x in b) - 2, max(x[2] for x in b) + 2, max(x[3] for x in b) + 2)
F, B, C = [f"front_{k}" for k in range(6)], [f"back_{k}" for k in range(6)], [f"crank_{k}" for k in range(24)]
cage = bounds(F + B); strip(F, cage, "front.webp"); strip(B, cage, "back.webp"); strip(C, bounds(C), "crank.webp")
# shading for a flat coloured ball: black where the white ball is dark, then white where the black ball shines
w, b = (np.asarray(im(n)).astype(np.float32) / 255 for n in ("ballw", "ballb")); a = w[..., 3]
dark = np.clip(1 - (w[..., :3].mean(-1) - b[..., :3].mean(-1) * .6), 0, 1); shine = np.clip(b[..., :3].mean(-1), 0, 1)
out = np.zeros((360, 720, 4), np.uint8); out[:, :360, 3] = dark ** 1.7 * a * 255; out[:, 360:, :3] = 255; out[:, 360:, 3] = shine * .8 * a * 255
Image.fromarray(out).save(O / "ball.webp", quality=92, method=6); print("ball bbox", im("ballw").getchannel("A").getbbox())
