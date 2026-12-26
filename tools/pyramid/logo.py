# Mine's Bigger's logo. python3 tools/pyramid/logo.py /mnt/project-files/concepts/pyramid/logo/src/sheet2.png [1-4]
# Cuts one of the four logos out of the painted sheet (1 Tutankhamun's Treasure, 2 The Temple Gate, 3 The Sphinx, 4 The Scarab) -> site/brand/hubs/games/mines-bigger.webp
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im = Image.open(sys.argv[1]); which = int(sys.argv[2] if len(sys.argv) > 2 else 4) - 1
a = np.asarray(im.getchannel("A"))
lab, n = nd.label(a > 30)
own = np.full(lab.shape, -1)
for i, box in enumerate(nd.find_objects(lab), 1):
    if (lab[box] == i).sum() > 150:
        own[lab == i] = ((box[1].start + box[1].stop) / 2 > im.width / 2) + 2 * ((box[0].start + box[0].stop) / 2 > 650)
own = own[tuple(nd.distance_transform_edt(own < 0, return_distances=False, return_indices=True))] # the soft edges go with their logo
im.putalpha(Image.fromarray(np.where(own == which, a, 0).astype(np.uint8)))
im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/hubs/games/mines-bigger.webp"), quality=90, method=6)
print(im.size)
