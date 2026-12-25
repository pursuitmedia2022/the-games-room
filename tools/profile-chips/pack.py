# python pack.py <exr dir> <site dir>   makes site/img/chips/<id>-<1..9>.webp and prints each character's place on the 100x100 chip.
# Each character is rendered twice (rim white, rim black: glb.cjs ... ffffff / 000000). Light adds up, so any rim colour is a mix of the two.
import sys, os, json, numpy as np, OpenEXR
np.seterr(all="ignore")
from PIL import Image
src, site = sys.argv[1:3]; out = f"{site}/img/chips"; os.makedirs(out, exist_ok=True)
ORDER = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "live.json")))
RIMS = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0", "#2b2b33"]
TOP, SIDE, LOW = -52, 26, 118  # how far hats and beards may reach outside the chip
def lin(h): c = np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], np.float32); return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4).astype(np.float32)
def read(f): return OpenEXR.File(f, separate_channels=False).parts[0].channels["RGBA"].pixels.astype(np.float32)
def view(c):  # Khronos PBR Neutral, then sRGB: the same look render.py uses
    x = c.min(-1, keepdims=True); c = c-np.where(x < .08, x-6.25*x*x, .04); p = c.max(-1, keepdims=True); s, d = .8-.04, 1-(.8-.04); n = 1-d*d/(p+d-s); g = 1-1/(.15*(p-n)+1); c = np.where(p < s, c, (c*n/np.maximum(p, 1e-6))*(1-g)+n*g)
    c = np.clip(c, 0, 1); return np.where(c <= .0031308, c*12.92, 1.055*c**(1/2.4)-.055)
meta = []
for old, me, name in ORDER:
    W, K = read(f"{src}/{me}-ffffff.exr"), read(f"{src}/{me}-000000.exr"); a = np.clip((W[..., 3]+K[..., 3])/2, 0, 1); H, Wd = a.shape
    ys, xs = np.where(a > .04); x0, x1, y0, y1 = max(xs.min()-2, 0), min(xs.max()+3, Wd), max(ys.min()-2, 0), min(ys.max()+3, H)
    u = 4.98*48/H; cx, cy = Wd/2, H*(.5+.78/4.98)  # chip units per pixel, and where the chip's middle is
    L, R, T, B = [(v-c)*u for v, c in ((x0, cx), (x1, cx), (y0, cy), (y1, cy))]
    s = min(1, (LOW-TOP)/(B-T), (98-TOP)/(48-T), (50+SIDE)/max(-L, R)); foot = min(98, LOW-(B-48)*s); f = lambda x, y: (50+x*s, foot+(y-48)*s)  # long beards lift the chip a little
    (lx, ty), (rx, by) = f(L, T), f(R, B); meta.append((old, name, me, [round(v, 1) for v in (lx, ty, rx-lx, by-ty)], round(s, 2)))
    al = a[y0:y1, x0:x1, None]; w, k = W[y0:y1, x0:x1, :3], K[y0:y1, x0:x1, :3]
    for i, h in enumerate(RIMS): c = view(np.maximum(k+(w-k)*lin(h), 0)/np.maximum(al, 1e-4)); Image.fromarray((np.concatenate([c, al], -1)*255+.5).astype(np.uint8), "RGBA").save(f"{out}/{me}-{i+1}.webp", quality=84, method=5)
for o, n, m, b, s in meta: print(f'  {{ id: "{o}", n: "{n}", pic: "{m}", box: {json.dumps(b)} }}, // {s}')
