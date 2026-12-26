# python spinpack.py <folder of spin-3-NN.png> <out.webp>   Kevin's pick (2026-12-26), number 3: 48 frames, 20 a second, trimmed to what moves = site/brand/games/full-house.webp
import sys, glob
from PIL import Image
F = [Image.open(f).convert("RGBA") for f in sorted(glob.glob(sys.argv[1]+"/spin-3-*.png"))]; assert len(F) == 48
B = [f.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox() for f in F]; b = (min(x[0] for x in B), min(x[1] for x in B), max(x[2] for x in B), max(x[3] for x in B)); w = 640; h = round(w*(b[3]-b[1])/(b[2]-b[0]))
F = [f.crop(b).resize((w, h), Image.LANCZOS) for f in F]; F[0].save(sys.argv[2], save_all=True, append_images=F[1:], duration=50, loop=0, quality=50, alpha_quality=60, method=4, minimize_size=False, kmax=1); print(b, w, h)
