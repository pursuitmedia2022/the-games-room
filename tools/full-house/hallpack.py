# python3 hallpack.py <hall.py's outdir> <singers dir>   packs the jukebox hall, the bricks and the three singers into site/brand/full-house/
# The singers are diva1 (Dotty), diva2 and diva3 from ../trivia-stories/hosts.js through ../profile-chips/render.py. ball.png (the wrecking ball) is packed too if it's there.
import sys
from pathlib import Path
from PIL import Image, ImageEnhance
D, S = Path(sys.argv[1]), Path(sys.argv[2]); O = Path(__file__).resolve().parents[2] / "site/brand/full-house"
def save(im, n, q=84): im.save(O / f"{n}.webp", quality=q, method=6); print(n, im.size, (O / f"{n}.webp").stat().st_size)
rich = lambda f: ImageEnhance.Color(Image.open(D / f"{f}.png").convert("RGB")).enhance(1.25)   # the glass comes out a little pale
for i in range(6): save(rich(f"s{i}"), f"hall{i}")
save(rich("down"), "hall-down"); p = rich("phone"); save(p.crop((0, int(p.height * .035), p.width, p.height)).resize((780, 1630), Image.LANCZOS), "hall-phone", 80)
if (D / "ball.png").exists(): save(Image.open(D / "ball.png").convert("RGBA"), "wrecker", 90)
s = Image.new("RGBA", (640, 160)); [s.paste(Image.open(D / f"brick{i}.png").convert("RGBA").resize((160, 160), Image.LANCZOS), (i * 160, 0)) for i in range(4)]; save(s, "bricks", 88)
for f, n in (("diva1", "dotty"), ("diva2", "diva2"), ("diva3", "diva3")): save(Image.open(S / f"{f}.png").convert("RGBA").resize((600, 686), Image.LANCZOS), n, 90)
