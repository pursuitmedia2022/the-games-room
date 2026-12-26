# python pack.py <px dir> <palace.png> <gaston.png>   turns the renders from pieces.py into site/brand/roulette/*.webp and site/js/data/rouletteart.js (the camera of each view)
import sys, os, json, glob, numpy as np
from PIL import Image, ImageFilter
px, palace, gaston = sys.argv[1:4]; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site"); out = f"{root}/brand/roulette"; os.makedirs(out, exist_ok=True)
has = lambda n: os.path.exists(f"{px}/{n}.png")
def save(im, n, q=84): im.save(f"{out}/{n}.webp", quality=q, method=6, alpha_quality=90); print(n, im.size, os.path.getsize(f"{out}/{n}.webp")//1024, "KB")
def small(im, w): return im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
if has("table"): save(Image.open(f"{px}/table.png").convert("RGB"), "table")
if os.path.exists(palace): room = Image.open(palace).convert("RGB")
for n in ("spin", "winbg"):  # the casino, out of focus, behind the table. The pictures cover stage units -300..1900 by -150..1050
    if not has(n): continue
    t = Image.open(f"{px}/{n}.png").convert("RGBA"); k = t.width/2200; w = 2300; bg = Image.new("RGB", (550, 300)); r = small(room, w//4); bg.paste(r, ((550-r.width)//2, (150-150)//4)); bg = bg.filter(ImageFilter.GaussianBlur(1.6)).resize(t.size, Image.BICUBIC)
    if n == "winbg" and has("board"):  # the plain felt round the number takes the blue of the printed layout, which is laid over it
        b = Image.open(f"{px}/board.png").convert("RGB"); want = np.asarray(b.crop((b.width-190, b.height-240, b.width-60, b.height-60)), np.float32).mean((0, 1)); a = np.asarray(t).astype(np.float32); c = a[..., :3]; felt = np.clip((c[..., 2]-c[..., 0])/8, 0, 1)*(np.arange(a.shape[0])[:, None] > a.shape[0]*.32); now = c[felt > .9].mean(0); print("felt", now, want)
        c = c*(1-felt[..., None])+c*(want/now)*felt[..., None]; t = Image.fromarray(np.dstack([np.clip(c, 0, 255), a[..., 3]]).astype(np.uint8), "RGBA")
    bg.paste(t, (0, 0), t.split()[3]); save(bg, n)
if has("rotor"): save(Image.open(f"{px}/rotor.png").convert("RGBA"), "rotor", 88)
for n in ("glossA", "glossS"):  # reflections only: black turns into see-through. Softened, so the frets under the light don't stand still while the wheel turns
    if not has(n): continue
    a = np.asarray(Image.open(f"{px}/{n}.png").convert("RGBA").filter(ImageFilter.GaussianBlur(3 if n == "glossA" else 1.6)), np.float32)/255; c = a[..., :3]*a[..., 3:]; c = np.clip(c-.09, 0, 1)/.91; l = c.max(-1)
    rgb = c/np.maximum(l, 1e-3)[..., None]; save(Image.fromarray((np.dstack([rgb, l*.85])*255).astype(np.uint8), "RGBA"), n, 80)
if has("ball"): save(Image.merge("RGBA", (*Image.open(f"{px}/ball.png").convert("RGB").point(lambda v: min(255, int(255*(v/255)**.62*1.12))).split(), Image.open(f"{px}/ball.png").split()[3])), "ball", 92)
for n in ("turretA", "turretS", "dolly"):
    if has(n): save(Image.open(f"{px}/{n}.png").convert("RGBA"), n, 90)
if has("chiptops"): save(Image.open(f"{px}/chiptops.png").convert("RGBA").resize((1080, 240), Image.LANCZOS), "chips", 90)
if has("board"):  # the printed layout; its felt edge fades away into the table
    b = Image.open(f"{px}/board.png").convert("RGB"); W, H = b.size; u = W/14.4; y, x = np.mgrid[0:H, 0:W]; d = np.minimum(np.minimum(x, W-1-x), np.minimum(y, H-1-y))/u; a = np.clip(d/.17, 0, 1); save(Image.merge("RGBA", (*b.split(), Image.fromarray((a*255).astype(np.uint8)))), "board", 84)
for f in glob.glob(f"{px}/big?.png")+glob.glob(f"{px}/few?.png"): save(Image.open(f).convert("RGBA"), os.path.basename(f)[:-4], 84)
if os.path.exists(gaston): g = Image.open(gaston).convert("RGBA"); g = g.crop(g.getbbox()); save(small(g, 420), "gaston", 90)
cams = {k: json.load(open(f"{px}/{n}.json")) for k, n in (("table", "table"), ("spin", "spin"), ("win", "winbg")) if os.path.exists(f"{px}/{n}.json")}
open(f"{root}/js/data/rouletteart.js", "w").write("// Made by tools/roulette/pack.py: the camera of each view, from table units to stage units (x = row 0 / row 2, y = row 1 / row 2).\nexport const CAM = " + json.dumps({k: [[round(v, 4) for v in r] for r in m] for k, m in cams.items()}) + ";\n")
