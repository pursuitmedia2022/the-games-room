# The pictures for Truth or Sip's two films (site/js/lib/tosfilm.js), made small enough for the app. usage: python3 filmpack.py
# From project files concepts/truth-or-sip/: the chapel, and in intro/src/ the village, the locked doors and a sheet of eight props, painted with ElevenLabs.
import os
from PIL import Image
P = "/mnt/project-files/concepts/truth-or-sip/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/confession/film/")
def save(i, name, w=None, q=82): i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) if w else i; i.save(f"{OUT}{name}.webp", quality=q, method=6); print(name, i.size, os.path.getsize(f"{OUT}{name}.webp") // 1024, "KB")
for name, path in (("chapel", "src/chapel.png"), ("village", "intro/src/village.png"), ("doors", "intro/src/doors.png")): save(Image.open(P + path).convert("RGB"), name, 1600)
c = Image.open(P + "src/chapel.png").convert("RGB"); save(c.crop((0, 200, 420, 860)), "booth-left", 760); save(c.crop((1628, 200, 2048, 860)), "booth-right", 760) # the two booths, for the close-ups
save(Image.open(P + "intro/src/pint.png"), "f-pint", q=90)
sheet = Image.open(P + "intro/src/props.png")
for name, box, w in (("cake", (532, 39, 1003, 585), 420), ("bitten", (1048, 44, 1574, 589), 470), ("pint", (1654, 58, 1947, 573), 230), ("chair", (41, 608, 530, 1096), 400), ("bloomers", (513, 650, 1083, 1079), 460), ("hat", (1079, 667, 1556, 1077), 340), ("bell", (1573, 610, 2019, 1116), 400)):
    save(sheet.crop(box), name, w)

# Father Pint's other faces, and his halo by itself so that it can pop off. They are renders of the same model (tools/profile-chips: glb.cjs and draft.sh at 60%, names pint, pint-wide1, ...), cropped like f-pint.
import numpy as np
FACES = P + "intro/src/faces/"; BOX = (163, 268, 561, 752); face = lambda n: Image.open(f"{FACES}{n}.png").convert("RGBA").crop(BOX)
for n in ("wide1", "wide2", "wide3", "shock", "sly"): save(face("pint-" + n), "f-" + n, q=88)
a, b = np.asarray(face("pint")).copy(), np.asarray(face("pint-flat")).astype(int); gold = (a[..., 0] > 175) & (a[..., 1] > 115) & (np.arange(len(a))[:, None] < 102); a[..., 3] = np.where((abs(a.astype(int) - b).max(-1) > 24) & (gold | (np.arange(len(a))[:, None] < 86)), a[..., 3], 0); save(Image.fromarray(a).crop((0, 0, 398, 116)), "f-halo", q=90)
