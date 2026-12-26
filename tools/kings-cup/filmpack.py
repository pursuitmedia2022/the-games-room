# The pictures for Kings Cup's intro film, The Punch Bowl (site/js/lib/kbfilm.js), made small enough for the app. usage: python3 filmpack.py   -> site/brand/kings-cup/film/*.webp
# From project files concepts/kings-cup/intro/src/: ballroom and props (six things on green), painted with ElevenLabs gpt-image-2.5-sunburst, and chips/, the King's three
# faces and the butler's two (tools/profile-chips/cast.js: kbath, kbath1, kbath2, butler, butler1, rendered by draft.sh at 100% and 64 samples). The bathroom is the game's own.
import os, numpy as np
from PIL import Image
SRC, OUT = "/mnt/project-files/concepts/kings-cup/intro/src/", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/kings-cup/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, name, w=None, q=84): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
save(Image.open(SRC + "ballroom.png").convert("RGB"), "ballroom", 1800)
for n in ("kbath1", "kbath2"): save(Image.open(f"{SRC}chips/{n}.png").crop((269, 319, 948, 1241)), n.replace("kbath", "king"), 440, 88) # cut just like the game's bath-king
# every chip is 550 wide with its middle at 600, 901 in the render: 390, 501 in the cut picture
for n in ("butler", "butler1"): save(Image.open(f"{SRC}chips/{n}.png").crop((210, 400, 990, 1290)), n, 624, 88)
p = np.asarray(Image.open(SRC + "props.png").convert("RGB")).astype("f4"); top = np.maximum(p[..., 0], p[..., 2]); a = 1 - np.clip((p[..., 1] - top - 25) / 110, 0, 1); p[..., 1] = np.minimum(p[..., 1], top)
h, w = a.shape; full = Image.fromarray(np.dstack([p, a * 255]).round().astype("uint8"))
for n, (l, t, r, b), wide in (("bowl", (0, 0, .32, .43), 600), ("smash", (.32, 0, .69, .45), 600), ("barrel", (.7, 0, 1, .43), 420), ("bottle", (.04, .43, .3, 1), 260), ("goblet", (.4, .5, .6, 1), 260)):
    c = full.crop((round(l * w), round(t * h), round(r * w), round(b * h))); save(c.crop(c.getchannel("A").point(lambda v: 255 * (v > 24)).getbbox()), n, wide)
# The winner's film, Bubble Disco (site/js/lib/kbdisco.js), from concepts/kings-cup/win/src/: kbath3, bathcap, showercap and discoduck, also in cast.js.
WIN = "/mnt/project-files/concepts/kings-cup/win/src/"
save(Image.open(WIN + "kbath3.png").crop((269, 319, 948, 1241)), "king3", 440, 88)
for n in ("bathcap", "showercap"): save(Image.open(f"{WIN}{n}.png").crop((322, 501, 881, 1008)), n, 460, 88) # the same cut, so the two sit alike
save(Image.open(WIN + "discoduck.png").crop((336, 599, 903, 1068)), "discoduck", 567, 88)
