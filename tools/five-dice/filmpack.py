# The pictures for Five Dice's two films (site/js/lib/fdfilm.js): python filmpack.py <folder with the painted originals>  -> site/brand/five-dice/film/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/five-dice/film/src. Needs pillow.
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/five-dice/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, n, q=82): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
read = lambda n: Image.open(D + n + ".png")
save(read("street").convert("RGB").resize((1600, 900), Image.LANCZOS), "street")
save(read("desert").convert("RGB"), "desert", 84)

# The saloon doors, seen from inside: the wall with a hole where the doorway is, and the two doors by themselves. Places are in the film's units, 1600 x 900.
d = read("doors").convert("RGB").resize((1600, 900), Image.LANCZOS)
def cut(points, box=None, soft=.7):
    m = Image.new("L", (6400, 3600)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in points], fill=255); m = m.resize((1600, 900), Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))
    i = d.copy(); i.putalpha(m); return i.crop(box) if box else i
hole = cut([(463, 27), (1130, 27), (1136, 300), (1136, 762), (460, 762), (460, 300)]); wall = d.copy(); wall.putalpha(ImageChops.invert(hole.getchannel("A"))); save(wall, "wall")
save(cut([(453, 314), (462, 304), (500, 304), (511, 318), (513, 345), (560, 343), (640, 318), (690, 308), (740, 303), (789, 303), (790, 730), (740, 730), (511, 728), (508, 744), (455, 744)], (450, 296, 796, 750)), "doorl")
save(cut([(803, 303), (853, 303), (910, 310), (960, 322), (1040, 344), (1078, 347), (1080, 316), (1092, 304), (1130, 305), (1140, 316), (1138, 744), (1086, 744), (1080, 728), (853, 730), (803, 730)], (797, 296, 1143, 750)), "doorr")

# The Sheriff is a 3D chip like the players' own characters: tools/profile-chips (glb.cjs <dir> sheriff,sheriff1,sheriff2,sheriff3, then draft.sh at 100% and 64 samples) -> sheriff-3d/.
# His chip is 550 wide with its middle at 600, 901 in every render.
for i in range(4): save(read(f"sheriff-3d/sheriff{i or ''}").crop((195, 340, 1005, 1190)), f"sheriff{i}", 86)
h = read("horse")
save(h.crop((290, 12, 858, 492)), "horse"); save(h.crop((1198, 252, 1800, 437)), "tache")
save(h.crop((45, 545, 1055, 1100)), "run0"); b = h.crop((1062, 545, 2048, 1100)); r = Image.new("RGBA", (1010, 555)); r.paste(b, (0, 0)); save(r, "run1")
