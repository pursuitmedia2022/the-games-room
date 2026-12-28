"""Live at Eight's logo, "Rex Steals the Show" (Kevin's pick 2026-12-28): red letters with Rex Sparkle popping up between LIVE and AT.
The moving one is rexLogo() in site/js/lib/logofx.js, movements in site/css/logofx.css (.rxl). It stacks brand/one-take/rex/grin + hair behind brand/one-take/logo/word.webp.
This puts the same pieces in the same places for the still one: python3 tools/one-take-story/logo.py -> brand/games/one-take.webp and brand/one-take/logo.webp (the films).
The letters at full size are in the project files, concepts/one-take/logos/redesign-2/src/c5.png."""
import os
from PIL import Image
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site", "brand") + os.sep
W, H, X, SIZE = 1100, 767, .396, .355  # the box, and where Rex goes in it (as in logofx.js)
word = Image.open(B + "one-take/logo/word.webp").convert("RGBA")
out = Image.new("RGBA", (W, H))
for n in ("grin", "hair"):
    i = Image.open(f"{B}one-take/rex/{n}.webp").convert("RGBA"); w = round(W * SIZE); i = i.resize((w, round(w * i.height / i.width)), Image.LANCZOS)
    layer = Image.new("RGBA", (W, H)); layer.paste(i, (round(W * X), 0)); layer.paste((0, 0, 0, 0), (0, round(H * .78), W, H)); out.alpha_composite(layer)
out.alpha_composite(word, (0, H - word.height))
for f in ("games/one-take.webp", "one-take/logo.webp"): out.save(B + f, quality=88, method=6); print(f, out.size, os.path.getsize(B + f) // 1024, "KB")
