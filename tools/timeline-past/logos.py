#!/usr/bin/env python3
"""The twelve little logos on Timeline's river, cut from one painted sheet (4 across, 3 down, see-through) into brand/timeline/eras/logos.webp.
usage: python3 tools/timeline-past/logos.py <sheet.png>
The sheet is kept in the project files, concepts/timeline/portal-interface/src/era-logos-sheet.png."""
import os, sys
import cv2, numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); A = np.array(im); W, H = im.size; SIZE = 160
n, lab, stats, mid = cv2.connectedComponentsWithStats((A[..., 3] > 20).astype("uint8")); cells = {}
for i in range(1, n):  # every piece belongs to the cell its middle is in
    if stats[i, 4] >= 60: cells.setdefault(int(mid[i][1] // (H / 3)) * 4 + int(mid[i][0] // (W / 4)), []).append(i)
strip = Image.new("RGBA", (12 * SIZE, SIZE))
for c in range(12):
    b = A.copy(); b[..., 3] *= cv2.dilate(np.isin(lab, cells[c]).astype("uint8"), np.ones((3, 3), "uint8"))
    t = Image.fromarray(b); t = t.crop(t.getbbox()); t.thumbnail((SIZE - 8, SIZE - 8), Image.LANCZOS); strip.paste(t, (c * SIZE + (SIZE - t.width) // 2, (SIZE - t.height) // 2), t)
strip.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/timeline/eras/logos.webp"), quality=90, method=6)
