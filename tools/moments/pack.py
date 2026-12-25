# Puts props.py's renders into the app: python pack.py <renders dir> [name ...] -> site/brand/moments/*.webp
import sys, os, numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1] + "/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/brand/moments/"); os.makedirs(O, exist_ok=True); only = sys.argv[2:]
CUT = "vault wall hole loo".split() + [f"door{i}" for i in range(10)]
SIZE = dict(rocket=320, pin=150, piano=760, wreckpiano=900, pie=520, splat=1000, tnt=360, ball=400, hoop=420, board=820, key=64, splinter=100, brick0=170, brick1=170, **{f"coin{i}": 130 for i in range(4)}, **{f"{n}{i}": 300 for n in ("puff", "fire") for i in range(3)})
for n in CUT + list(SIZE):
    if (only and n not in only) or not os.path.exists(D + n + ".png"): continue
    i = Image.open(D + n + ".png")
    i = i.convert("RGBA"); w = 1536 if n in CUT else SIZE[n]
    if n == "loo": # the bowl's hole, for the water to show through
        a = np.array(i); h, W = a.shape[:2]; y, x = np.mgrid[:h, :W]; s = W/1920; a[((x/s-960)/143)**2+((y/s-542)/160)**2 < 1, 3] = 0; i = Image.fromarray(a)
    if n == "vault": # only the round frame and what's inside it
        a = np.array(i); h, W = a.shape[:2]; y, x = np.mgrid[:h, :W]; s = W/1920; a[..., 3] = a[..., 3]*np.clip(372*s-np.hypot(x-W/2, y-h/2), 0, 1); i = Image.fromarray(a)
    if n[:4] == "fire": # renders come out pale: colour by brightness instead, from soot through orange to white hot
        a = np.array(i).astype(float); L = a[..., :3].mean(-1); m = a[..., 3] > 30; lo, hi = np.percentile(L[m], (4, 97)); t = np.clip((L-lo)/(hi-lo), 0, 1); k = [0, .25, .5, .75, 1]
        for c, v in enumerate(((120, 235, 255, 255, 255), (22, 70, 140, 214, 248), (8, 12, 20, 70, 200))): a[..., c] = np.interp(t, k, v)
        i = Image.fromarray(a.astype("u1"))
    if n[:4] == "coin": # one good gold, whichever way the coin is facing
        a = np.array(i).astype(float); L = a[..., :3].mean(-1); m = a[..., 3] > 30; lo, hi = np.percentile(L[m], (3, 98)); t = np.clip((L-lo)/(hi-lo), 0, 1); k = [0, .35, .7, 1]
        for c, v in enumerate(((158, 224, 246, 255), (104, 168, 206, 242), (28, 58, 98, 186))): a[..., c] = np.interp(t, k, v)
        i = Image.fromarray(a.astype("u1"))
    if n in ("splat", "pie"): # cream should look like cream
        a = np.array(i).astype(float); a[..., :3] *= (1.2, 1.17, 1.08); i = Image.fromarray(np.clip(a, 0, 255).astype("u1"))
    if n[:4] in ("fire", "puff"): i.putalpha(i.getchannel("A").filter(ImageFilter.GaussianBlur(i.width/110)))
    i.resize((w, round(w*i.height/i.width)), Image.LANCZOS).save(O + n + ".webp", quality=84, method=5)
if not only or "swirl" in only: # water going round: foam along a spiral
    N = 700; y, x = np.mgrid[:N, :N]/(N-1)*2-1; r = np.hypot(x, y)+1e-4; q = np.arctan2(y, x); g = np.random.default_rng(3); f = np.zeros((N, N))
    for j in range(26): m = int(g.integers(2, 9)); f += np.sin(m*(q+3.1*np.log(r+.08))+g.uniform(0, 6.3)+g.uniform(-9, 9)*r)*g.uniform(.4, 1)/m**.4
    f = (f-f.min())/(f.max()-f.min()); foam = np.clip((f-.6)/.16, 0, 1); shade = .55+.45*np.clip(r, 0, 1)
    a = np.stack([np.interp(foam, (0, 1), (b*1.0, 246))*1.0 if 0 else (b*shade*(.72+.56*f))*(1-foam)+246*foam for b in (54, 176, 222)]+[np.clip((1.0-r)*60, 0, 1)*255], -1); Image.fromarray(np.clip(a, 0, 255).astype("u1")).save(O + "swirl.webp", quality=84, method=5)
print(sum(os.path.getsize(O + f) for f in os.listdir(O))//1024, "KB in", len(os.listdir(O)), "files")
