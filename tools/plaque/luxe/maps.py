# python maps.py texdir : from the inlay masks, make each plaque's colour, height (embossed gold + engraving) and gold pictures
import sys, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, zoom
d = sys.argv[1]; S = 5; W, H = 340*S, 220*S
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); x = X/S; y = Y/S
def noise(seed, cell):
    r = np.random.default_rng(seed).random((int(H/cell)+4, int(W/cell)+4)).astype(np.float32); return zoom(r, cell, order=3)[:H, :W]
def fbm(seed, cell=260): return sum(noise(seed+i, cell/2**i)/2**(i+1) for i in range(5))
hexc = lambda h: np.array([int(h[i:i+2], 16)/255 for i in (1, 3, 5)], np.float32)
def ramp(t, *cs): 
    c = np.stack([hexc(k) for k in cs]); t = np.clip(t, 0, 1)*(len(cs)-1); i = np.minimum(t.astype(int), len(cs)-2); f = (t-i)[..., None]; return c[i]*(1-f)+c[i+1]*f
band = np.minimum.reduce([x, y, 340-x, 220-y])          # distance from the edge
R = np.hypot((x-170), (y-110)); A = np.arctan2(y-110, x-170)
def nacre(seed, *cs):
    a, b = fbm(seed), fbm(seed+20); w = a*9 + .012*x + .02*y + b*3
    return ramp(.5+.5*np.sin(w*3.1 + 2*np.sin(w*1.3)), *cs), gf(np.sin(w*3.1), 6)*.06
def guilloche():                                       # engine-turned rosette
    return .5*np.sin(R*1.25 + 3.2*np.sin(A*24)) + .5*np.sin(R*1.25 - 3.2*np.sin(A*24))
pal = {'lacquer': [('#0b0b0f', '#15161d'), ('#7d0a18', '#a80f22')], 'enamel': [('#04103f', '#0b2fa0', '#2a62e0'), ('#4a0410', '#a30d24', '#dd2a42')], 'vegas': [('#0c0b0e', '#16141a'), ('#0a2a6b', '#1746a8')]}
for n in ('calmfans', 'calmstep', 'calmline', 'lacquer', 'pearl', 'enamel', 'vegas'):
    if len(sys.argv) > 2 and n not in sys.argv[2:]: continue
    for k, kind in enumerate(('top', 'under')):
        m = np.asarray(Image.open(f'{d}/{n}-{kind}.png').convert('L'), np.float32)/255
        h = np.sin(np.clip(edt(m > .5)/(1.1*S), 0, 1)*np.pi/2).astype(np.float32); h = gf(h, 1.2); eng = np.zeros((H, W), np.float32)
        if n == 'pearl':
            c, eng = nacre(5, '#efe3cc', '#fbf5e8', '#f0dfd6', '#f8f0e0', '#e0e6dc', '#fbf6ea') if k == 0 else nacre(9, '#0a5a43', '#12805c', '#0c6a5e', '#1b9a6a', '#0a4f3c')
        elif n == 'vegas':
            c = ramp(fbm(3), *pal[n][k]); red = (band < 25.5)[..., None]; c = np.where(red, ramp((band-5)/20, '#8d0a17', '#d0162a', '#d0162a', '#8d0a17'), c)
        elif n == 'enamel':
            c = ramp(1.15-R/170, *pal[n][k]); eng = guilloche()*.22; inner = band > 30
            if k == 0: eng = np.where(inner, eng*.45, eng)
        else: c = ramp(fbm(7), *pal['lacquer'][k])
        eng = eng*(1-np.clip(gf(m, 2)*2, 0, 1))
        if kind == 'top':                              # a sunk ivory tile for the QR code (units: 39..167 x 46..174)
            q = (np.abs(x-103) < 64) & (np.abs(y-110) < 64); lip = (np.abs(x-103) < 65.8) & (np.abs(y-110) < 65.8)
            c = np.where(q[..., None], hexc('#ffffff'), c); eng = np.where(lip, -.25, eng); m = np.where(lip & ~q, 1, np.where(q, 0, m)); h = np.where(q, 0, np.where(lip, .55, h))
        hh = gf(np.clip(.45 + .5*h + eng*.45, 0, 1), .8)
        Image.fromarray((np.clip(c, 0, 1)*255).astype(np.uint8)).save(f'{d}/{n}-{kind}-col.png')
        Image.fromarray((hh*65535).astype(np.uint16)).save(f'{d}/{n}-{kind}-h.png')
        Image.fromarray((np.clip(m, 0, 1)*255).astype(np.uint8)).save(f'{d}/{n}-{kind}-gold.png')
