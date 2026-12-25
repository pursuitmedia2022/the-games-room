# the burning ring: sparks of heat let go all round a hoop, carried up on turbulent air, then coloured by how hot each spot is
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as g
r = np.random.RandomState(5); W, H = 800, 900; cx, cy, a, b = 400, 560, 140, 206; n = 26000
def field(s):  # smooth noise used to push the flames about
    f = g(r.randn(H, W), s, mode="wrap"); return f/f.std()
u = [field(s) for s in (14, 34)]; t = r.rand(n)*2*np.pi; burst = .55+.45*np.sin(t*9+1.3)*np.sin(t*5); x = cx+a*np.cos(t)+r.randn(n)*6; y = cy+b*np.sin(t)+r.randn(n)*6; life = (.35+.65*r.rand(n))*(.6+.6*burst); A = np.zeros((H, W)); N = 70
for k in range(N):
    q = k/N; m = q < life; xi, yi = np.clip(x, 0, W-1).astype(int), np.clip(y, 0, H-1).astype(int); np.add.at(A, (yi[m], xi[m]), (1-q/life[m])**1.4); x += u[0][yi, (xi+k*3) % W]*1.5*(q+.2)+u[1][yi, xi]*.9; y -= 1.2+2.4*q+u[0][(yi+k*4) % H, xi]*.5
A = g(A, 1.6)+.5*g(A, 5); A /= np.percentile(A[A > .05], 97); v = np.clip(A, 0, 1.25)/1.25
st = np.array([0, .12, .3, .55, .8, 1]); col = np.array([[120, 10, 0], [200, 30, 4], [250, 96, 10], [255, 172, 40], [255, 226, 120], [255, 250, 220]]); rgb = np.stack([np.interp(v, st, col[:, c]) for c in range(3)], -1); al = np.clip(v*3.2, 0, 1)*255
Image.fromarray(np.dstack([rgb, al]).astype(np.uint8), "RGBA").save("ring-fire.png")
