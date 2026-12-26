"""stone.py : the gods of Sum of the Gods turned to stone by Medusa (its end page), site/brand/gods/<god>-stone.webp"""
import os
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))+"/../../site/brand/gods/"; r = np.random.RandomState(4)
for g in "ares poseidon dionysus athena hades hermes aphrodite hera".split():
    im = Image.open(f"{D}{g}.webp").convert("RGBA"); a = np.asarray(im.convert("RGB")).astype(np.float32)/255; y = a.max(2)*.45+(a*[.3, .59, .11]).sum(2)*.55 # keeps strong colours from going black
    lo, hi = np.percentile(y[np.asarray(im)[..., 3] > 200], [2, 97]); y = np.clip((y-lo)/(hi-lo), 0, 1)**.8
    fine = np.asarray(Image.fromarray((r.rand(im.height//3+1, im.width//3+1)*255).astype(np.uint8)).resize(im.size, 3)).astype(np.float32)/255; cloud = np.asarray(Image.fromarray((r.rand(9, 8)*255).astype(np.uint8)).resize(im.size, 3)).astype(np.float32)/255
    y = np.clip(y+(fine-.5)*.09+(cloud-.5)*.1, 0, 1)[..., None]; c = np.array([92, 88, 86])*(1-y)+np.array([228, 222, 212])*y
    Image.fromarray(np.dstack([c, np.asarray(im)[..., 3]]).astype(np.uint8), "RGBA").save(f"{D}{g}-stone.webp", quality=84, method=6)
