# The pictures for Balls Deep's intro film (site/js/lib/bdfilm.js), made small enough for the app. usage: python3 filmpack.py   -> site/brand/balls-deep/film/*.webp
# From project files concepts/balls-deep/film/src/: tidy (the front room before the party), house, props and props2 (six things on nothing each), painted with ElevenLabs
# gpt-image-2.5-sunburst, and mum and dad (tools/profile-chips/party.js, rendered by draft.sh at 75% and 48 samples). The party room and the hecklers are the game's
# own, from concepts/balls-deep/src/.
import os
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
