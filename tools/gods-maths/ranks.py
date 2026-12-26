# The leaderboard's marble temple front, one picture for every number of players: python3 ranks.py <carved.png> <out folder>
# carved.png comes from: carve.py caesar.ttf carved.png ranks 48 gold. It has eight rows; a smaller table leaves the last rows out.
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
TOP, ROW, W, H = 310, 96, 1600, 1170
im = Image.open(sys.argv[1]).convert("RGBA"); assert im.size == (W, H)
im.putalpha(im.getchannel("A").filter(ImageFilter.GaussianBlur(3)).point(lambda a: max(0, min(255, round((a - 135) * 4)))))
# the saw teeth come off the two slopes of the roof
roof = Image.new("L", (W * 4, H * 4)); ImageDraw.Draw(roof).polygon([(x * 4, y * 4) for x, y in ((800, 23), (1600, 185), (1600, H), (0, H), (0, 185))], fill=255)
im.putalpha(ImageChops.multiply(im.getchannel("A"), roof.resize((W, H), Image.LANCZOS)))
foot = im.crop((0, TOP + 8 * ROW, W, H))
for n in range(2, 9):
    cut = TOP + n * ROW; t = Image.new("RGBA", (W, cut + foot.height)); t.paste(im.crop((0, 0, W, cut)), (0, 0)); t.paste(foot, (0, cut))
    t.save(f"{sys.argv[2]}/ranks-{n}.webp", quality=84, method=6)
