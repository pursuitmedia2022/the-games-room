# python3 hallpack.py <hall.py's outdir> <trivia-stories src dir>   packs the bingo hall, the wrecking ball, the bricks and the two hosts into site/brand/full-house/
import sys
from pathlib import Path
from PIL import Image
D, S = Path(sys.argv[1]), Path(sys.argv[2]); O = Path(__file__).resolve().parents[2] / "site/brand/full-house"
def save(im, n, q=84): im.save(O / f"{n}.webp", quality=q, method=6); print(n, im.size, (O / f"{n}.webp").stat().st_size)
for i in range(6): save(Image.open(D / f"s{i}.png").convert("RGB"), f"hall{i}")
save(Image.open(D / "down.png").convert("RGB"), "hall-down")
save(Image.open(D / "ball.png").convert("RGBA"), "wrecker", 90)
s = Image.new("RGBA", (640, 160)); [s.paste(Image.open(D / f"brick{i}.png").convert("RGBA").resize((160, 160), Image.LANCZOS), (i * 160, 0)) for i in range(4)]; save(s, "bricks", 88)
save(Image.open(S / "worlds/hallp.png").convert("RGB"), "hall-phone", 80)
for n in ("dotty", "reg"): save(Image.open(S / f"hosts/{n}.png").convert("RGBA").resize((600, 686), Image.LANCZOS), n, 90)
