# The Last Million's gallery: python pack.py <src> <site/brand/last-million/gallery>
# src = project files concepts/million/redesign/src (paintings from ElevenLabs flow 2Hzu3GgkFGDALjjFfirm; gallery.jpg from wall.py, foot-gold.png from footart.py)
import sys
from PIL import Image, ImageFilter
S, O = sys.argv[1:3]
op = lambda n: Image.open(f"{S}/{n}")
op("gallery.jpg").save(f"{O}/room.webp", quality=84, method=6)
op("foot-gold.png").save(f"{O}/foot.webp", quality=84, method=6)
# the money piles. t6: the sports car loses its maker's badges
for i in range(1, 7):
    im = op(f"t{i}.png").convert("RGBA")
    if i == 6:
        for x, y, r, dx, dy in ((263, 905, 5, -12, 0), (267, 928, 7, 0, 0), (118, 896, 6, -10, 0)):
            box = (x - r, y - r, x + r + 1, y + r + 1)
            if dx: patch = im.crop((box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy))
            else: patch = im.crop((box[0] - 18, box[1], box[2] - 18, box[3]))
            m = Image.new("L", patch.size, 0); m.paste(255, (1, 1, patch.width - 1, patch.height - 1)); im.paste(patch, box[:2], m.filter(ImageFilter.GaussianBlur(1)))
    h = min(im.height, 640); im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(f"{O}/pile{i}.webp", quality=88, method=6)
