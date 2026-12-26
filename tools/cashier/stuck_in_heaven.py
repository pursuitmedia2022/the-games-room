"""stuck_in_heaven.py <folder with stage.png and cloud.png> : Never Have I Ever's end-of-game set. The winner has the stage down in the basement with
the golden grape, everyone else is stuck on a cloud up in heaven. It is painted, not rendered, so it is put together here instead of in Blender:
writes site/brand/ends/never-have-i-ever-*.webp and its part of site/js/data/endsets.js. The paintings are in the project files, concepts/never-have-i-ever/cashier/src/."""
import sys, os, re, json
from PIL import Image
HD = os.path.dirname(os.path.abspath(__file__)); SITE = HD+"/../../site"; JS = SITE+"/js/data/endsets.js"; G = "never-have-i-ever"; K = 1.6; X0, Y0, W, H = 225, 196, 830, 550
stage, cloud = (Image.open(f"{sys.argv[1]}/{n}.png").convert("RGBA") for n in ("stage", "cloud")); grape = Image.open(SITE+"/brand/liftdown/film/grape.webp").convert("RGBA")
def make(name, others, party=True):
    im = Image.new("RGBA", (round(W*K), round(H*K)))
    def put(p, mid, top, wide): p = p.resize((round(wide*K), round(p.height*wide/p.width*K)), Image.LANCZOS); im.alpha_composite(p, (round((mid-wide/2)*K), round(top*K)))
    z, top = (1, 212) if others else (1.2, 84)  # nobody up in heaven: a bigger stage in the middle
    at = lambda x, y: (W/2+(x-W/2)*z, top+(y-212)*z)
    if party: put(stage, W/2, top, 540*z); put(grape, *at(592, 354), 86*z)
    gap, wide = {8: (99, 94), 7: (111, 104)}.get(others, (124, 108)); s, c = [], []
    for i in range(others):
        d = i-(others-1)/2; x = W/2+d*gap; dy = 6+abs(d)*13; put(cloud, x, 90+dy, wide); s.append([round(X0+x, 1), round(Y0+66+dy, 1)]); c.append([round(X0+x, 1), round(Y0+(142 if others < 8 else 138)+dy, 1)])
    b = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); im.crop(b).save(f"{SITE}/brand/ends/{G}-{name}.webp", quality=86, method=6)
    e = {"b": [round(v, 1) for v in (X0+b[0]/K, Y0+b[1]/K, (b[2]-b[0])/K, (b[3]-b[1])/K)]}
    if s: e.update(s=s, c=c)
    if party: (a, b), (c, d) = at(402, 414), at(W/2, 506); e.update(w=[round(X0+a, 1), round(Y0+b, 1)], cw=[round(X0+c, 1), round(Y0+d, 1)])
    return e
src = open(JS).read(); m = re.search(r"export default (\{.*\});", src, re.S); sets = json.loads(m[1])
sets[G] = {**{str(n): make(str(n), n) for n in range(9)}, "l": make("l", 1, False)}
open(JS, "w").write(src[:m.start()]+"export default "+json.dumps(sets, separators=(",", ":")).replace('},"', '},\n"')+";\n")
