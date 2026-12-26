# The Five Dice logo and its gunsmoke: python logo.py <painted original>   -> site/brand/hubs/games/five-dice.webp + fx/five-dice-smoke.webp (four seconds, looping)
# The original (ElevenLabs, gpt-image-2.5-sunburst) is in the project files, concepts/five-dice/logo/src/6-gold.png. Then run tools/logofx/build.py. Needs pillow, numpy, scipy.
import os, sys
import numpy as np
from PIL import Image
from scipy.fft import dctn, idctn
from scipy.ndimage import gaussian_filter, map_coordinates
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/hubs/games/")
W, H, N, LAP = 420, 320, 96, 28  # the smoke's own small grid, frames in the loop, frames blended to close it

def smoke(mask, dice, letters=.75, low=1.5, seed=5, warm=110, sub=2):
    """A little fluid simulation: smoke comes off every top edge in the mask, more from the dice (below row `dice`) than the letters, and curls up."""
    rng = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d, u, v = (np.zeros((H, W), np.float32) for _ in range(3)); out = []
    ky, kx = np.meshgrid(np.arange(H), np.arange(W), indexing="ij"); lam = 2*np.cos(np.pi*ky/H)+2*np.cos(np.pi*kx/W)-4; lam[0, 0] = 1
    src = gaussian_filter(np.clip(mask-np.roll(mask, 3, 0), 0, 1), 2.2); src[:dice] *= letters; src[dice:] *= low
    n = [gaussian_filter(rng.standard_normal((H, W)), 13) for _ in range(4)]; n = [q/q.std() for q in n]; move = lambda f, x, y: map_coordinates(f, [y, x], order=1, mode="constant")
    for t in range((N+LAP+warm)*sub):
        T = t/sub*2*np.pi/45; d = np.minimum(d+src*np.clip(.12+.8*(n[0]*np.cos(T)+n[1]*np.sin(T)), 0, 1.6)*.12, 1.5); v -= d*.1; u += .05*(n[2]*np.cos(T*.7)+n[3]*np.sin(T*.7))*np.minimum(d, .6)
        w = np.gradient(v, axis=1)-np.gradient(u, axis=0); gy, gx = np.gradient(np.abs(w)); L = np.hypot(gx, gy)+1e-4; u += .13*gy/L*w; v -= .13*gx/L*w
        p = idctn(dctn(np.gradient(u, axis=1)+np.gradient(v, axis=0), type=2)/lam, type=2); u -= np.gradient(p, axis=1); v -= np.gradient(p, axis=0)
        x, y = xx-u, yy-v; u, v, d = move(u, x, y)*.993, move(v, x, y)*.993, move(d, x, y)*.988
        if t % sub == sub-1 and t//sub >= warm: out.append(d.astype(np.float32))
    o = np.stack(out)
    for i in range(LAP): o[i] = o[i]*i/LAP+o[N+i]*(1-i/LAP)
    edge = np.clip(np.arange(H)/45, 0, 1)[:, None]*np.clip(np.minimum(np.arange(W), W-1-np.arange(W))/34, 0, 1)[None]
    return np.clip(np.clip(o[:N]*edge*.8, 0, .85)**.8*1.05, 0, .9)

s = Image.open(sys.argv[1]).convert("RGBA"); s = s.crop(s.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox()); s = s.resize((800, round(s.height*800/s.width)), Image.LANCZOS)
s.save(OUT+"five-dice.webp", quality=88, method=6)
sheet = Image.new("L", (840, 640)); sheet.paste(s.getchannel("A"), (20, 630-s.height))  # the smoke's box round the logo, the same as SMOKE in tools/logofx/build.py
f = []
for a in smoke((np.array(sheet.resize((W, H), Image.LANCZOS))/255).astype(np.float32), 250):
    m = np.array(Image.fromarray((a*255).astype(np.uint8)).resize((252, 192), Image.BICUBIC))/255; i = Image.new("RGBA", (252, 192), (232, 222, 210, 0)); i.putalpha(Image.fromarray(((np.round(np.sqrt(m)*32)/32)**2*255).astype(np.uint8))); f.append(i)
f[0].save(OUT+"fx/five-dice-smoke.webp", save_all=True, append_images=f[1:], duration=42, loop=0, quality=10, alpha_quality=100, method=4, exact=True)
for n in ("five-dice", "fx/five-dice-smoke"): print(n, os.path.getsize(OUT+n+".webp")//1024, "KB")
