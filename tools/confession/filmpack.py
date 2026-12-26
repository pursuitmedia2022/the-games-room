# The pictures for Truth or Sip's intro film (site/js/lib/tosfilm.js), made small enough for the app. usage: python3 filmpack.py
# From project files concepts/truth-or-sip/: the chapel, and in intro/src/ the village, the locked doors and a sheet of eight props, painted with ElevenLabs.
import os
from PIL import Image
P = "/mnt/project-files/concepts/truth-or-sip/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/confession/film/")
def save(i, name, w=None, q=82): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for name, path in (("chapel", "src/chapel.png"), ("village", "intro/src/village.png"), ("doors", "intro/src/doors.png")): save(Image.open(P + path).convert("RGB"), name, 1600)
c = Image.open(P + "src/chapel.png").convert("RGB"); save(c.crop((0, 200, 420, 860)), "booth-left", 760); save(c.crop((1628, 200, 2048, 860)), "booth-right", 760) # the two booths, for the close-ups
save(Image.open(P + "intro/src/pint.png"), "f-pint", q=90)
sheet = Image.open(P + "intro/src/props.png")
for name, box, w in (("mic", (140, 29, 427, 573), None), ("cake", (532, 39, 1003, 585), 420), ("bitten", (1048, 44, 1574, 589), 470), ("pint", (1654, 58, 1947, 573), 230), ("chair", (41, 608, 530, 1096), 400), ("bloomers", (513, 650, 1083, 1079), 460), ("hat", (1079, 667, 1556, 1077), 340), ("bell", (1573, 610, 2019, 1116), 400)):
    save(sheet.crop(box), name, w)
