"""filmpack.py <folder>: the pictures only The Last Million's two films use -> site/brand/last-million/film/*.webp
The originals are in the project files, concepts/million/redesign/film-src: frame.png (wide gold frame), sq.png (square one), throne.webp (the masterpiece). The rest comes from gallery/ and logo/."""
import sys, os
from pathlib import Path
from PIL import Image
R, O = Path(sys.argv[1]), Path(__file__).resolve().parents[2]/"site/brand/last-million/film"; O.mkdir(parents=True, exist_ok=True)
for src, n, w, q in (("frame.png", "frame", 1180, 86), ("sq.png", "square", 480, 86), ("throne.webp", "throne", 1000, 84)):
    i = Image.open(R/src); i = i.convert("RGBA" if i.mode in ("RGBA", "P") else "RGB"); i.resize((w, round(i.height*w/i.width)), Image.LANCZOS).save(O/f"{n}.webp", quality=q, method=6); print(n, os.path.getsize(O/f"{n}.webp")//1024, "KB")
