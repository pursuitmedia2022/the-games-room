# The pictures for the two films of Mine's Bigger (site/js/lib/pyramidfilm.js), cut from the concept paintings.
#   python3 tools/pyramid/filmart.py /mnt/project-files/concepts/pyramid   -> site/brand/pyramid/film/{desert,city,hall,big,sphinx}.webp
import os, sys
from PIL import Image
C = sys.argv[1]; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/pyramid/"); OUT = P + "film/"; os.makedirs(OUT, exist_ok=True)
def save(im, name, q=82): im.save(OUT + name + ".webp", quality=q, method=6); print(name, im.size)
save(Image.open(C + "/grand/src/gfields.png").convert("RGB").crop((500, 36, 2048, 907)), "desert") # without his throne
save(Image.open(C + "/grand/src/gcity.png").convert("RGB").crop((570, 0, 2048, 831)), "city")
save(Image.open(C + "/grand/src/ghall.png").convert("RGB"), "hall")
big = Image.open(C + "/src/stages.png").convert("RGBA").crop((1370, 660, 2048, 1300)); save(big.crop(big.getchannel("A").point(lambda a: 255 * (a > 8)).getbbox()), "big", 88)
save(Image.open(P + "logo/stone.webp").convert("RGBA").crop((150, 0, 810, 318)), "sphinx", 92) # the Sphinx off the logo; the film puts sand over the feet
