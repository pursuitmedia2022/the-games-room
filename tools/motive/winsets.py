# The two sets of the winner's film, Cell Block Shuffle: the jail and the Broadway stage.
# usage: python3 winsets.py jail|stage <scale%> <samples> <outdir>, then python3 winsets.py pack <outdir>   -> site/brand/motive/film/jail.webp, stage.webp
# The camera is level, so a point (x, y, z) lands at 800 + 1300 x / (13 + y) across and 450 - 1300 (z - 3.1) / (13 + y) down. lib/mowinfilm.js counts on it.
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD, HD+"/../one-take-story"]
if sys.argv[1] == "pack":
    from PIL import Image, ImageFilter, ImageChops
    for n in ("jail", "stage"):
        i = Image.open(f"{sys.argv[2]}/{n}.png").convert("RGB"); g = i.point(lambda v: max(0, v-215)*6).resize((400, 225)).filter(ImageFilter.GaussianBlur(7)).resize(i.size).point(lambda v: int(v*.35)); i = ImageChops.screen(i, g); o = f"{HD}/../../site/brand/motive/film/{n}.webp"; i.save(o, quality=82, method=5); print(n, i.size, os.path.getsize(o)//1024, "KB")
    sys.exit()
from rooms import *; from rooms import _brick
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; reset()

def jail():
    sky([(0, "#5a6ea6"), (.3, "#1d2b60"), (1, "#0c1438")], .35)
    br = texmat(_brick("#6d7ea6", "#2a3352", 5, 10), .85, bump=.5); fl = texmat(_brick("#59668c", "#1f2743", 9, 6), .5, bump=.25)
    for a, b in ((-9, -1.5), (1.5, 9)): box(a, b, 4, 4.3, 0, 9, br, 0, 4.5) # the back wall, with a hole for the window
    box(-1.5, 1.5, 4, 4.3, 0, 4.3, br, 0, 4.5); box(-1.5, 1.5, 4, 4.3, 6.3, 9, br, 0, 4.5)
    for s in (-1, 1): box(s*9-.15, s*9+.15, -6, 4.3, 0, 9, br, 0, 4.5)
    box(-9.2, 9.2, -9, 4.3, -.2, 0, fl, 0, 4); box(-9.2, 9.2, -1, 4.3, 8.4, 8.6, M("#2a3352", .9), 0)
    st = M("#8c9bc4", .8, noise=.2, nscale=2); box(-1.75, 1.75, 3.8, 4.1, 4.05, 4.3, st, .05); box(-1.75, 1.75, 3.85, 4.1, 6.3, 6.55, st, .05); [box(s*1.63-.12, s*1.63+.12, 3.85, 4.1, 4.2, 6.4, st, .05) for s in (-1, 1)]
    ir = M("#3b4256", .35, metal=.8); [cyl((x, 4.05, 4.2), (x, 4.05, 6.4), .07, ir) for x in (-.9, -.3, .3, .9)]
    box(-9, 9, 9, 9.1, 0, 12, M("#1a2a6c", .9, emit=.5), 0); cyl((.55, 8.8, 6.1), (.55, 8.7, 6.1), .62, M("#fff3cf", .5, emit=3.2), n=48); [ball((x, 8.8, z), .035, M("#fff", .5, emit=6), n=8) for x, z in ((-1.2, 6.7), (-.4, 6.2), (-1.4, 5.6), (-.2, 5.2), (1.5, 5.1), (1.7, 6.8))]
    for s in (-1, 1): # bunks on chains
        for z in (1.6, 4.0): a, b = sorted((s*8.8, s*4.6)); box(a, b, 2.2, 3.95, z, z+.14, M("#6b3a1c", .5, coat=.4), .03); box(a+.08, b-.08, 2.25, 3.9, z+.14, z+.42, texmat(paper("#f1ead8", "#7d8fc0", "stripe", 6), .9), .12, 1.4); box(*(sorted((s*8.6, s*7.4))), 2.35, 3.8, z+.4, z+.72, M("#fff6e6", .9), .16)
        for z in (1.6, 4.0): cyl((s*4.75, 2.3, z+.1), (s*4.75, 3.95, z+1.5), .035, ir, n=8)
    r = random.Random(4); wh = M("#e8e4d6", .95)
    for k, (x, z) in enumerate(((2.35, 3.3), (3.25, 3.3), (2.35, 2.5))): [cyl((x+i*.13, 3.97, z), (x+i*.13+.02, 3.97, z+.5), .022, wh, n=6) for i in range(4)]; cyl((x-.08, 3.97, z+.1), (x+.48, 3.97, z+.42), .022, wh, n=6)
    cyl((0, 1.2, 8.5), (0, 1.2, 7.55), .03, ir, n=8); cyl((0, 1.2, 7.35), (0, 1.2, 7.7), .75, M("#2f5c52", .35, coat=.6), .12); lamp(0, 1.2, 7.25, 1500, "#ffd59a", .2, 14)
    light("SPOT", (3, 12, 13), (-1, -1, 0), 14000, "#9db8ff", .3, spot=40); light("AREA", (0, -9, 9), (0, 1, 2), 3400, "#b9c8ff", 8); light("AREA", (-7, -5, 6), (0, 2, 1), 900, "#ffb98a", 3)

def stage():
    sky([(0, "#2a0818"), (1, "#12040c")], .3); g = GOLD(); red = "#a3142e"
    box(-14, 14, -9, 9, -.2, 0, M("#1a0a14", .12, coat=1), 0)
    bk = M("#3a0d2a", .8); box(-14, 14, 8, 8.1, 0, 12, bk, 0)
    for i in range(19): # a golden sunrise behind the stairs
        a = math.pi*(i+.5)/19; L = 9.5 if i % 2 else 7.6; cyl((0, 7.6, 1.5), (L*math.cos(a), 7.6, 1.5+L*math.sin(a)), .05, g if i % 2 else M("#ff9a2a", .3, emit=1.1), .42 if i % 2 else .16, 12)
    for k in range(5): torus((0, 7.4, 1.5), 2.6+k*.32, .06, M("#ffb040", .3, emit=1.5 if k % 2 == 0 else .3), rot=(math.pi/2, 0, 0))
    bl = M("#ffe2a8", .4, emit=9); cr = M("#f6e6cc", .3, coat=.6); T = [(5.7, .55), (4.5, 1.15), (3.3, 1.75), (2.0, 2.35)]
    for j, (r, h) in enumerate(T): # four round tiers, bulbs all round
        cyl((0, 3.2, h-.62), (0, 3.2, h-.08), r, M(("#8c1030", "#b3203e")[j % 2], .35, coat=.6), n=96); cyl((0, 3.2, h-.1), (0, 3.2, h), r+.07, g, n=96); cyl((0, 3.2, h-.02), (0, 3.2, h+.012), r-.05, cr, n=96); n = int(r*7)
        for i in range(n+1): a = math.pi+math.pi*i/n; ball((r*1.005*math.cos(a), 3.2+r*1.005*math.sin(a), h-.34), .085, bl, n=12)
    for s in (-1, 1):
        curtain(*sorted((s*13, s*7.1)), 2.4, 0, 11, red); cyl((s*7.3, 2.2, 2.6), (s*9.6, 2.2, 3.1), .16, g)
        for i in range(8): ball((s*6.85, 2.2, .7+i*.95), .11, bl, n=12)
    m = M(red, .75)
    for i in range(90): x = -8.1+i*.18; z = 7.75-.75*abs(math.sin(x*math.pi/2.7)); cyl((x, 1.6+(i % 2)*.07, z), (x, 1.6+(i % 2)*.07, 9.6), .115, m, n=12); ball((x, 1.55, z), .1, g, n=10) # a swagged border along the top
    for i in range(16): x = -7.5+i; cyl((x, -3.2, 0), (x, -3.2, .16), .2, g, n=20); ball((x, -3.2, .2), .13, bl, n=14)
    light("AREA", (0, -8, 11), (0, 2, 1), 1500, "#ffe2c0", 7); light("SPOT", (-9, -7, 11), (-2, 3, 1.5), 3800, "#ff9ac0", .4, spot=38); light("SPOT", (9, -7, 11), (2, 3, 1.5), 3800, "#8fb8ff", .4, spot=38); light("AREA", (0, 4, 11), (0, 7.5, 4), 700, "#ff9a4a", 8, 2); light("SPOT", (0, -9, 12), (0, 3, 2), 3600, "#fff0d0", .3, spot=26)

{"jail": jail, "stage": stage}[name](); camera((0, -13, 3.1), (0, 0, 3.1), 29.25); render(f"{out}/{name}.png", 1600, 900, scale, spp, 0)
