"""The Chess logo: python3 tools/chess/medieval/logo.py
Draws the pieces (logo.html), saves them in site/brand/chess/logo/, makes the still picture site/brand/hubs/games/chess.webp,
and prints each piece's place in % for joustLogo in site/js/lib/logofx.js."""
import os, subprocess, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, "../../../site/brand")
X0, X1, H = 40, 960, 800; W = X1 - X0  # the part of the drawing that is the logo
TURN = {"red-lance": (360, 211, -41), "blue-lance": (640, 211, 41)}  # the still picture has the lances crossed
out = os.path.join(SITE, "chess/logo"); os.makedirs(out, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["node", os.path.join(HERE, "logo.cjs"), tmp], check=True)
    still = Image.new("RGBA", (1000, H))
    for n in ["word", "red", "red-lance", "blue", "blue-lance"]:
        a = Image.open(os.path.join(tmp, n + ".png")).convert("RGBA"); x0, y0, x1, y1 = a.getbbox()
        a.crop((x0, y0, x1, y1)).save(os.path.join(out, n + ".webp"), quality=88, method=6)
        print(f'["{n}", {(x0 - X0) / W * 100:.2f}, {y0 / H * 100:.2f}, {(x1 - x0) / W * 100:.2f}, {(y1 - y0) / H * 100:.2f}]')
        if n in TURN: x, y, r = TURN[n]; a = a.rotate(-r, Image.BICUBIC, center=(x, y))
        still.alpha_composite(a)
    still.crop((X0, 0, X1, H)).save(os.path.join(SITE, "hubs/games/chess.webp"), quality=90, method=6)
