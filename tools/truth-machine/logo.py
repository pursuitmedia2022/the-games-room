# Lie Detector's logo, porcelain letters with gunge running down the E, and the slow drips that move on it.
#   python logo.py <painted original>   -> site/brand/games/lie-detector.webp + fx/lie-detector-gunge.webp (8 s, looping)
# The original (ElevenLabs, gpt-image-2.5-sunburst, see-through, 1536 x 1024) is in the project files, concepts/lie-detector/logo/round-2/src/c.png.
# Prints the two boxes that lib/logofx.js needs. Needs pillow, numpy, opencv.
import os, sys
import numpy as np, cv2
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/games/"); os.makedirs(OUT+"fx", exist_ok=True)
FPS, N, WIDE, ROOM = 20, 160, 800, 170      # ROOM: how far below the letters a drop falls before it has faded
src = Image.open(sys.argv[1]).convert("RGBA"); x0, y0, x1, y1 = src.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox(); src = src.crop((x0, y0, x1, y1)); W, H = src.size
src.resize((WIDE, round(H*WIDE/W)), Image.LANCZOS).save(OUT+"lie-detector.webp", quality=90, method=6)

raw = np.asarray(src, np.float32)/255; raw = np.pad(raw, ((0, ROOM), (0, 0), (0, 0))); T = H+ROOM; YY, XX = np.mgrid[0:T, 0:W].astype(np.float32); YY += y0; XX += x0   # everything below is in the painting's own pixels
im = np.concatenate([raw[..., :3]*raw[..., 3:], raw[..., 3:]], -1); step = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
green = step(.05, .16, raw[..., 1]-np.maximum(raw[..., 0], raw[..., 2]))*raw[..., 3]
box = lambda a, b, c, d, f: step(a-f, a+f, XX)*step(b+f, b-f, XX)*step(c-f, c+f, YY)*step(d+f, d-f, YY)
warp = lambda a, mx, my: cv2.remap(a, (mx-x0).astype(np.float32), (my-y0).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
def layer(d, s): d[:] = s+d*(1-s[..., 3:])
def drip(d, q, x, w, top, tip, more, r):     # stretches slowly, lets go of a drop, and draws back up; at q = 0 it is exactly the painting
    if not 0 < q < 1: return
    k = float(step(0, .56, q)) if q < .6 else 1-float(step(.6, .85, q)); s = 1+more*k/(tip-top); wide = 1+.10*k*step(top, tip+more, YY)
    layer(d, warp(im*(green*box(x-w, x+w, top-6, 9999, 5))[..., None], x+(XX-x)*wide, np.where(YY > top, top+(YY-top)/s, YY)))
    if q > .6:
        u = (q-.6)*5; y = tip+more-r*.4+u*u*560; fade = np.clip((y1+ROOM*.72-y)/90, 0, 1)
        if fade > 0: c = im*(green*box(x-w, x+w, tip-r*2.1, 9999, 2)*step(r*1.35, r*1.1, np.hypot(XX-x, (YY-(tip-r))*.92)))[..., None]; layer(d, warp(c, x+(XX-x)*1.45, tip-r+(YY-(y-r))/(1.2+u*.12)*1.05)*fade)
frames = []
for i in range(N):
    t = i/N*8; d = np.zeros((T, W, 4), np.float32); drip(d, (t-.4)/4.6, 1017, 44, 300, 452, 46, 26); drip(d, (t-3.4)/4.4, 1200, 46, 640, 815, 34, 26); frames.append(d)
a = np.max([f[..., 3] for f in frames], 0) > .02; ys, xs = np.flatnonzero(a.any(1)), np.flatnonzero(a.any(0)); X0, X1, Y0, Y1 = xs[0]-2, xs[-1]+3, ys[0]-2, ys[-1]+3
k = WIDE/W; size = (round((X1-X0)*k), round((Y1-Y0)*k)); pics = []
for f in frames:
    f = cv2.resize(np.clip(f[Y0:Y1, X0:X1], 0, 1), size, interpolation=cv2.INTER_AREA); al = f[..., 3:]; pics.append(Image.fromarray((np.concatenate([np.clip(f[..., :3]/np.maximum(al, 1e-4), 0, 1)*(al > .004), al], -1)*255+.5).astype(np.uint8)))
pics[0].save(OUT+"fx/lie-detector-gunge.webp", save_all=True, append_images=pics[1:], duration=1000//FPS, loop=0, quality=72, alpha_quality=90, method=4)
print("logo", WIDE, round(H*WIDE/W), " gunge box in percent: left %.3f top %.3f width %.3f height %.3f" % (X0/W*100, Y0/H*100, (X1-X0)/W*100, (Y1-Y0)/H*100))
for n in ("lie-detector", "fx/lie-detector-gunge"): print(n, os.path.getsize(OUT+n+".webp")//1024, "KB")
