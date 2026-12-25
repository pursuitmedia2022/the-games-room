# python3 filmpack.py <film.py's outdir> <singers dir>   packs the music video's extra pictures into site/brand/full-house/film/
import sys
from pathlib import Path
from PIL import Image, ImageEnhance
D, S = Path(sys.argv[1]), Path(sys.argv[2]); O = Path(__file__).resolve().parents[2] / "site/brand/full-house/film"; O.mkdir(exist_ok=True)
def save(im, n, q=88): im.save(O / f"{n}.webp", quality=q, method=6); print(n, im.size, (O / f"{n}.webp").stat().st_size)
rich = lambda im, k: Image.merge("RGBA", (*ImageEnhance.Color(im.convert("RGB")).enhance(k).split(), im.getchannel("A")))
for n in ("duck1", "duck2", "cup", "mic"): im = rich(Image.open(D / f"{n}.png").convert("RGBA"), 1.4 if n[0] == "d" else 1.15); save(im.crop(im.getbbox()), n)
save(ImageEnhance.Color(Image.open(D / "floor.png").convert("RGB")).enhance(1.25), "floor", 84)
for n in ("diva1c", "diva2c", "diva3c", "diva1o", "diva2o", "diva3o", "rego"): save(Image.open(S / f"{n}.png").convert("RGBA").resize((600, 686), Image.LANCZOS), n, 90)
