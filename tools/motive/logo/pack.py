"""Motive's logo, "Somebody in the dark", playing peekaboo (Kevin 2026-12-26: "2 peekaboo"). Cuts the 3D pieces for peekLogo() in site/js/lib/logofx.js,
says where they go, and makes the still picture brand/hubs/games/motive.webp. The movement is in css/logofx.css (.mol, first tried out in moves.js).
  python3 tools/motive/logo/pack.py <folder of pieces>     the folder: python logos.py <folder> <fonts> 40 100 parts, or concepts/motive/logo/pieces in the project files"""
import sys, pathlib, json, re
from PIL import Image, ImageDraw
SRC, ROOT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parents[3]; HUB = ROOT / "site/brand/hubs/games"; FX = HUB / "fx"
X0, Y0, W, H = 60, 50, 1482, 412; CX, CY, HOLE, GAP = 600, 244.5, 117, 47  # the logo's edges in the pieces; the middle of the O, how big its hole is and how far apart the eyes are
im = {n: Image.open(SRC / f"{n}.png").convert("RGBA") for n in ("M", "T", "I", "V", "E", "O", "white", "pupil")}; still = Image.new("RGBA", (1600, 494)); at = {}
def pct(v, of): return round(v / of * 100, 3)
for n in "MTIVEO":
    b = im[n].getbbox(); im[n].crop(b).save(FX / f"motive-{n.lower()}.webp", quality=90, method=6); still.alpha_composite(im[n]); at[n] = [pct(b[0] - X0, W), pct(b[1] - Y0, H), pct(b[2] - b[0], W), pct(b[3] - b[1], H)]
for n, b in (("white", (505, 190, 599, 299)), ("pupil", (524, 220, 576, 272))): im[n].crop(b).save(FX / f"motive-{n}.webp", quality=90, method=6)
for s in (-1, 1):
    for n, dx in (("white", 0), ("pupil", 11)): c = im[n].crop((505, 190, 599, 299)); still.alpha_composite(c, (round(CX + s * GAP + dx - 47), 190))
still.crop((X0, Y0, X0 + W, Y0 + H)).save(HUB / "motive.webp", quality=90, method=6)
print("PEEK =", json.dumps(at), "hole", [pct(CX - HOLE - X0, W), pct(CY - HOLE - Y0, H), pct(2 * HOLE, W), pct(2 * HOLE, H)])
