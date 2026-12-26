"""filmpack.py <folder of painted originals>: The Last Million's two films -> site/brand/last-million/film/*.webp
The originals (ElevenLabs, gpt-image-2.5-sunburst) are in the project files, concepts/million/films/src: room, beach, goldie, solicitor, props (six on one sheet)."""
import sys, os
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R, O = Path(sys.argv[1]), Path(__file__).resolve().parents[2]/"site/brand/last-million/film"; O.mkdir(parents=True, exist_ok=True)
def save(i, n, w, q=86): i = i.resize((w, round(i.height*w/i.width)), Image.LANCZOS) if w < i.width else i; i.save(O/f"{n}.webp", quality=q, method=6); print(n, i.size, os.path.getsize(O/f"{n}.webp")//1024, "KB")
for n in ("room", "beach"): save(Image.open(R/f"{n}.png").convert("RGB"), n, 1600, 84)
def crop(i): return i.crop(i.getchannel("A").point(lambda v: 255*(v > 12)).getbbox())
for n in ("goldie", "solicitor"): save(crop(Image.open(R/f"{n}.png").convert("RGBA")), n, 620)
p = Image.open(R/"props.png").convert("RGBA"); W, H = p.size; a = np.asarray(p)[..., 3] > 12
lab, k = nd.label(nd.binary_dilation(a, iterations=9)); box = nd.find_objects(lab); size = nd.sum(a, lab, range(1, k+1))
six = sorted(np.argsort(size)[-6:], key=lambda j: (box[j][0].start+box[j][0].stop > H, box[j][1].start))
for j, n in zip(six, ("yacht", "castle", "stable", "limo", "bath", "bouncy")):
    b = box[j]; q = np.asarray(p).copy(); q[lab != j+1] = 0; save(crop(Image.fromarray(q)), n, 520)
