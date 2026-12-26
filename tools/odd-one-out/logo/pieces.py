"""The moving logo's four pieces (logo 3 in logos.html), each on the full 1280 x 720 picture so they line up
with site/brand/games/odd-one-out.webp. Needs shot.cjs's pictures: python3 pieces.py <dir with logo-3*.png>"""
import sys
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path(__file__).resolve().parents[3] / "site/brand/games/fx"
out.mkdir(exist_ok=True)
whole = Image.open(src / "logo-3.png").convert("RGBA").resize((1280, 720), Image.LANCZOS)
x0, y0, x1, y1 = whole.getbbox()
dx, dy = (1280 - (x1 - x0)) // 2 - x0, (720 - (y1 - y0)) // 2 - y0  # the same centring as the still logo
for part in ("odd", "one", "out", "balloon"):
    im = Image.open(src / f"logo-3-{part}.png").convert("RGBA").resize((1280, 720), Image.LANCZOS)
    page = Image.new("RGBA", (1280, 720))
    page.paste(im, (dx, dy))
    page.save(out / f"odd-one-out-{part}.webp", quality=90, method=6)
    print(part, page.getbbox())
