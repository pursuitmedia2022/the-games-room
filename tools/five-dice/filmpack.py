# The pictures for Five Dice's two films (site/js/lib/fdfilm.js): python filmpack.py <folder with the painted originals>  -> site/brand/five-dice/film/*.webp
# The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/five-dice/film/src. Needs pillow.
import sys, os
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1] + "/"; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/five-dice/film/"); os.makedirs(OUT, exist_ok=True)
def save(i, n, q=82): i.save(OUT + n + ".webp", quality=q, method=6); print(n, i.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")
read = lambda n: Image.open(D + n + ".png")
save(read("street").convert("RGB").resize((1600, 900), Image.LANCZOS), "street")
save(read("desert").convert("RGB"), "desert", 84)

# From the overhaul (concepts/five-dice/overhaul/src/raw, copied into the same folder): the bank and its brass bars by themselves, the vault with the gold, a sack out of it, and the back of the train.
hd = lambda n: read(n).convert("RGB").resize((1920, 1080), Image.LANCZOS)
import numpy as np
room = hd("bankroom"); save(room, "bank", 84); save(hd("carriage"), "carriage", 84)
r = np.array(room)[230:445, 1540:1900]; save(Image.fromarray(np.dstack([r, np.clip((r.astype(int).sum(2) - 150) * 2, 0, 255).astype("uint8")])), "bars", 86)
v = read("bank").convert("RGBA"); gold = Image.new("RGBA", v.size, (40, 18, 6, 255)); gold.alpha_composite(v); gold = gold.convert("RGB").crop((470, 380, 1580, 1004)).resize((1600, 900), Image.LANCZOS); save(gold, "gold")
m = Image.new("L", (3200, 1800)); ImageDraw.Draw(m).polygon([(2 * x, 2 * y) for x, y in [(280, 372), (300, 360), (345, 356), (390, 360), (402, 374), (384, 404), (415, 440), (440, 490), (447, 545), (440, 588), (390, 598), (300, 600), (240, 590), (216, 575), (228, 520), (250, 460), (302, 408)]], fill=255)
sack = gold.convert("RGBA"); sack.putalpha(m.resize((1600, 900)).filter(ImageFilter.GaussianBlur(1.2))); save(sack.crop((210, 350, 454, 606)), "sack", 88)

# The Sheriff is a 3D chip like the players' own characters: tools/profile-chips (glb.cjs <dir> sheriff,sheriff1,sheriff2,sheriff3, then draft.sh at 100% and 64 samples) -> sheriff-3d/.
# His chip is 550 wide with its middle at 600, 901 in every render.
for i in range(3): save(read(f"sheriff-3d/sheriff{i or ''}").crop((195, 340, 1005, 1190)), f"sheriff{i}", 86)
