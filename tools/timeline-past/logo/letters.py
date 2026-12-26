"""python3 letters.py painted.png  -> letters/<letter>.webp, the painted "Timeline" cut into its letters (white, see-through), and prints LET for moving.html

The word was painted from the "One drop" Lie Detector logo (project files concepts/timeline/logo/one-drop/src/painted.png): ivory on plain black.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).parent / "letters"
a = np.asarray(Image.open(sys.argv[1]).convert("L")).astype(float)
lab, _ = nd.label(a > 60)
boxes = nd.find_objects(lab)
big = [k + 1 for k, s in enumerate(boxes) if (lab[s] == k + 1).sum() > 50]
left = {k: boxes[k - 1][1].start for k in big}
dots = [k for k in big if boxes[k - 1][0].stop < 480]
bodies = sorted((k for k in big if k not in dots), key=left.get)
owner = nd.distance_transform_edt(~np.isin(lab, big), return_distances=False, return_indices=True)
near = lab[tuple(owner)]
alpha = np.clip((a - 6) / 236, 0, 1) * 255
out = []
for s, k in zip("Timeline", bodies):
    mine = [k] + [d for d in dots if s == "i" and abs(left[d] - left[k]) < 40]
    m = np.where(np.isin(near, mine), alpha, 0)
    m[m < 5] = 0
    ys, xs = np.nonzero(m > 12)
    x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    if s.lower() not in [o[0] for o in out]:
        im = np.full((y1 - y0, x1 - x0, 4), 255, np.uint8)
        im[..., 3] = m[y0:y1, x0:x1]
        Image.fromarray(im).save(HERE / f"{s.lower()}.webp", lossless=True)
    out.append([s.lower(), int(x0), int(y0), int(x1 - x0)])
print(json.dumps(out))
