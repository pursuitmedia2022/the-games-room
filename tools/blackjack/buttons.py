# Blackjack's buttons, "Black glass and gold" (Kevin's pick 2026-12-28): the logo's black glass in a gold frame, and ruby glass for the main one.
# python3 buttons.py  ->  site/brand/club21/btn-{black,ruby}.webp, 284 px high; css/club21.css stretches their middle to fit any word (border-image)
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../cashier")
from lib import *; from PIL import Image
reset(); K, W, H, w, h, OUT = 90, 700, 200, 2.55, 1.34, "/tmp/bj-buttons.png"
G = mat("#f3bd4a", .22, 1); G2 = mat("#d89a2c", .3, 1); GLASS = {"ruby": mat("#8c0419", .1, coat=1, emit=.08), "black": mat("#0a080b", .1, coat=1)}
def cut(d, c): x, y = w/2-d, h/2-d; return [(-x+c, -y), (x-c, -y), (x, -y+c), (x, y-c), (x-c, y), (-x+c, y), (-x, y-c), (-x, -y+c)]
AT = {"ruby": -1.8, "black": 1.8}
for n, x in AT.items(): curve([cut(0, .26), cut(.085, .22)], .36, G, (x, 0, 0), .055); curve([cut(.06, .22)], .1, GLASS[n], (x, .1, 0), .03); curve([cut(.15, .18), cut(.1675, .175)], .04, G2, (x, .02, 0), .008)
light("AREA", (-3, -9, 7), (0, 0, 0), 1500, "#fff2dc", 9, 3); light("AREA", (6, -8, -7), (0, 0, 0), 260, "#ffd8b0", 6, 4); light("AREA", (0, -10, 1), (0, 0, 0), 300, "#ffffff", 16, 1.2)
sky([(0, "#2a1c14"), (.45, "#5a4028"), (.55, "#fff0cc"), (1, "#6a5a4a")], .8)
o = camera((0, -30, 0), (0, 0, 0), 50); o.data.type = "ORTHO"; o.data.ortho_scale = W/K
S = bpy.context.scene; S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; render(OUT, W, H, 200, 160, 0, None); im = Image.open(OUT); p = .12
for n, x in AT.items(): im.crop([round(v*2) for v in (W/2+(x-w/2-p)*K, H/2-(h/2+p)*K, W/2+(x+w/2+p)*K, H/2+(h/2+p)*K)]).save(f"{HERE}/../../site/brand/club21/btn-{n}.webp", quality=92, method=6)
