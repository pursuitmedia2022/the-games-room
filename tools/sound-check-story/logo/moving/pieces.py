# python pieces.py <work folder>/out  -> site/brand/games/fx/sound-check-*.webp and the still logo, brand/games/sound-check.webp (see pieces.cjs)
import glob, os, sys
from PIL import Image
Q = sys.argv[1]; B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../site/brand/"); O = B+"games/fx/"
for i in range(10):
    for k in "lw": Image.open(f"{Q}/{k}{i}.png").save(f"{O}sound-check-{k}{i}.webp", quality=88, method=6)
f = [Image.open(p).convert("RGBA") for p in sorted(glob.glob(Q+"/m[0-9]*.png"))]
f[0].save(O+"sound-check-mask.webp", save_all=True, append_images=f[1:], duration=[33, 33, 34]*40, loop=0, quality=62, alpha_quality=80, method=4)
Image.open(Q+"/mask.png").save(O+"sound-check-mask-still.webp", quality=88, method=6)
Image.open(Q+"/still.png").save(B+"games/sound-check.webp", quality=88, method=6)
for p in sorted(glob.glob(O+"sound-check-*")): print(os.path.basename(p), os.path.getsize(p)//1024, "KB")
