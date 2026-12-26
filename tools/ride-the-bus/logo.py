# Ride the Bus's logo, "The falling S" (Kevin's pick 2026-12-26): stone letters on a broken road with the S slipping off the end.
# Cuts the painting into the pieces that move (css/logo-ridethebus.css): the road and letters, the S, and three handfuls of falling stones.
# usage: python3 logo.py <2.png from project files concepts/ride-the-bus/logo/src>, then python3 tools/logofx/build.py
import json, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + "/../../site/brand/hubs/games/"
im = Image.open(sys.argv[1]).convert("RGBA"); full = im.getchannel("A")
def cut(poly):
    m = Image.new("L", im.size); ImageDraw.Draw(m).polygon(poly, fill=255); return m
S = cut([(671,459),(674,405),(690,384),(716,376),(727,383),(698,358),(746,284),(765,270),(785,262),(799,265),(832,284),(862,299),(885,306),(965,340),(960,372),(926,418),(890,414),(914,440),(912,458),(893,503),(866,545),(852,551),(838,546),(806,522),(772,506),(746,502),(700,489)])
fall = ImageChops.subtract(cut([(912,425),(1024,425),(1024,768),(790,768),(790,590),(842,575),(850,545),(880,510)]), S)
box = full.point(lambda v: 255 if v > 20 else 0).getbbox(); W, H = box[2]-box[0], box[3]-box[1]; P = []
def piece(name, mask, ox=0, oy=0):
    p = im.copy(); m = ImageChops.multiply(full, mask); m = ImageChops.multiply(m, cut([(box[0],box[1]),(box[2],box[1]),(box[2],box[3]),(box[0],box[3])])); p.putalpha(m); b = m.point(lambda v: 255 if v > 8 else 0).getbbox(); p.crop(b).save(f"{OUT}fx/ride-the-bus-{name}.webp", quality=90, method=6)
    x, y = b[0]-box[0], b[1]-box[1]; P.append({"n": name, "x": x, "y": y, "w": b[2]-b[0], "h": b[3]-b[1], "ox": ox-box[0], "oy": oy-box[1]})
gap = cut([(677,455),(677,400),(696,345),(744,287),(770,285),(790,287),(832,287),(864,288),(970,320),(970,400),(925,480),(880,500),(800,506),(748,498),(700,486)])  # the last crumbs of the S's own edge, left behind in the gap
piece("road", ImageChops.invert(ImageChops.lighter(gap, ImageChops.lighter(S, fall))), 500, 600)
a = np.array(ImageChops.multiply(full, fall)); lab, n = nd.label(a > 60); at = nd.center_of_mass(a, lab, range(1, n+1)); grab = nd.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); near = lab[tuple(grab)]
for g in range(3):  # each stone belongs to one handful, and takes the dust round it along
    ids = [i+1 for i in range(n) if i % 3 == g]; piece(f"stones{g}", ImageChops.multiply(fall, Image.fromarray((np.isin(near, ids)*255).astype(np.uint8))), 880, 560)
piece("s", S, 850, 530)
json.dump({"w": W, "h": H, "parts": P}, open(HERE + "/logo.json", "w"))
im.crop(box).save(OUT + "ride-the-bus.webp", quality=90, method=6); print(W, H, n, "stones", [os.path.getsize(f"{OUT}fx/ride-the-bus-{p['n']}.webp")//1024 for p in P])
