"""The moving Greedy Guts logo: cuts the painted logo into the tail (behind), the letters and the crown (in front), and paints in what they were hiding.
Run from the repository: python3 tools/greedy-guts/logo.py  ->  site/brand/hubs/games/greedy-guts.webp (the still one) and site/brand/greedy/logo/*.webp.
It prints each piece's place in % for greedyLogo() in site/js/lib/logofx.js."""
import cv2, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
from scipy import ndimage as nd

SITE = Path(__file__).resolve().parents[2] / "site/brand"
im = np.array(Image.open("/mnt/project-files/concepts/stack-to-twelve/logos/src/heap-final-no-toilet.png").convert("RGBA")); H, W = im.shape[:2]
lab, n = nd.label(im[..., 3] > 60); size = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); im[~nd.binary_dilation(np.isin(lab, [i + 1 for i in range(n) if size[i] > 3000]), iterations=3)] = 0  # crumbs left by the toilet

def area(pts, k, ox, oy):  # measured on an enlarged piece: k times as big, starting at ox, oy
    m = Image.new("L", (W * 4, H * 4)); ImageDraw.Draw(m).polygon([((x / k + ox) * 4, (y / k + oy) * 4) for x, y in pts], fill=255)
    return np.array(m.resize((W, H), Image.LANCZOS)).astype("f4") / 255

crown = area([(-10, -10), (760, -10), (760, 440), (738, 463), (690, 455), (640, 452), (560, 470), (420, 522), (290, 585), (225, 638), (185, 612), (-10, 612)], 3, 0, 0)
tail = area([(0, -30), (560, -30), (560, 900), (430, 912), (345, 907), (290, 896), (240, 897), (218, 897), (243, 862), (255, 692), (376, 538), (370, 515), (300, 481), (280, 474), (240, 490), (205, 512), (196, 470), (190, 430), (0, 430)], 2.3, 633, 10)

def cut(m): o = im.copy(); o[..., 3] = (o[..., 3] * m).astype("u1"); return o

def fill(layer, hole, shade):
    """Carries the colours round a hole into it, and makes it solid there. shade = how far (px) the shadow of what was on top reaches past the hole: painted over too."""
    ring = nd.binary_erosion(layer[..., 3] > 250, iterations=2) & ~nd.binary_dilation(hole > .02, iterations=shade); need = nd.binary_dilation(hole > .02, iterations=shade) & ~ring & (layer[..., 3] + hole * 255 > 5)
    rgb = layer[..., :3].copy(); rgb[~ring] = 0; far = nd.distance_transform_edt(~ring, return_distances=False, return_indices=True); near = rgb[far[0], far[1]]
    soft = cv2.GaussianBlur(near, (0, 0), 7); out = layer.copy(); out[need, :3] = soft[need]; out[..., 3] = np.maximum(layer[..., 3], (hole * 255).astype("u1")); return out

letters = fill(cut((1 - crown) * (1 - tail)), area([(224, 640), (250, 588), (300, 528), (360, 484), (430, 454), (510, 437), (600, 432), (680, 437), (735, 452), (700, 462), (640, 458), (560, 476), (420, 528), (290, 591)], 3, 0, 0), 9)
tail = fill(cut(tail), area([(203, 498), (190, 560), (186, 700), (196, 960), (400, 960), (345, 890), (300, 700), (376, 545), (386, 520), (300, 466), (275, 462)], 2.3, 633, 10), 7)

def save(a, name):
    pic = Image.fromarray(a); x0, y0, x1, y1 = pic.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox(); pic.crop((x0, y0, x1, y1)).save(SITE / f"greedy/logo/{name}.webp", quality=90, method=6)
    print(name, [round(v, 2) for v in (x0 / W * 100, y0 / H * 100, (x1 - x0) / W * 100, (y1 - y0) / H * 100)])

(SITE / "greedy/logo").mkdir(exist_ok=True); print(W, H); save(tail, "tail"); save(letters, "letters"); save(cut(crown), "crown")
Image.fromarray(im).save(SITE / "hubs/games/greedy-guts.webp", quality=90, method=6)
