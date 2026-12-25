# python clouds.py <outdir> [names]   puffy evening clouds, lit through a 3D block of noise from the upper left; see-through PNGs
import sys, numpy as np
from PIL import Image, ImageFilter
out = sys.argv[1]; F = np.float32
def zoom(a, shape):
    for ax, n in enumerate(shape):
        x = np.linspace(0, a.shape[ax]-1.001, n, dtype=F); i = x.astype(int); t = x-i; t = t*t*(3-2*t); sh = [1]*3; sh[ax] = n; t = t.reshape(sh); a = np.take(a, i, ax)*(1-t)+np.take(a, i+1, ax)*t
    return a.astype(F)
def fbm(sh, base, octs, q, gain=.5, billow=False):
    s = np.zeros(sh, F); amp = 1; tot = 0
    for o in range(octs):
        n = [max(2, int(np.ceil(k/base*2**o))+1) for k in sh]; v = zoom(q.random(n, F), sh); s += amp*(np.abs(v*2-1) if billow else v); tot += amp; amp *= gain
    return s/tot
def cloud(name, W, H, D, seed, blobs, pal, dens=.17, flat=.5):
    q = np.random.default_rng(seed); z, y, x = np.ogrid[0:H, 0:D, 0:W]; f = np.full((H, D, W), -9, F)
    for bx, bz, r in [(a, b*.86, c*.84) for a, b, c in blobs]: # soft balls: bx, bz in block units of H
        d = ((x-bx*H)**2+((y-D/2)*1.1)**2+(z-bz*H)**2)/(r*H)**2; f = np.maximum(f, (1-d).astype(F))
    n = fbm((H, D, W), H/3.2, 5, q, .5, True); f = f+3.4*(n.mean()-n)-.12; base = np.clip((z/H-.1-.05*np.sin(x/H*5+np.sin(x/H*11)))/.16, 0, 1).astype(F); f = np.clip(f*3.5, 0, 1)*base
    d = f*dens*(256/H); T = np.ones((D, W), F); L = np.empty_like(d)
    for k in range(H-1, -1, -1): # sunlight comes down from the upper left and a little behind
        T = np.roll(np.roll(T, 1, 1), -(k % 2), 0); T[:, 0] = 1; L[k] = T; T = np.clip(T*np.exp(-d[k]*1.15)+.0018, 0, 1); 
        if k % 3 == 0: T[1:-1, 1:-1] = (T[1:-1, 1:-1]*4+T[:-2, 1:-1]+T[2:, 1:-1]+T[1:-1, :-2]+T[1:-1, 2:])/8
    A = np.zeros((H, W), F); C = np.zeros((H, W, 3), F); lit, mid, low = [np.array([int(c[i:i+2], 16)/255 for i in (1, 3, 5)], F)**2.2 for c in pal]; h = (np.arange(H)/H)[:, None, None].astype(F)
    for j in range(D):
        a = 1-np.exp(-d[:, j]); l = L[:, j][..., None]; l2 = l**.38; c = low*(1-l2)*(1-h*.4)+mid*l2*(1-l)*1.1+lit*l*1.15+mid*h*.22; w = ((1-A)*a)[..., None]; C += w*c; A += w[..., 0]
    C = C/np.maximum(A, 1e-4)[..., None]; im = np.dstack([np.clip(C, 0, 1)**(1/2.2), np.clip(A*1.02, 0, 1)])[::-1]; Image.fromarray((im*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).save(f"{out}/{name}.png")
DAY = ("#fffaf0", "#ffd9c0", "#98a4d6"); DUSK = ("#ffcf98", "#ec7a8c", "#553a94")
B = {"a": (900, 300, 190, [(.55, .3, .28), (.95, .42, .4), (1.4, .5, .5), (1.85, .4, .4), (2.3, .3, .3), (1.15, .3, .34), (1.6, .3, .36), (2.6, .24, .2)]), "b": (620, 340, 200, [(.42, .32, .3), (.75, .52, .42), (1.08, .42, .42), (1.45, .3, .27), (.82, .3, .34)]), "c": (900, 200, 140, [(.6, .34, .3), (1.2, .42, .4), (1.9, .46, .42), (2.6, .42, .42), (3.3, .36, .34), (3.85, .3, .26), (1.55, .3, .3), (2.25, .3, .3), (2.95, .3, .3)])}
for k in sys.argv[2:] or [a+b for a in B for b in ("day", "dusk")]: W, H, D, bl = B[k[0]]; cloud(k, W, H, D, ord(k[0])*7+1, bl, DAY if k.endswith("day") else DUSK)
