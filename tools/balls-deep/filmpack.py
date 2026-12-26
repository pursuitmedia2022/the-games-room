# The pictures for Balls Deep's two films (site/js/lib/bdfilm.js), made small enough for the app. usage: python3 filmpack.py   -> site/brand/balls-deep/film/*.webp
# From project files concepts/balls-deep/film/src/: tidy (the front room before the party), house, props and props2 (six things on nothing each), fly (the house torn
# out of the ground, the moon and some beer foam), painted with ElevenLabs
# gpt-image-2.5-sunburst, and mum and dad (tools/profile-chips/party.js, rendered by draft.sh at 75% and 48 samples). The party room and the hecklers are the game's
# own, from concepts/balls-deep/src/.
import os, random
from PIL import Image
P = "/mnt/project-files/concepts/balls-deep/"; SRC = P + "film/src/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/balls-deep/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, name, w=None, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for n, f in (("tidy", SRC + "tidy.png"), ("party", P + "src/room.png"), ("house", SRC + "house.png")): save(Image.open(f).convert("RGB"), n, None if n == "party" else 1800, 80)
# every chip is 412 wide with its middle at 450, 676 in the render: 330 wide with its middle at 280, 357 in the picture saved here
for n, f in [(n, f"{SRC}bp-{n}.png") for n in ("mum", "dad")] + [(n, f"{P}src/cast/bp-{n}.png") for n in ("ref", "chad", "tina", "nanagin", "bouncer", "steve")]: save(Image.open(f).crop((100, 230, 800, 900)), n, 560, 88)
for f, split, names in (("props", .538, ("door", "keg", "horse", "cases", "", "car")), ("props2", .5, ("pizza", "fish", "fluff", "shard", "book", "fishbowl"))):
    full = Image.open(f"{SRC}{f}.png"); w, h = full.size; mid = round(h * split) # the gap between the two rows
    for i, n in enumerate(names):
        c = full.crop((w * (i % 3) // 3, (0, mid)[i // 3], w * (i % 3 + 1) // 3, (mid, h)[i // 3]))
        if n: save(c.crop(c.getchannel("A").point(lambda v: 255 * (v > 30)).getbbox()), n)
fly = Image.open(SRC + "fly.png") # flyhouse: the ridge of the roof is .42 of its width above the middle, the grass .155 below (house() in bdfilm.js)
for n, box, w in (("flyhouse", (81, 16, 1209, 1125), 1000), ("moon", (1347, 94, 1849, 586), 1000), ("foam", (1281, 688, 1954, 1085), 480)): save(fly.crop(box), n, w, 86)
# the garden once the house has gone: the sky and the hill from beside it, mirrored along, over where it stood
yard = Image.open(SRC + "house.png").convert("RGB"); k = yard.width / 1000; bit = yard.crop([round(v * k) for v in (724, 0, 788, 400)]); x, flip = round(222 * k), False
while x < 724 * k: c = bit.transpose(Image.FLIP_LEFT_RIGHT) if flip else bit; yard.paste(c.crop((0, 0, min(c.width, round(724 * k) - x), c.height)), (x, 0)); x += c.width; flip = not flip
row = bit.crop((round(20 * k), 0, bit.width, round(150 * k))); row = row.resize((1, row.height), Image.BOX).resize((round(502 * k), row.height)); yard.paste(row, (round(222 * k), 0)); random.seed(3) # plain sky, and new stars
for _ in range(150): z = random.choice((1, 1, 2)); v = random.randint(110, 235); yard.paste((v, v, 255), (sx := round(random.uniform(223, 722) * k), sy := round(random.uniform(0, 145) * k), sx + z, sy + z))
save(yard, "yard", 1600, 78)
