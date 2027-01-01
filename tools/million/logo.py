"""logo.py <tag.png>: The Last Million's logo, an emerald and gold auction tag (Kevin's pick 2026-12-30: "Go with 1", "Get rid of sold", "just have the last million").
The painting is in the project files, concepts/million/redesign/logo-src/emerald/tag.png (2046 x 851).
-> brand/last-million/logo/{tag,tassel}.webp for the moving one (tagLogo in site/js/lib/logofx.js, movements in site/css/logofx.css, .emt)
   and brand/games/last-million.webp, the still one. Prints the tassel's place (%) for logofx.js. Then: python3 tools/tv/cards.py <running app>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
B = Path(__file__).resolve().parents[2]/"site/brand"; W = 1100
p = Image.open(sys.argv[1]).convert("RGBA"); w, h = p.size; H = round(h * W / w); small = lambda im, s: im.resize(s, Image.LANCZOS)
def cut(top):  # the tassel, from its gold cap down
    m = Image.new("L", p.size); ImageDraw.Draw(m).polygon([(0, top), (190, top), (190, 580), (285, 780), (285, h), (0, h)], fill=255); return np.array(m) > 0
a = np.array(p); tag, tas = a.copy(), a.copy(); tag[cut(503), 3] = 0; tas[~cut(491), 3] = 0
tas = Image.fromarray(tas); b = tas.getbbox(); k = W / w
save = lambda im, n: (im.save(B/n, quality=92, method=6), print(n, im.size))
save(small(Image.fromarray(tag), (W, H)), "last-million/logo/tag.webp")
save(small(tas.crop(b), (round((b[2]-b[0])*k), round((b[3]-b[1])*k))), "last-million/logo/tassel.webp")
save(small(p, (W, H)), "games/last-million.webp")
print(f"{W}/{H}", W/H, "tassel", [round(v, 3) for v in (b[0]/w*100, b[1]/h*100, (b[2]-b[0])/w*100, (b[3]-b[1])/h*100)], "cap", (126-b[0])/(b[2]-b[0]), (496-b[1])/(b[3]-b[1]))
