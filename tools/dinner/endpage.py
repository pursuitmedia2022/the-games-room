"""Dinner with the Enemy's scores page: the old game's banquet table (tools/cashier/s_inside_job.py) with secret plans and enemy orders where its piles of cash were.
Reads the old pictures from src/ends/, writes site/brand/ends/inside-job-*.webp. Usage: python3 tools/dinner/endpage.py"""
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent; brand = here.parent.parent / "site/brand"
letters = [Image.open(brand / f"dinner/{n}.webp").convert("RGBA").rotate(t, Image.BICUBIC, expand=True) for n, t in [("plan", 7), ("order", -6)]]
for f in sorted((here / "src/ends").glob("inside-job-*.webp")):
    im = Image.open(f).convert("RGBA"); a = np.array(im).astype(int); r, g, b, al = (a[..., i] for i in range(4))
    cash = (al > 200) & (abs(r - g) < 20) & (g > b + 40) & (g > 60); cash[round(im.height * .72):] = False; cols = np.nonzero(cash.sum(0) > 2)[0]
    piles = [p for p in np.split(cols, np.nonzero(np.diff(cols) > im.width * .03)[0] + 1) if len(p) > im.width * .04]
    for k, p in enumerate(piles):
        dish = letters[k % 2]
        ys = np.nonzero(cash[:, p[0]:p[-1]].any(1))[0]; x0, x1, y0, y1 = p[0], p[-1], ys[0], ys[-1]; w = round((x1 - x0) * 1.0); d = dish.resize((w, round(w * dish.height / dish.width)), Image.LANCZOS)
        im.alpha_composite(d, (max(0, round((x0 + x1) / 2 - w / 2)), y1 - d.height + round(w * .07))) if round((x0 + x1) / 2 - w / 2) >= 0 else im.alpha_composite(d.crop((round(w / 2 - (x0 + x1) / 2), 0, w, d.height)), (0, y1 - d.height + round(w * .07)))
    print(f.name, len(piles)); im.save(brand / "ends" / f.name, quality=86, alpha_quality=90, method=6)
