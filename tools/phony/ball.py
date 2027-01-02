# The set and the wings of Phony's winner's film, Mask Under a Mask (site/js/lib/pnwinfilm.js).
# usage: python3 ball.py hall|wing|jokenose|bag|pumpkin|pig <scale%> <samples> <outdir>, then python3 ball.py pack <outdir>   -> site/brand/phony/film/hall.webp, wing.webp
# The hall's camera is level: a point (x, y, z) lands at 800 + 1300 x / (13 + y) across and 450 - 1300 (z - 3.1) / (13 + y) down.
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD+"/../motive", HD+"/../one-take-story"]; O = HD+"/../../site/brand/phony/film/"
if sys.argv[1] == "pack":
    from PIL import Image, ImageFilter, ImageChops
    os.makedirs(O, exist_ok=True); i = Image.open(sys.argv[2]+"/hall.png").convert("RGB"); g = i.point(lambda v: max(0, v-215)*6).resize((400, 225)).filter(ImageFilter.GaussianBlur(7)).resize(i.size).point(lambda v: int(v*.35)); ImageChops.screen(i, g).save(O+"hall.webp", quality=82, method=5)
    w = Image.open(sys.argv[2]+"/wing.png").convert("RGBA"); w = w.crop(w.getbbox()); w.thumbnail((360, 360)); w.save(O+"wing.webp", quality=86, method=5); 
    for n in ("jokenose", "bag", "pumpkin", "pig"): m = Image.open(f"{sys.argv[2]}/{n}.png").convert("RGBA"); m.save(O+n+".webp", quality=86, method=5) # square, 2.8 units a side, so they all fit the same way
    print("wing", w.size, [os.path.getsize(O+n) for n in ("hall.webp", "wing.webp")]); sys.exit()
from rooms import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; reset()

def hall():
    sky([(0, "#8fa6e8"), (1, "#26337a")], .4); g = GOLD(); wall = M("#2a3a96", .75); pale = M("#dfe4ff", .5, coat=.4)
    box(-14, 14, -10, 6, -.2, 0, texmat(paper("#f2ead8", "#2b3a8c", "check", 4), .1), 0, 5.2) # a polished checked floor
    box(-14, 14, 6, 6.3, 0, 12, wall, 0); box(-14, 14, 5.8, 6, 0, .5, g, .05); box(-14, 14, 5.75, 6, 8.3, 8.7, g, .05)
    for k in range(5): # tall arched windows with the night outside
        x = (k-2)*4.6; box(x-1.25, x+1.25, 5.86, 5.99, .9, 5.6, M("#1b2f86", .2, emit=.9), 0); o = cyl((x, 5.86, 5.6), (x, 5.99, 5.6), 1.25, M("#1b2f86", .2, emit=.9), n=64)
        box(x-1.45, x-1.22, 5.7, 5.95, .7, 5.6, g, .04); box(x+1.22, x+1.45, 5.7, 5.95, .7, 5.6, g, .04); box(x-1.5, x+1.5, 5.65, 5.95, .6, .85, g, .04)
        for i in range(24): a, b = math.pi*i/24, math.pi*(i+1.15)/24; cyl((x+1.335*math.cos(a), 5.8, 5.6+1.335*math.sin(a)), (x+1.335*math.cos(b), 5.8, 5.6+1.335*math.sin(b)), .125, g, n=10)
        cyl((x, 5.8, .9), (x, 5.8, 6.8), .045, g, n=8); [cyl((x-1.2, 5.8, z), (x+1.2, 5.8, z), .045, g, n=8) for z in (2.5, 4.05, 5.6)]
        r = random.Random(k+3); [ball((x+r.uniform(-1.05, 1.05), 5.82, r.uniform(1.6, 6.0)), r.uniform(.02, .045), M("#fff", .5, emit=7), n=8) for _ in range(9)]
        if k == 3: cyl((x+.2, 5.85, 5.0), (x+.2, 5.8, 5.0), .55, M("#fff3cf", .5, emit=3.4), n=48)
    for k in range(6): # columns between them, with a pair of candles each
        x = (k-2.5)*4.6; cyl((x, 5.2, .5), (x, 5.2, 7.6), .42, pale, .36, 40); cyl((x, 5.2, 0), (x, 5.2, .5), .62, g, .5, 40); cyl((x, 5.2, 7.5), (x, 5.2, 8.0), .42, g, .66, 40); torus((x, 5.2, .62), .45, .07, g); torus((x, 5.2, 7.4), .39, .06, g)
        for s in (-1, 1): cyl((x, 4.7, 3.3), (x+s*.5, 4.5, 3.3), .04, g, n=8); cyl((x+s*.5, 4.5, 3.25), (x+s*.5, 4.5, 3.42), .13, g, n=16); cyl((x+s*.5, 4.5, 3.42), (x+s*.5, 4.5, 3.85), .07, M("#fff6e0", .6), n=14); ball((x+s*.5, 4.5, 3.99), .07, M("#ffd9a0", .4, emit=12), (1, 1, 1.7), 12)
        light("POINT", (x, 4.1, 4.0), (0, 0, 0), 90, "#ffb866", .3)
    for s in (-1, 1): curtain(*sorted((s*13, s*7.2)), 1.6, 0, 11, "#3b2a9c"); cyl((s*7.2, 1.4, 2.7), (s*9.6, 1.4, 3.2), .15, g)
    m = M("#3b2a9c", .75)
    for i in range(90): x = -8.1+i*.18; z = 7.8-.7*abs(math.sin(x*math.pi/2.7)); cyl((x, 1.2+(i % 2)*.07, z), (x, 1.2+(i % 2)*.07, 9.6), .115, m, n=12); ball((x, 1.15, z), .1, g, n=10)
    chandelier(0, 3.2, 5.9, 2.0, 700); light("AREA", (0, -8, 10), (0, 2, 1), 1900, "#ffeede", 7); light("AREA", (-9, -4, 8), (0, 3, 2), 700, "#a9b8ff", 4); light("AREA", (9, -4, 8), (0, 3, 2), 700, "#d9a9ff", 4)

def wing(): # one wing, its root at the left; the film colours it
    sky([(0, "#ffffff"), (1, "#ffffff")], .55); m = M("#f4f4f6", .7); q = M("#ffffff", .5); r = random.Random(2)
    def feather(x, z, a, L, w, y):
        n = 18; v = []; f = []
        for i in range(n+1):
            t = i/n; k = w*math.sin(math.pi*min(1, t*.9+.1))**.55; bend = a-.5*t*t; cx, cz = x+L*t*math.cos(bend), z+L*t*math.sin(bend); nx, nz = -math.sin(bend), math.cos(bend)
            for j in range(7): u = j/3-1; v.append((cx+nx*k*u, y+.09*u*u-.05*math.sin(t*3), cz+nz*k*u+r.uniform(-.008, .008)))
        for i in range(n):
            for j in range(6): f.append((i*7+j, (i+1)*7+j, (i+1)*7+j+1, i*7+j+1))
        me = bpy.data.meshes.new("f"); me.from_pydata(v, [], f); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True]*len(f)); link(bpy.data.objects.new("f", me)); [cyl(v[i*7+3], v[(i+1)*7+3], .016, q, n=6) for i in range(n)]
    arm = [(0, 0), (.5, .5), (1.1, .95), (1.8, 1.15), (2.5, 1.1)]; P = lambda t: (lambda i, u: tuple(arm[i][k]*(1-u)+arm[i+1][k]*u for k in (0, 1)))(min(3, int(t*4)), t*4-min(3, int(t*4)))
    for row, (cnt, L, w, y) in enumerate(((11, 2.3, .23, 0), (10, 1.45, .2, -.14), (9, .8, .17, -.28))):
        for i in range(cnt): t = i/(cnt-1); x, z = P(t); feather(x, z, math.radians(-100+92*t**1.3), L*(.62+.5*t), w, y-.012*i)
    for i in range(24): x, z = P(i/23); ball((x, -.36, z), .17-.05*i/23, m, (1, .6, 1), 16)
    light("AREA", (-4, -8, 7), (1.5, 0, 0), 900, "#ffffff", 3); light("AREA", (6, -6, -2), (1.5, 0, 0), 160, "#ffffff", 4)

SILLY = ("jokenose", "bag", "pumpkin", "pig")
def silly(n): # what is under the masks, 2 wide, facing us
    sky([(0, "#ffffff"), (1, "#dfe6ff")], .5); ink = M("#15131c", .35, coat=.5); hole = M("#0b0a10", .9)
    if n == "jokenose":
        for s in (-1, 1):
            torus((s*.46, 0, .12), .36, .075, ink, rot=(math.pi/2, 0, 0)); [ball((s*(.2+i*.075), -.1, .66+.07*math.sin(i/7*math.pi)), .1, ink, (1, .7, .8), 14) for i in range(8)]
            [ball((s*(.07+i*.07), -.42+i*.03, -.52-.1*(i/7)**2+(.05 if i > 6 else 0)), .15-.012*i, ink, (1, .8, .85), 18) for i in range(9)]
            cyl((s*.8, .05, .16), (s*1.0, .3, .2), .06, ink)
        cyl((-.12, 0, .14), (.12, 0, .14), .06, ink); sk = M("#f0a884", .45, coat=.3); ball((0, -.32, -.16), .27, sk, (.95, 1.1, 1.05)); cyl((0, -.05, .2), (0, -.3, -.1), .1, sk, .2); [ball((s*.2, -.24, -.24), .14, sk) for s in (-1, 1)]
    if n == "bag":
        b = M("#c9965c", .85, noise=.25, nscale=2.5, bump=.25); r = random.Random(3); box(-.98, .98, 0, 1, -1.05, 1.15, b, .1); [box(-.98+i*.196, -.98+(i+1)*.196, .02, .98, 1.08, 1.24+.05*(i % 2), b, .01) for i in range(10)]
        for s in (-1, 1): cyl((s*.38, -.03, .22), (s*.38, .02, .22), .2, hole, n=40); ball((s*.38+.04, -.04, .22), .1, M("#ffffff", .4), (1, .3, 1), 20); ball((s*.38+.06, -.075, .22), .05, hole, (1, .3, 1), 14)
        pen = M("#c22a3c", .8); [cyl((.5*math.cos(a), -.03, -.2+.42*math.sin(a)), (.5*math.cos(a+.13), -.03, -.2+.42*math.sin(a+.13)), .035, pen, n=10) for a in [math.pi*1.08+i*.11 for i in range(24)]]
    if n == "pumpkin":
        o = M("#f07a1c", .45, coat=.35); [ball((.52*math.cos(a), .5+.42*math.sin(a), 0), .62, o, (.86, .86, 1.3), 40) for a in [i*2*math.pi/10 for i in range(10)]]; cyl((0, .4, .7), (.1, .4, 1.15), .14, M("#4b7a2c", .7), .09, 10); fire = M("#ffcf4a", .5, emit=3.2)
        def tri(x, z, w, h): me = bpy.data.meshes.new("t"); me.from_pydata([(x-w, -.72, z), (x+w, -.72, z), (x, -.72, z+h)], [], [(0, 1, 2)]); me.materials.append(fire); link(bpy.data.objects.new("t", me))
        tri(-.4, .12, .22, .36); tri(.4, .12, .22, .36); tri(0, -.1, .1, .18); [tri(-.52+i*.208, -.5+.1*abs(i-2.5)/2.5, .115, .3) for i in range(6)]; [tri(-.42+i*.21, -.28+.1*abs(i-2)/2, .12, -.26) for i in range(5)]
    if n == "pig":
        k = M("#ff9ab8", .4, coat=.4); d = M("#e0648c", .5, coat=.3); ball((0, .5, 0), 1.0, k, (1.02, .6, .98), 64); cyl((0, -.05, -.22), (0, -.45, -.22), .4, k, .37, 48, .05); [ball((s*.14, -.45, -.2), .085, M("#8c2a4c", .7), (.8, .4, 1.3), 20) for s in (-1, 1)]
        for s in (-1, 1): cyl((s*.62, .3, .72), (s*.86, .1, 1.2), .3, k, .04, 24); cyl((s*.64, .16, .74), (s*.84, .02, 1.08), .17, d, .02, 20); ball((s*.4, -.12, .26), .17, M("#ffffff", .3), (1, .5, 1.15), 28); ball((s*.38, -.2, .26), .085, hole, (1, .5, 1.1), 20); ball((s*.68, -.02, -.12), .16, d, (1, .4, .8), 20)
    light("AREA", (-4, -7, 6), (0, 0, 0), 620, "#fff4e4", 3); light("AREA", (5, -5, 1), (0, 0, 0), 180, "#c9d4ff", 3)

if name in SILLY: silly(name); bpy.context.scene.render.film_transparent = True; camera((0, -14, .1), (0, 0, .1), 180); bpy.context.scene.render.image_settings.color_mode = "RGBA"; render(f"{out}/{name}.png", 560, 560, scale, spp, 0)
elif name == "hall": hall(); camera((0, -13, 3.1), (0, 0, 3.1), 29.25); render(f"{out}/hall.png", 1600, 900, scale, spp, 0)
else: wing(); bpy.context.scene.render.film_transparent = True; camera((1.9, -14, -.3), (1.9, 0, -.3), 85); bpy.context.scene.render.image_settings.color_mode = "RGBA"; render(f"{out}/wing.png", 700, 700, scale, spp, 0)
