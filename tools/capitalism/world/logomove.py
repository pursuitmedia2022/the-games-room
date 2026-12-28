# The moving Capitalism logo (Kevin 2026-12-26, "4 turns and sparkles"): the jewel rocking, from logospin.py turn, with little stars on it. One animated picture, a four second loop.
# Now Welcome to Greedwich (2026-12-28, his pick 1 of eight): greedwich.py makes the lettering (greedwich.json), jewelspin.py greedwich.json 1 <folder> 48 50 48 the frames.
# usage: python3 logomove.py <folder of turn frames>   -> site/brand/hubs/games/fx/capitalism-moving.webp   (the frames: project files concepts/capitalism/logo-greedwich/round-2/moving/turn)
import os, sys, numpy as np
from PIL import Image
D = sys.argv[1]; names = sorted(n for n in os.listdir(D) if n.endswith(".png")); N, F, SECONDS = len(names), 80, 4
turn = [Image.open(f"{D}/{n}").convert("RGBA") for n in names]
STARS = [(52, 78, 60, .94, .18), (548, 80, 58, .03, .16), (118, 122, 44, .24, .17), (505, 126, 52, .36, .18), (360, 168, 42, .5, .17), (62, 300, 54, .62, .18), (172, 176, 42, .78, .17)] # x, y, size, when, for how long (parts of the loop)
def star(r, a):
    y, x = np.mgrid[-1:1:4 * r * 1j, -1:1:4 * r * 1j]; ax, ay, q = abs(x), abs(y), x * x + y * y
    v = np.exp(-(ax / .03) * (.25 + ay * 3)) * (1 - ay) ** 1.5 + np.exp(-(ay / .03) * (.25 + ax * 3)) * (1 - ax) ** 1.5 + .9 * np.exp(-q / .012) + .35 * np.exp(-q / .09) * (1 - np.clip(np.sqrt(q), 0, 1))
    o = np.zeros((*v.shape, 4), "u1"); o[..., :3] = 255, 250, 232; o[..., 3] = np.clip(v, 0, 1) * 255 * a; return Image.fromarray(o).resize((2 * r, 2 * r), Image.LANCZOS)
out = []
for i in range(F):
    p = i * N / F; k = int(p); im = Image.blend(turn[k], turn[(k + 1) % N], p - k)
    for x, y, size, start, long in STARS:
        u = ((i / F - start) % 1) / long
        if 0 < u < 1: a = np.sin(u * np.pi) ** 1.4; r = max(4, int(size * (.45 + .55 * a))); s = Image.new("RGBA", im.size); s.paste(star(r, a).rotate(35 * (u - .5), Image.BICUBIC), (x - r, y - r)); im.alpha_composite(s)
    out.append(im)
to = os.path.dirname(os.path.abspath(__file__)) + "/../../../site/brand/hubs/games/fx/capitalism-moving.webp"
out[0].save(to, save_all=True, append_images=out[1:], duration=SECONDS * 1000 // F, loop=0, quality=72, method=4); print(F, "frames", os.path.getsize(to) // 1024, "KB")
