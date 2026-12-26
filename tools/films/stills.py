"""The still picture each film shows on a TV while its video gets ready (site/js/lib/film.js): intro.mp4 -> intro-still.webp beside it.
It is the film's first frame, so the picture simply starts to move; a film that fades up from plain colour gets its first real picture instead.
Run it after filming a new or changed film:  python3 tools/films/stills.py [part of a path ...]   (needs ffmpeg and Pillow)"""
import io, pathlib, subprocess, sys
from PIL import Image, ImageStat

BRAND = pathlib.Path(__file__).resolve().parents[2] / "site" / "brand"
CLIPS = {"flight.mp4"}  # pieces that play inside a film, not films

def frame(f, t):
    png = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-ss", str(t), "-i", f, "-frames:v", "1", "-f", "image2pipe", "-c:v", "ppm", "-"], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGB")

def detail(im):
    return ImageStat.Stat(im.convert("L").resize((160, 90))).stddev[0]

for f in sorted(BRAND.rglob("*.mp4")):
    if {"broadside", "opening"} & set(f.parts) or f.name in CLIPS or (sys.argv[1:] and not any(a in str(f) for a in sys.argv[1:])): continue
    t, im = 0, frame(f, 0)
    if detail(im) < 20:  # plain, or still fading up
        shots = [(t / 2, frame(f, t / 2)) for t in range(1, 9)]
        best = max(detail(i) for _, i in shots)
        t, im = next((t, i) for t, i in shots if detail(i) > best * .8)
    out = f.with_name(f.stem + "-still.webp"); im.save(out, quality=72, method=6)
    print(f"{out.relative_to(BRAND)}  {t} s  {out.stat().st_size // 1024} KB")
