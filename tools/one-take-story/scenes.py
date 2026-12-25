# python scenes.py <name> <scale%> <samples> <outdir>    names: stunt1 stunt2 stuntp train1 train2 trainp live1 live2 livep reel1 reel2 reelp
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
PH = name.endswith("p"); W, H = (780, 1688) if PH else (1600, 900); reset(); P = {}; EXPO = 0
GOLD = lambda: mat("#e0a63c", .25, 1)

def windows(wall, lit, seed, n=8, frac=.45, tall=.6):
    r = np.random.RandomState(seed); s = 512//n; a = np.zeros((512, 512, 3), np.float32) + np.array(lin(wall)); e = np.zeros_like(a); w = np.array(lin(wall))
    a *= (.9+.1*r.rand(512, 512, 1))
    for i in range(n):
        for j in range(n):
            y0, x0 = i*s+int(s*(1-tall)/2), j*s+int(s*.24); y1, x1 = y0+int(s*tall), x0+int(s*.52); on = r.rand() < frac; c = np.array(lin(lit[r.randint(len(lit))]))*(.5+.5*r.rand())
            a[y0-3:y1+3, x0-3:x1+3] = w*.5; a[y0:y1, x0:x1] = c*.5 if on else np.array(lin("#1b2740")); a[(y0+y1)//2-1:(y0+y1)//2+1, x0:x1] = w*.4
            if on: e[y0:y1, x0:x1] = c; e[(y0+y1)//2-1:(y0+y1)//2+1, x0:x1] = 0
    return a, e
def brick(c, mortar, seed=1, rows=16):
    r = np.random.RandomState(seed); a = np.zeros((512, 512, 3), np.float32)+np.array(lin(mortar)); h = 512//rows; w = h*2; c = np.array(lin(c))
    for i in range(rows):
        for j in range(-1, 512//w+1):
            x = j*w+(w//2 if i % 2 else 0); v = c*(.7+.6*r.rand()); a[i*h+2:(i+1)*h-1, max(0, x+2):max(0, x+w-1)] = v
    return a

# ============ 1. The Stunt Double: rooftops at sunset ============
def building(x0, x1, z, y0=-3.2, y1=6, c="#8a4a35", seed=1, trim="#d8c2a0"):
    b = texmat(brick(c, "#5b3a30", seed), .85, bump=.4); t = mat(trim, .7, noise=.2, nscale=1); roof = mat("#4b4a52", .9, noise=.35, nscale=1.4, bump=.2)
    box(x0, x1, y0, y1, z-26, z-.45, b, .02, 4.2); box(x0+.1, x1-.1, y0+.1, y1-.1, z-.5, z-.02, roof, 0)
    for a in ((x0-.18, x1+.18, y0-.18, y0+.3), (x0-.18, x1+.18, y1-.3, y1+.18)): box(*a, z-.75, z+.12, t, .05)
    for a in ((x0-.18, x0+.3, y0, y1), (x1-.3, x1+.18, y0, y1)): box(*a, z-.75, z+.12, t, .05)
    r = random.Random(seed); g = mat("#12233f", .1, 0, coat=1); w = mat("#ffc670", .4, emit=3.2)
    for i in range(int((x1-x0)/2.3)):
        for k in range(6): x = x0+1.2+i*2.3; zz = z-3.1-k*3.1; box(x-.12, x+1.22, y0-.12, y0+.1, zz-.14, zz, t, .02); box(x-.12, x+1.22, y0-.1, y0+.1, zz+1.7, zz+1.88, t, .02); box(x, x+1.1, y0-.04, y0+.1, zz, zz+1.7, w if r.random() < .4 else g, 0); box(x, x+1.1, y0-.08, y0+.1, zz+.82, zz+.89, t, 0); box(x+.52, x+.58, y0-.08, y0+.1, zz, zz+1.7, t, 0)
def stripes(a="#ffd21e", b="#17171c", n=8):
    y, x = np.mgrid[0:256, 0:256]; k = (((x+y)*n//256) % 2)[..., None]; return np.where(k, np.array(lin(a)), np.array(lin(b))).astype(np.float32)
def tower(x, y, z, s=1):
    wd = mat("#7a4a2a", .8, noise=.45, nscale=3); d = mat("#3a2a24", .8)
    for i in range(20): a = i*math.pi/10; cyl((x+1.25*s*math.cos(a), y+1.25*s*math.sin(a), z+2.2*s), (x+1.25*s*math.cos(a), y+1.25*s*math.sin(a), z+4.9*s), .215*s, wd, n=10)
    cyl((x, y, z+4.85*s), (x, y, z+6.1*s), 1.62*s, d, .05, 40)
    for q in (2.5, 3.5, 4.5): torus((x, y, z+q*s), 1.46*s, .035*s, d)
    for a in (.8, 2.35, 3.9, 5.5): cyl((x+1.15*s*math.cos(a), y+1.15*s*math.sin(a), z), (x+1.0*s*math.cos(a), y+1.0*s*math.sin(a), z+2.3*s), .1*s, d, n=12)
    for a, b in ((.8, 2.35), (2.35, 3.9), (3.9, 5.5), (5.5, .8)): cyl((x+1.1*s*math.cos(a), y+1.1*s*math.sin(a), z+.3*s), (x+1.0*s*math.cos(b), y+1.0*s*math.sin(b), z+2*s), .04*s, d, n=8)
def crane(x, y, z, s=1, face=-1):
    k = mat("#24262e", .35, .6); r = mat("#d3212c", .35, coat=.6); base = box(x-.9*s, x+.9*s, y-.6*s, y+.6*s, z+.25*s, z+.6*s, k, .06)
    for a in (-.65, .65):
        for b in (-.6, .6): cyl((x+a*s, y+b*s-.1, z+.25*s), (x+a*s, y+b*s+.1, z+.25*s), .25*s, k)
    cyl((x, y, z+.5*s), (x, y, z+2.4*s), .14*s, k); A, B = (x-1.5*s*face, y, z+1.9*s), (x+4.0*s*face, y, z+3.9*s)
    for o in (-.16, .16): cyl((A[0], y, A[2]+o*s), (B[0], y, B[2]+o*s), .05*s, r, n=12)
    for i in range(12): t = i/12; u = (i+1)/12; p = lambda t, o: (A[0]+(B[0]-A[0])*t, y, A[2]+(B[2]-A[2])*t+o*s); cyl(p(t, -.16), p(u, .16), .025*s, r, n=8)
    box(A[0]-.4*s, A[0]+.4*s, y-.3*s, y+.3*s, A[2]-.4*s, A[2]+.4*s, k, .05); moviecam(B[0], y, B[2]-.65*s, s*.85, face)
def moviecam(x, y, z, s=1, face=1):
    k = mat("#1c1d24", .35, .3, coat=.4); g = mat("#5a5f6c", .3, .9); f = face
    box(*sorted((x-.7*s*f, x+.45*s*f)), y-.28*s, y+.28*s, z-.35*s, z+.3*s, k, .06*s)
    for dx in (-.42, .32): cyl((x+dx*s*f, y-.13*s, z+.72*s), (x+dx*s*f, y+.13*s, z+.72*s), .42*s, k, b=.03*s); cyl((x+dx*s*f, y-.15*s, z+.72*s), (x+dx*s*f, y+.15*s, z+.72*s), .13*s, g)
    cyl((x+.45*s*f, y, z), (x+.85*s*f, y, z), .2*s, k, .24*s); cyl((x+.8*s*f, y, z), (x+1.1*s*f, y, z), .27*s, g, .33*s); cyl((x+1.08*s*f, y, z), (x+1.11*s*f, y, z), .27*s, mat("#1a3a7a", .05, 0, coat=1)); ball((x-.6*s*f, y-.3*s, z+.12*s), .05*s, mat("#ff2a20", emit=14))
def city(y=60, seed=3, x=90, z=-20, hmax=25):
    """three rows of towers; each row further back sinks deeper into the sunset haze"""
    r = random.Random(seed); box(-400, 400, 8, 400, -27, -26.5, mat("#3a2348", .9), 0)
    for lay in range(3):
        ms = []
        for i in range(4):
            a, e = windows((("#6a3f6e", "#7c4668", "#54407e", "#874c62"), ("#8d4f7c", "#a05672", "#735094", "#a65e6c"), ("#c0688a", "#cf7480", "#a566a0", "#d47f7c"))[lay][i], ("#ffd38a", "#ffb35c", "#ffe9b8", "#a8d4ff"), i+seed+lay*5, 8, .36)
            haze = np.array(lin(("#4a2a62", "#8a4274", "#d0647a")[lay])); k = (.35, .55, .8)[lay]; ms.append(texmat(a, .8, 1, np.where(e.sum(2, keepdims=True) > 0, e*(2.1-lay*.5), a*.25+haze*k*.55)))
        q = -x
        while q < x:
            w = r.uniform(5, 11); h = r.uniform(.35, 1)*hmax*(1+.3*lay); m = r.choice(ms); box(q, q+w, y+lay*22, y+lay*22+w, z-8, z+h, m, 0, 14)
            if r.random() < .5: box(q+w*.2, q+w*.8, y+lay*22+1, y+lay*22+w-1, z+h, z+h+r.uniform(1.5, 4), m, 0, 14)
            if r.random() < .35: cyl((q+w/2, y+lay*22+w/2, z+h), (q+w/2, y+lay*22+w/2, z+h+r.uniform(5, 9)), .1, mat("#5a3058"), n=6)
            q += w+r.uniform(-.5, 1.5)
def heli(x, y, z, s=1, rot=0):
    def go():
        b = mat("#e8402c", .25, coat=1); g = mat("#12203a", .05, 0, coat=1); k = mat("#22242c", .4, .5); w = mat("#f4ead6", .3, coat=1)
        ball((0, 0, 0), 1, b, (1.5, .85, .92)); ball((.62, 0, .1), .88, g, (1.08, .88, .86)); cyl((-1, 0, .25), (-4.6, 0, .75), .34, b, .13); ball((-1.0, 0, .3), .6, b, (1.5, .9, .8)); box(-4.9, -4.3, -.05, .05, .5, 1.75, w, .04, rot=(0, -.3, 0)); cyl((-4.55, -.18, .9), (-4.55, -.2, .9), .62, mat("#d8dce6", .5, alpha=.35))
        cyl((0, 0, .8), (0, 0, 1.35), .09, k); cyl((0, 0, 1.34), (0, 0, 1.36), 4.3, mat("#c8cede", .5, alpha=.2), n=64); box(-4.3, 4.3, -.12, .12, 1.36, 1.4, k, 0, rot=(0, 0, .5))
        for q in (-.7, .7): cyl((-1.3, q, -1.25), (1.4, q, -1.25), .055, k); [cyl((u, q*.7, -.6), (u, q, -1.25), .04, k) for u in (-.6, .7)]
        ball((1.35, 0, -.5), .13, mat("#fff2cf", emit=20))
    e = group(new(go), (x, y, z), (0, .12, rot)); e.scale = (s, s, s)
def stunt():
    global EXPO
    sky([(0, "#ffb14e"), (.06, "#ff8b4a"), (.16, "#f0587a"), (.34, "#8a45a8"), (.7, "#3a2f86"), (1, "#241f5c")], .8)
    light("SUN", (40, 60, 16), (0, 0, 0), 3.2, "#ffb070", 2); light("SUN", (-20, -40, 30), (0, 0, 0), 2.6, "#ffd9c4", 8); light("AREA", (4, -26, 16), (4, 0, -2), 6500, "#ffe2c8", 22, 10)
    building(-24, -3.6, 0, seed=2); building(4.2, 26, -1.2, c="#7b5a72", seed=5, trim="#e0c8b8"); city()
    st = texmat(stripes(), .5); box(-3.95, -3.35, -3.4, 6.1, .02, .2, st, .02, 1.6); box(4.0, 4.6, -3.4, 6.1, -1.18, -1.0, st, .02, 1.6)
    k = mat("#3b3d48", .4, .4); o = box(-7.4, -4.0, -1.3, 1.3, .55, .72, mat("#d9a066", .7, noise=.25, nscale=4), .02, rot=(0, -.27, 0))
    for x, h in ((-4.3, .95), (-5.6, .55)): [cyl((x, y, 0), (x, y, h), .06, k) for y in (-1.1, 1.1)]
    X = mat("#ffd21e", .6, emit=.25); [box(7.2, 9.8, -.17, .17, -1.21, -1.17, X, 0, rot=(0, 0, a)) for a in (.7, -.7)]
    # the airbag far below
    b1, b2 = mat("#1f6fe5", .45, coat=.3), mat("#ffc21e", .45, coat=.3); box(-2.9, 3.5, -2.6, 3.4, -10.5, -8.3, b1, .5); [box(-2.95, 3.55, -2.65, 3.45, z, z+.25, b2, .1) for z in (-10, -9.0)]
    for q in (-1, 1): box(.3-.3, .3+.3, -1.8, 2.6, -8.32, -8.27, b2, 0, rot=(0, 0, q*.8))
    ac = mat("#aeb2bc", .5, .3); [(box(x, x+1.7, 3.2, 4.8, z, z+1.2, ac, .06), cyl((x+.85, 4, z+1.2), (x+.85, 4, z+1.3), .6, k)) for x, z in ((-12.5, 0), (17, -1.2))]
    tower(13.2, 3.4, -1.2, 1.15); box(-17.5, -14.6, 2.6, 5.4, 0, 3, texmat(brick("#8a4a35", "#5b3a30", 8), .85), .03, 4); box(-16.7, -15.5, 2.55, 2.62, 0, 2.1, mat("#2f5d5a", .5), .02); ball((-16.1, 2.4, 2.5), .16, mat("#ffd79a", emit=25))
    for x, z in ((-10.6, 0), (11.3, -1.2)): # film lights
        for a in (0, 2.1, 4.2): cyl((x, .6+0, z+1.3), (x+.8*math.cos(a), .6+.8*math.sin(a), z), .035, k, n=8)
        cyl((x, .6, z+1.2), (x, .6, z+2.6), .045, k, n=8); d = 1 if x < 0 else -1; box(x-.35, x+.35, .2, 1, z+2.45, z+3.2, mat("#1c1d24", .4), .06, rot=(0, .35*d, 0)); cyl((x+.36*d, .6, z+2.75), (x+.42*d, .6, z+2.73), .34, mat("#fff1cf", emit=22))
    return k
if name.startswith("stunt"):
    stunt()
    if name == "stunt1":
        crane(16.6, -.8, -1.2, 1.15, -1); camera((.3, -31, 4.2), (.3, 0, 2.55), 42); P = dict(me=(-5.0, 0, 1.0), x=(8.5, 0, -1.2), gapL=(-3.4, -3.2, 0), gapR=(4.2, -3.2, -1.2), lens=(11.6, 0, 3))
    if name == "stunt2":
        building(30.5, 52, -.4, c="#56708a", seed=9, trim="#cfd8e0"); box(26.0, 26.4, -3.4, 6.1, -1.18, -1.0, texmat(stripes(), .5), .02, 1.6); heli(27.2, 1.5, 7.2, .95, 3.4)
        cyl((27.2, 1.5, 6.2), (27.2, 1.5, 3.9), .03, mat("#17171c"), n=6); torus((28.4, 0, 1.2), 1.75, .13, mat("#24262e", .4, .6), (0, math.pi/2, .85)); light("POINT", (27.6, -1.4, 1.6), (0, 0, 0), 900, "#ff8a30", .8); camera((20.2, -31, 4.6), (20.2, 0, 2.55), 42); P = dict(ring=(28.4, 0, 1.2), me=(19.5, 0, -1.2), edge=(26, -3.2, -1.2), heli=(27.2, 1.5, 7.2))
    if PH: camera((.4, -34, 13), (.4, 0, -1.4), 34); P = dict(me=(-4.7, 0, 1.0), x=(6.2, 0, -1.2))

# ============ 2. The Runaway Train: a desert canyon with the bridge out ============
def wheel(x, y, z, r, m, g):
    cyl((x, y-.09, z), (x, y+.09, z), r, m, n=40, b=.02); cyl((x, y-.13, z), (x, y-.09, z), r*.8, g, n=40); cyl((x, y-.17, z), (x, y-.12, z), r*.68, m, n=40); [box(x-.04, x+.04, y-.2, y-.15, z-r*.75, z+r*.75, g, 0, rot=(0, i*math.pi/4, 0)) for i in range(4)]; cyl((x, y-.26, z), (x, y-.15, z), r*.2, g)
def carriage(x, c, L=6.2, lit=True):
    b = mat(c, .28, coat=.8); cr = mat("#f4e2bd", .4, coat=.4); k = mat("#1e1d22", .5, .5); g = GOLD(); w = mat("#ffcf7e", .3, emit=3.0); x0, x1 = x-L/2, x+L/2
    box(x0, x1, -1.25, 1.25, 1.0, 2.05, b, .06); box(x0, x1, -1.2, 1.2, 2.05, 3.0, cr, .03); box(x0-.05, x1+.05, -1.28, 1.28, 2.0, 2.08, g, .02); box(x0, x1, -1.25, 1.25, 2.95, 3.12, b, .04)
    for i in range(5): u = x0+.5+i*(L-1)/5+.05; box(u, u+.8, -1.24, -1.18, 2.18, 2.84, w, .02); box(u-.05, u+.85, -1.23, -1.17, 2.12, 2.18, g, .01)
    r = cyl((x0-.15, 0, 3.0), (x1+.15, 0, 3.0), 1.38, mat("#3a3640", .55, .2, noise=.25), n=64); r.scale = (.42, 1, 1); box(x0, x1, -.45, .45, 3.42, 3.62, mat("#4a4550", .6), .05)
    box(x0+.1, x1-.1, -.9, .9, .72, 1.0, k, .03)
    for q in (x0+.95, x0+1.95, x1-1.95, x1-.95): wheel(q, -.85, .45, .45, k, g); wheel(q, .85, .45, .45, k, g)
    cyl((x1, 0, .85), (x1+.6, 0, .85), .08, k)
def engine(x):
    b = mat("#b3202b", .22, coat=1); k = mat("#1d1c22", .35, .7); g = GOLD(); n = mat("#17243f", .3, coat=.8)
    cyl((x-1.4, 0, 2.05), (x+3.7, 0, 2.05), 1.02, n, n=64); cyl((x+3.7, 0, 2.05), (x+4.15, 0, 2.05), 1.08, k, n=64, b=.05); cyl((x+4.15, 0, 2.05), (x+4.24, 0, 2.05), .5, g, n=48, b=.02)
    for q in (-.8, .5, 1.8, 3.1): cyl((x+q, 0, 2.05), (x+q+.1, 0, 2.05), 1.05, g, n=64)
    cyl((x+3.1, 0, 2.9), (x+3.1, 0, 3.9), .28, k); cyl((x+3.1, 0, 3.9), (x+3.1, 0, 4.45), .3, k, .56); cyl((x+3.1, 0, 4.42), (x+3.1, 0, 4.5), .58, g)
    for q, r in ((1.7, .36), (.3, .3)): cyl((x+q, 0, 2.9), (x+q, 0, 3.35), r, g); ball((x+q, 0, 3.35), r, g)
    box(x-3.6, x-1.3, -1.25, 1.25, 1.05, 2.4, b, .06); [box(x-3.5+a, x-3.35+a, y, y+.12, 2.3, 3.5, b, .02) for a in (0, 1.0, 2.0) for y in (-1.22, 1.1)]; box(x-3.6, x-1.3, 1.0, 1.1, 1.05, 3.5, b, 0); box(x-3.95, x-1.0, -1.5, 1.5, 3.45, 3.62, k, .06); box(x-3.65, x-1.25, -1.28, 1.28, 2.36, 2.44, g, .02); box(x-1.5, x-1.35, -1.0, 1.0, 1.4, 2.6, mat("#ff8a2a", emit=2), 0)
    box(x-3.6, x+4.2, -.95, .95, .8, 1.1, b, .04); cyl((x+4.5, 0, 3.2), (x+4.1, 0, 3.2), .32, g); cyl((x+4.5, 0, 3.2), (x+4.53, 0, 3.2), .28, mat("#fff3cf", emit=30))
    for q in (-.9, .75, 2.4): wheel(x+q, -.95, .8, .8, k, mat("#d8303a", .3, coat=.6)); wheel(x+q, .95, .8, .8, k, g)
    box(x-1.2, x+2.7, -1.24, -1.17, .72, .88, mat("#cdd2dc", .2, 1), .02); cyl((x+2.6, -1.15, .95), (x+4.0, -1.15, .95), .26, k); wheel(x+3.8, -.85, .4, .4, k, g)
    for i in range(7): cyl((x+5.3, 0, .15), (x+4.2, (i-3)*.36, 1.1 if i in (0, 6) else 1.0), .06, b, n=10)
    light("SPOT", (x+4.7, 0, 3.2), (x+22, 0, .5), 5200, "#ffe2a4", .2, spot=32)
def track(x0, x1, z=0):
    s = mat("#5a3a28", .85, noise=.4, nscale=3); r = mat("#c4c8d0", .25, 1); x = x0
    while x < x1: box(x, x+.32, -1.6, 1.6, z-.2, z-.06, s, .02); x += .72
    for y in (-.85, .85): box(x0, x1, y-.06, y+.06, z-.06, z+.03, r, 0)
def trestle(x0, x1, zb=-26, step=3.4):
    s = mat("#7c4c2e", .8, noise=.45, nscale=2.5); x = x0+.6
    for y in (-1.2, 0, 1.2): box(x0, x1, y-.16, y+.16, -.62, -.2, s, .03)
    while x < x1:
        for q, q2 in ((-1.3, -4.6), (-.5, -1.7), (.5, 1.7), (1.3, 4.6)): cyl((x, q, -.5), (x, q2, zb), .2, s, n=10)
        for i in range(5): z = -.5+(zb*.95)*i/5; w = 1.4+3.2*i/5; w2 = 1.4+3.2*(i+1)/5; z2 = -.5+(zb*.95)*(i+1)/5; box(x-.12, x+.12, -w-.2, w+.2, z-.15, z+.1, s, .02); cyl((x+.12, -w, z), (x+.12, w2, z2), .1, s, n=8); cyl((x+.12, w, z), (x+.12, -w2, z2), .1, s, n=8)
        if x+step < x1:
            for i in range(4): z = -.5+(zb*.95)*i/5; z2 = -.5+(zb*.95)*(i+1)/5; w = 1.4+3.2*i/5; w2 = 1.4+3.2*(i+1)/5; cyl((x, -w, z), (x+step, -w2, z2), .1, s, n=8); box(x, x+step, -w2-.1, -w2+.1, z2-.1, z2+.1, s, 0)
        x += step
def strata():
    """red canyon rock in bands"""
    m = mat("#c85a34", .9, bump=.7, nscale=.9); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = .12; n.inputs["Detail"].default_value = 5; s = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], n.inputs["Vector"]); nt.links.new(g.outputs["Position"], s.inputs[0])
    q = nt.nodes.new("ShaderNodeMath"); q.operation = "MULTIPLY_ADD"; nt.links.new(n.outputs[0], q.inputs[0]); q.inputs[1].default_value = 5; nt.links.new(s.outputs[2], q.inputs[2]); w = nt.nodes.new("ShaderNodeMath"); w.operation = "MULTIPLY"; w.inputs[1].default_value = .11; nt.links.new(q.outputs[0], w.inputs[0]); f = nt.nodes.new("ShaderNodeMath"); f.operation = "FRACT"; nt.links.new(w.outputs[0], f.inputs[0])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; [e.new(.5) for _ in range(4)]
    for k, (p, c) in zip(e, [(0, "#c4502c"), (.2, "#e07a42"), (.36, "#a83d28"), (.55, "#eb9a5c"), (.72, "#c95a33"), (1, "#c4502c")]): k.position = p; k.color = (*lin(c), 1)
    nt.links.new(f.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"]); return m
def cliff(x0, x1, y0, y1, top, st, seed, zb=-40):
    r = random.Random(seed); bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (top+zb)/2)); o = bpy.context.object; o.scale = (x1-x0, y1-y0, top-zb); bpy.ops.object.transform_apply(location=False, rotation=False); o.data.materials.append(st)
    b = o.modifiers.new("r", "REMESH"); b.mode = "VOXEL"; b.use_smooth_shade = True; b.voxel_size = .4 if x1-x0 > 25 else .35; t = bpy.data.textures.new("t%d" % seed, "VORONOI"); t.noise_scale = 5; d = o.modifiers.new("d", "DISPLACE"); d.texture = t; d.texture_coords = "GLOBAL"; d.strength = 2.4; d.mid_level = .75; t2 = bpy.data.textures.new("u%d" % seed, "CLOUDS"); t2.noise_scale = 1.6; d2 = o.modifiers.new("e", "DISPLACE"); d2.texture = t2; d2.texture_coords = "GLOBAL"; d2.strength = .8; bpy.ops.object.shade_smooth(); return o
def cactus(x, y, z, s=1):
    g = mat("#4f8a4a", .6, noise=.25, nscale=6); f = lambda a, b, r: (cyl(a, b, r, g, n=14), ball(b, r, g, n=14), ball(a, r, g, n=14)); f((x, y, z), (x, y, z+2.6*s), .3*s)
    f((x, y, z+1.1*s), (x+.8*s, y, z+1.1*s), .18*s); f((x+.8*s, y, z+1.1*s), (x+.8*s, y, z+2*s), .18*s); f((x, y, z+1.5*s), (x-.7*s, y, z+1.5*s), .16*s); f((x-.7*s, y, z+1.5*s), (x-.7*s, y, z+2.2*s), .16*s)
CARS = ["#1f8a8a", "#d98a1c", "#6a3fae", "#2f6fd0", "#3a9a52"]
if name.startswith("train"):
    sky([(0, "#ffe2b0"), (.05, "#ffd9a8"), (.13, "#a9dcd8"), (.3, "#4fb3cf"), (.7, "#2b7fb8"), (1, "#1f5f9a")], 1.1)
    light("SUN", (-30, -32, 20), (0, 0, 0), 4.6, "#ffd9a8", 1.2); st = strata()
    far = lambda *a: [cliff(*q) for q in a]
    far((-70, -38, 62, 80, 9, st, 1), (-30, -18, 70, 82, 13, st, 2), (-4, 14, 78, 92, 6, st, 3), (24, 34, 66, 78, 15, st, 4), (40, 74, 60, 80, 8, st, 5)); box(-300, 300, 40, 400, -41, -12, st, 0)
    if name == "train1":
        cliff(-60, 34, -6, 16, -.5, st, 6); track(-40, 40); engine(12.6); xs = [5.0, -2.0, -9.0, -16.0]; [carriage(x, c) for x, c in zip(xs, CARS)]
        for i in range(5): smoke((14.6-i*3.3, .3, 5.5+i*.75), (1.1+i*.62, 1.1+i*.45, .8+i*.38), 2.2, "#ffffff", 1.6, i, .22, "#fff0e2")
        for x, y, s in ((-13, 6, 1.4), (1, 8, 1.1), (18, 5.5, 1.5), (-20, 5, 1.2)): cactus(x, y, -.6, s)
        camera((2.4, -36, 8.2), (2.4, 0, 6.2), 40); P = {f"c{i}": (x, 0, 3.62) for i, x in enumerate(xs)}; P["eng"] = (10.1, 0, 3.62)
    else:
        cliff(-60, -9 if not PH else -3, -6, 16, -.5, st, 6); cliff(17.5 if not PH else 10, 60, -6, 16, -.5, st, 7); track(-40, 6.2 if not PH else 3); trestle(-9, 6.0) if not PH else trestle(-3, 3); track(15.5 if not PH else 9, 60); trestle(14.8 if not PH else 8.6, 18 if not PH else 10); s = mat("#7c4c2e", .8, noise=.45, nscale=2.5)
        rr = random.Random(4)
        for i in range(16): x = (7+rr.random()*7) if not PH else 3+rr.random()*5; z = -1.5-rr.random()*11; box(x, x+rr.uniform(.8, 2.6), rr.uniform(-1.5, 1), rr.uniform(1, 1.3), z, z+.24, s, .02, rot=(rr.uniform(-1, 1), rr.uniform(-1.4, 1.4), rr.uniform(-1, 1)))
        water = mat("#2aa0b0", .08, coat=1, bump=.35, nscale=1.4); box(-60, 60, -40, 60, -24, -23.5, water, 0)
        if PH: carriage(-3.6, CARS[0]); engine(-10.6+0) if False else None; P = dict(c0=(-3.6, 0, 3.62)); camera((1.5, -40, 11), (1.5, 0, -.2), 34)
        else:
            engine(-1.6); carriage(-9.2, CARS[0]); carriage(-16.2, CARS[1]); e = group(new(carriage, 0, CARS[3]), (-27, 0, 0)) if False else None
            for i in range(6): smoke((1.0-i*3.4, .3, 5.5+i*.8), (1.1+i*.66, 1.1+i*.45, .8+i*.4), 2.2, "#ffffff", 1.6, i, .22, "#fff0e2")
            camera((3.0, -36, 8.3), (3.0, 0, 2.6), 36); P = dict(eng=(-4.1, 0, 3.62), c0=(-9.2, 0, 3.62), c1=(-16.2, 0, 3.62), gap=(10.8, 0, 0))

# ============ 3. Live at Eight: a TV studio with trapdoors ============
PC = ["#1f6fe5", "#e0262f", "#8a3fd1", "#e98a15"]
if name.startswith("live"):
    sky([(0, "#1a0d44"), (1, "#0b0620")], .3); box(-60, 60, 16, 16.4, 0, 40, mat("#3a1f80", .8, noise=.3), 0) if not PH else None; [light("AREA", (x, 13.9, .6), (x, 16, 9), 900, c, 5, 1) for x, c in ((-16, "#4f6cff"), (-6, "#c03cff"), (6, "#c03cff"), (16, "#4f6cff"))]; fl = mat("#1a1038", .12, .2, coat=1); box(-60, 60, -40, 30, -.4, 0, fl, 0)
    neon = lambda c, e=7: mat(c, .4, emit=e); k = mat("#15131f", .35, .5); X = [-7.2, -2.4, 2.4, 7.2]
    if PH: X = [-30, 0, 30, 60]
    # stage: a wide low dais, the big screen's frame, side panels of light
    if not PH:
        cyl((0, 5, 0), (0, 5, .5), 14.5, mat("#26164e", .2, .1, coat=1), n=128, b=.05); torus((0, 5, .5), 14.5, .07, neon("#ff4fa0", 9)); torus((0, 5, .03), 15.1, .05, neon("#4fd8ff", 7))
        box(-8.6, 8.6, 13, 13.6, 3.6, 13.0, mat("#0d0a1c", .3), .1); [box(*q, neon("#ffb52e", 8), .05) for q in ((-8.9, 8.9, 12.8, 13.1, 13.0, 13.25), (-8.9, 8.9, 12.8, 13.1, 3.35, 3.6), (-8.9, -8.65, 12.8, 13.1, 3.35, 13.25), (8.65, 8.9, 12.8, 13.1, 3.35, 13.25))]
        for i in range(7):
            for q in (-1, 1): x = q*(11+i*1.75); c = ("#ff3d8b", "#b13cff", "#5a5cff", "#22b8ff")[i % 4]; box(x-.32, x+.32, 13-i*1.15, 13.4-i*1.15, 0, 13.6-i*.5, mat("#171030", .3, coat=.5), .05); box(x-.1, x+.1, 12.88-i*1.15, 13-i*1.15, .8, 12.9-i*.5, neon(c, 5), .03)
    else: box(-9, 9, 8, 8.4, 0, 22, mat("#1c1140", .4), 0); [box(x-.14, x+.14, 7.8, 8, 0, 22, neon(c, 4.5), 0) for x, c in ((-5, "#ff3d8b"), (-2.6, "#b13cff"), (2.6, "#5a5cff"), (5, "#22b8ff"))]
    drop = 1 if name == "live2" else None
    for i, x in enumerate(X):
        z = .5 if not PH else 0; c = PC[i] if not PH else PC[0]; cyl((x, 0, z-.3), (x, 0, z+.35), 1.62, mat("#2b1a58", .25, .2, coat=1), n=96, b=.05) if i != drop else None; 
        if i == drop:
            for a in range(48): t = a*math.pi/24; box(x+1.62*math.cos(t)-.12, x+1.62*math.cos(t)+.12, 1.62*math.sin(t)-.12, 1.62*math.sin(t)+.12, z-.3, z+.35, mat("#2b1a58", .25, .2, coat=1), .01, rot=(0, 0, t))
            cyl((x, 0, z-.02), (x, 0, z+.355), 1.5, neon("#ff5a1e", 7), n=96); [box(x+q*1.52-.05, x+q*1.52+.05, -.75, .75, z+.35, z+1.6, k, .03, rot=(0, q*.35, 0)) for q in (-1, 1)]; light("AREA", (x, 0, z+.5), (x, 0, 9), 900, "#ff7a30", 2)
        else: torus((x, 0, z+.36), 1.5, .07, neon(c, 11)); box(x-1.38, x-.02, -.02, .02, z+.345, z+.36, k, 0); cyl((x, 0, z+.34), (x, 0, z+.36), 1.38, mat("#3a2a6a", .3, .5), n=64); box(x-.02, x+.02, -1.36, 1.36, z+.355, z+.37, k, 0); [cyl((x+q*.5, 0, z+.35), (x+q*.5, 0, z+.38), .07, GOLD(), n=16) for q in (-1, 1)]
        light("SPOT", (x*.8, -9, 13), (x, 0, 1), 5200 if i != drop else 1500, "#fff0d8", .3, spot=16); P[f"p{i}"] = (x, 0, z+.37)
        # visible beams
        m = bpy.data.materials.new("beam"); m.use_nodes = True; nt = m.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"]); em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = (*lin(c), 1); em.inputs[1].default_value = .5; tr = nt.nodes.new("ShaderNodeBsdfTransparent"); ad = nt.nodes.new("ShaderNodeMixShader"); ad.inputs[0].default_value = .13; nt.links.new(tr.outputs[0], ad.inputs[1]); nt.links.new(em.outputs[0], ad.inputs[2]); nt.links.new(ad.outputs[0], nt.nodes["Material Output"].inputs[0])
        cyl((x, 0, z+.4), (x*.9, 6, 16), 1.45, m, .3, 64)
    light("AREA", (0, -14, 14), (0, 3, 0), 1700, "#b08cff", 18, 6); light("AREA", (0, 11, 12), (0, 0, 0), 1300, "#ff6ab8", 14, 3)
    # truss with lamps
    if not PH:
        for y in (3.4, 4.2): cyl((-16, y, 14.6), (16, y, 14.6), .08, k)
        for i in range(17): x = -14.4+i*1.8; cyl((x, 3.4, 14.6), (x+.9, 4.2, 14.6), .05, k); (i % 2 == 0) and (cyl((x, 3.6, 14.4), (x, 3.0, 13.5), .3, k, .36), cyl((x, 3.0, 13.5), (x, 2.97, 13.46), .3, neon(("#ffe9c2", "#ff8ad0", "#9fc4ff")[i//2 % 3], 14)))
        # cameras and the heads of the crowd
        P["cam"] = (12.6, -5, 3); moviecam(12.4, -5.4, 2.6, 1.5, -1); cyl((12.6, -5.4, 0), (12.6, -5.4, 2.2), .22, k); cyl((12.6, -5.4, 0), (12.6, -5.4, .3), 1, k, .7); moviecam(-12.6, -5.4, 2.6, 1.5, 1); cyl((-12.8, -5.4, 0), (-12.8, -5.4, 2.2), .22, k); cyl((-12.8, -5.4, 0), (-12.8, -5.4, .3), 1, k, .7)
        camera((0, -29, 7.2), (0, 3, 5.6), 38); P.update(sTL=(-8.6, 13, 13), sBR=(8.6, 13, 3.6))
    else: camera((0, -24, 7.5), (0, 0, 4.4), 40)

# ============ 4. The Last Reel: a broke film studio ============
def reelprop(x, y, z, r, full, rot):
    s = mat("#b9bec9", .22, 1); f = mat("#2a1a14", .25, coat=.6)
    def go():
        for q in (-.3, .3):
            bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r, depth=.07, location=(0, q, 0), rotation=(math.pi/2, 0, 0)); o = bpy.context.object; o.data.materials.append(s)
            for i in range(5): a = i*2*math.pi/5+.3; bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r*.25, depth=.3, location=(r*.6*math.cos(a), q, r*.6*math.sin(a)), rotation=(math.pi/2, 0, 0)); c = bpy.context.object; b = o.modifiers.new("h", "BOOLEAN"); b.object = c; b.solver = "EXACT"; c.hide_render = True; c.hide_viewport = True
            torus((0, q, 0), r, .06, s, (math.pi/2, 0, 0))
        cyl((0, -.27, 0), (0, .27, 0), r*full, f, n=96); cyl((0, -.42, 0), (0, .42, 0), r*.14, s, n=48)
    return group(new(go), (x, y, z), rot)
def bulbs(pts, c="#ffd98a", r=.13, e=16): m = mat(c, emit=e); [ball(p, r, m, n=12) for p in pts]
if name.startswith("reel"):
    wood = mat("#5a3a26", .35, noise=.35, nscale=1.2, coat=.3); k = mat("#1b1c23", .35, .5)
    if name in ("reel1", "reelp"):
        sky([(0, "#5a4668"), (1, "#3a3460")], .9); [box(-40+i*1.1, -38.93+i*1.1, -30, 24, -.3, 0, wood, .015) for i in range(74)]
        [light("AREA", (x, 20, 1), (x, 23, 12), 700, "#7f9cff", 6, 1) for x in (-26, -13, 17, 28)]; wl = mat("#4d5a80", .9, noise=.2); box(-40, 40, 23, 23.5, 0, 26, wl, 0); [box(x, x+.25, 22.6, 23, 0, 26, k, 0) for x in range(-36, 40, 6)]
        # the set: painted desert-moon backdrop, cardboard rocket
        y, x = np.mgrid[0:600, 0:1200]; t = y/600; a = np.array(lin("#18306e"))*(1-t[..., None])+np.array(lin("#e2587a"))*t[..., None]; rr = np.random.RandomState(3)
        for _ in range(170): sx, sy = rr.randint(1200), rr.randint(380); s_ = rr.randint(1, 4); a[max(0, sy-s_):sy+s_, max(0, sx-s_):sx+s_] = (1, .95, .75)
        d = np.hypot(x-900, y-190); a[d < 120] = lin("#ffe2a0"); [a.__setitem__(np.hypot(x-900-u, y-190-v) < q, lin("#eec27c")) for u, v, q in ((-40, -30, 26), (30, 30, 34), (45, -50, 14), (-30, 50, 15))]
        for q, c, h, f, ph in ((430, "#7a3f8a", 60, .012, 0), (500, "#4a2a70", 45, .02, 2)): a[y > q+h*np.sin(x*f+ph)*np.cos(x*f*.43)] = lin(c)
        L, Rr = (-8.5, 12.5) if not PH else (-7, 7); box(L, Rr, 12, 12.15, .1, 10.4, texmat(a.astype(np.float32), .8), 0, 1); o = bpy.data.objects[-1]
        me = [q for q in bpy.data.objects if q.type == "MESH" and q.location.y > 12 and q.location.y < 12.2][0].data
        for p in me.polygons:
            for li in p.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; me.uv_layers[0].data[li].uv = (v.x/(Rr-L)+.5, v.z/10.3+.5)
        fr = mat("#c08a55", .7, noise=.3, nscale=3); [box(q-.2, q+.2, 12.15, 12.5, 0, 10.6, fr, .02) for q in (L, Rr)]; box(L-.2, Rr+.2, 11.95, 12.5, 10.3, 10.65, fr, .02)
        def rocket():
            w = mat("#f1ead9", .3, coat=.7); r_ = mat("#e0262f", .3, coat=.8); cyl((0, 0, 1.2), (0, 0, 4.4), 1, w, n=64); cyl((0, 0, 4.4), (0, 0, 6.4), 1, r_, .06, 64); cyl((0, 0, .5), (0, 0, 1.2), .7, r_, 1, 64); torus((0, -.93, 3.4), .42, .1, GOLD(), (math.pi/2, 0, 0)); cyl((0, -.98, 3.4), (0, -.9, 3.4), .4, mat("#7fd4ff", .1, emit=1.5)); [box(q*1.0-.08+q*.35, q*1.0+.08+q*.35, -.06, .06, .2, 2.4, r_, .03, rot=(0, q*-.3, 0)) for q in (-1, 1)]; cyl((0, 0, 2.2), (0, 0, 2.35), 1.02, r_, n=64)
        rx = 9.2 if not PH else 3.2; group(new(rocket), (rx, 8.5, .1), (0, .06, 0)); [rock((rx+q, 7.4+u, 0), (v, v*.8, v*.55), mat("#8a5a9a", .9, noise=.3), i, .3, 4) for i, (q, u, v) in enumerate(((-3.2, 0, 1.0), (2.4, -.6, .8), (-2, -1, .5)))]
        light("SPOT", (-10, -8, 13), (4, 8, 2), 9000, "#ffe3b8", .5, spot=50); light("SPOT", (14, -6, 12), (3, 6, 1), 6000, "#ffd0a0", .5, spot=48); light("AREA", (0, -18, 12), (0, 4, 2), 6500, "#ffdcb4", 14, 6); light("AREA", (0, 6, 15), (0, 11, 4), 900, "#a8b8ff", 12, 2)
        if not PH:
            reelprop(-10.8, 3.0, 3.2, 2.7, .42, (0, 0, .28)); box(-12.4, -9.2, 2.2, 3.9, 0, .5, k, .08); cyl((-10.8, 3.7, .4), (-10.8, 3.7, 3.2), .14, k)
            moviecam(12.6, -2.0, 3.3, 1.7, -1); [cyl((12.8, -2, 2.6), (12.8+1.6*math.cos(q), -2+1.6*math.sin(q), 0), .08, k) for q in (.5, 2.6, 4.7)]
            red = mat("#c4252f", .6); cw = mat("#d8a466", .5, noise=.2, nscale=5)
            def chair(): [cyl((q, u, 0), (-q, u, 1.35), .055, cw) for q in (-.65, .65) for u in (-.5, .5)]; box(-.7, .7, -.55, .55, 1.33, 1.42, red, .03); [cyl((q, .5, 1.3), (q, .5, 2.8), .055, cw) for q in (-.68, .68)]; box(-.75, .75, .46, .54, 2.1, 2.75, red, .03); [box(q-.09, q+.09, -.6, .6, 1.85, 1.95, cw, .02) for q in (-.68, .68)]; [cyl((q, -.5, 1.3), (q, -.5, 1.9), .055, cw) for q in (-.68, .68)]
            e = group(new(chair), (-7.2, -1.2, 0), (0, 0, .45)); e.scale = (1.15,)*3
            for x_, d in ((-13.6, 1), (15.2, -1)): cyl((x_, 6, 0), (x_, 6, 8.6), .09, k); cyl((x_, 6, 8.6), (x_+1.0*d, 5.2, 8.0), .7, k, .95, b=.05); cyl((x_+1.0*d, 5.2, 8.0), (x_+1.05*d, 5.16, 7.96), .85, mat("#fff0c8", emit=14))
            camera((0, -26, 6), (0, 3, 4.6), 36); P = {f"a{i}": (x_, 4.5, 0) for i, x_ in enumerate((-3.6, -.6, 2.4, 5.2))}; P["chair"] = (-7.2, -1.2, 1.6); P["reel"] = (-10.8, 3, 3.2)
        else: reelprop(-3.4, 2, 2.5, 2.1, .42, (0, 0, .2)); camera((0, -26, 7), (0, 3, 6.8), 40); P = dict(a0=(.6, 3, 0), reel=(-3.4, 2, 2.5))
    else: # premiere night outside the picture house
        sky([(0, "#4a2a72"), (.3, "#1e1a52"), (1, "#0c0c30")], .55); box(-60, 60, -40, 5.8, -.3, 0, mat("#23243c", .22, coat=1, noise=.3), 0); box(-2.2, 2.2, -40, 6, 0, .03, mat("#b01525", .75), 0)
        b = texmat(brick("#7c3a4a", "#3c1e30", 4), .85, bump=.4); box(-22, 22, 6, 16, 0, 22, b, 0, 4); cr = mat("#f3dcb0", .4, coat=.4); red = mat("#c01a2c", .3, coat=.8); g = GOLD()
        for q in (-9.6, 9.6): box(q-.6, q+.6, 5.2, 6.1, 0, 16, cr, .08); [box(q-.75, q+.75, 5.1, 6.1, z, z+.2, g, .03) for z in (.1, 5, 10, 15.8)]
        box(-9, 9, 2.0, 6, 5.0, 7.6, red, .1); box(-8.6, 8.6, 1.92, 2.05, 5.35, 7.25, mat("#fff1d0", .5, emit=2.1), .03); bulbs([(-8.8+i*.55, 1.95, z) for i in range(33) for z in (5.17, 7.43)]); bulbs([(-8.8+i*.8, 2.5+j*.9, 4.96) for i in range(23) for j in range(4)], r=.1, e=12)
        box(-3.6, 3.6, 4.6, 6.1, 7.6, 15.6, red, .15); box(-3.1, 3.1, 4.5, 4.7, 8.1, 15.1, mat("#1a1330", .5), .04); bulbs([(q, 4.5, 7.95+i*.5) for q in (-3.35, 3.35) for i in range(15)]+[(-3.1+i*.5, 4.5, 15.35) for i in range(13)])
        for q in (-6.4, 6.4): box(q-1.5, q+1.5, 5.7, 6.1, .6, 4.4, g, .06); box(q-1.3, q+1.3, 5.62, 5.8, .8, 4.2, mat("#ffdf9a", emit=1.3), 0)
        dr = mat("#5a1420", .3, coat=.6); [(box(q, q+1.7, 5.7, 6.1, 0, 4.4, g, .04), box(q+.2, q+1.5, 5.6, 5.8, .3, 4.1, mat("#ffcf86", emit=2.2), 0), box(q+.8, q+.9, 5.55, 5.7, .3, 4.1, g, 0)) for q in (-3.6, -1.8, .1, 1.9)]
        for q in (-3.0, 3.0): [(cyl((q, y, 0), (q, y, 1.3), .07, g), ball((q, y, 1.36), .13, g), cyl((q, y, 0), (q, y, .08), .32, g)) for y in (-14, -10, -6, -2)]; [cyl((q, y+i*.5, 1.15-.45*math.sin(math.pi*i/8)), (q, y+(i+1)*.5, 1.15-.45*math.sin(math.pi*(i+1)/8)), .06, mat("#a01022", .6), n=10) for y in (-14, -10, -6) for i in range(8)]
        for q, tx in ((-15, -26), (15, 24), (-18, -8), (18, 9)): m = mat("#dfe4ff", emit=.35, alpha=.05); cyl((q, 18, 0), (tx, 60, 60), .8, m, 5, 48)
        light("AREA", (0, 0, 4.6), (0, 0, 0), 1500, "#ffd08a", 15, 5); light("AREA", (0, -16, 14), (0, 5, 9), 7000, "#c8b0ff", 22, 8); [light("AREA", (x, 3.5, 7.8), (x*1.1, 6, 15), 700, "#ff9a5a", 5, .6) for x in (-14, -6.5, 6.5, 14)]; light("SPOT", (0, -9, 3), (0, 5, 12), 1800, "#fff0d0", .5, spot=45)
        camera((0, -27, 4.6), (0, 4, 7.1), 34); P = dict(mTL=(-8.6, 1.9, 7.25), mBR=(8.6, 1.9, 5.35), oTL=(-3.1, 4.48, 15.1), oBR=(3.1, 4.48, 8.1)); P.update({f"a{i}": (x, y, 0) for i, (x, y) in enumerate(((-1.1, -9), (1.2, -7.5), (-5.2, -6), (5.2, -6)))})
if P is not None: render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
