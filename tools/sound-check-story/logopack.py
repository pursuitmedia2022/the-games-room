"""logopack.py <logos.py renders> <hosts dir> <outdir>: the glow round the flames, the Phantom's face in the O, a soft shadow -> <outdir>/<name>.png, trimmed"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
R, Q, O = map(Path, sys.argv[1:4]); O.mkdir(parents=True, exist_ok=True)
for n in ("pipes", "mask", "candles", "phantom", "chandelier", "frame"):
    i = Image.open(R/f"{n}.png").convert("RGBA"); P = json.load(open(R/f"{n}.json")); W, H = i.size; m = W//8; j = Image.new("RGBA", (W, H+m)); j.paste(i, (0, m)); i = j; P = {k: (x, (y*H+m)/(H+m)) for k, (x, y) in P.items()}; H += m; c = Image.new("RGBA", (W, H))
    if n == "phantom":
        x, y = P["o"][0]*W, P["o"][1]*H; d = 2*(P["r"][0]-P["o"][0])*W*.99; f = Image.open(Q/"phantom.png"); k = d/547; f = f.resize((round(f.width*k), round(f.height*k)), Image.LANCZOS); i.alpha_composite(f, (round(x-600*k), round(y-900*k)))
    a = i.getchannel("A"); s = Image.new("RGBA", (W, H), (18, 2, 6, 0)); s.putalpha(a.filter(ImageFilter.GaussianBlur(W/110)).point(lambda v: int(v*.75))); c.alpha_composite(s, (0, round(H/90)))
    yy, xx = np.mgrid[0:H, 0:W]; g = np.zeros((H, W))
    for q, (px, py) in P.items():
        if q[0] == "f": g += np.exp(-np.hypot(xx-px*W, yy-py*H)/(W*.032))
    if g.any(): G = np.zeros((H, W, 4), np.uint8); G[..., :3] = (255, 176, 80); G[..., 3] = np.clip(g*170, 0, 210); c.alpha_composite(Image.fromarray(G)); c.alpha_composite(i); G[..., 3] = np.clip(g*70, 0, 70); c.alpha_composite(Image.fromarray(G))
    else: c.alpha_composite(i)
    b = c.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); c.crop(b).save(O/f"{n}.png", compress_level=3); print(n, b)
