# The rooms of the Grand Hotel and other sets for Motive, built from kit.py. A room is 6 wide, 4 deep, 3.6 high; its front is open (-y).
from kit import *
from cast import person
# quicker balls and cylinders than kit.py's: one shared mesh per shape, no operators (the hotel has thousands)
_sh = {}
def _mesh(key, v, f, flat=()):
    if key not in _sh: me = bpy.data.meshes.new("s"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [i not in flat for i in range(len(f))]); me.materials.append(None); _sh[key] = me
    return _sh[key]
def _obj(me, m, loc, scale, rot=None):
    o = link(bpy.data.objects.new("s", me)); o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m; o.location = loc; o.scale = scale
    if rot: o.rotation_euler = rot
    return o
def cyl(p, q, r, m, r2=None, n=32, b=0):
    p, q = Vector(p), Vector(q); d = q-p; r2 = r if r2 is None else r2; R = max(r, r2); a, c = round(r/R, 3), round(r2/R, 3); k = ("c", a, c, n)
    if k not in _sh: A = [i*2*math.pi/n for i in range(n)]; _mesh(k, [(a*math.cos(t), a*math.sin(t), -.5) for t in A]+[(c*math.cos(t), c*math.sin(t), .5) for t in A], [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))], (n, n+1))
    o = _obj(_sh[k], m, (p+q)/2, (R, R, d.length), d.to_track_quat("Z", "Y").to_euler())
    if b: o.data = o.data.copy(); o.data.transform(__import__("mathutils").Matrix.Diagonal((R, R, d.length, 1))); o.scale = (1, 1, 1); bev(o, b)
    return o
def ball(p, r, m, s=(1, 1, 1), n=32, rot=None):
    k = ("b", n); h = n//2
    if k not in _sh: v = [(0, 0, 1)]+[(math.sin(math.pi*j/h)*math.cos(2*math.pi*i/n), math.sin(math.pi*j/h)*math.sin(2*math.pi*i/n), math.cos(math.pi*j/h)) for j in range(1, h) for i in range(n)]+[(0, 0, -1)]; L = len(v)-1; _mesh(k, v, [(0, 1+i, 1+(i+1) % n) for i in range(n)]+[(1+(j-1)*n+i, 1+j*n+i, 1+j*n+(i+1) % n, 1+(j-1)*n+(i+1) % n) for j in range(1, h-1) for i in range(n)]+[(L, 1+(h-2)*n+(i+1) % n, 1+(h-2)*n+i) for i in range(n)])
    return _obj(_sh[k], m, p, (r*s[0], r*s[1], r*s[2]), rot)
GOLD = lambda: mat("#e0a63c", .25, 1)
_m = {}
def M(c, r=.6, **k):
    c = "#"+"".join(x*2 for x in c[1:]) if len(c) == 4 else c; q = (c, r, tuple(sorted(k.items())))
    if q not in _m: _m[q] = mat(c, r, **k)
    return _m[q]
def paper(a, b, kind="stripe", n=8):
    """wallpaper: stripes, deco fans or diamonds"""
    y, x = np.mgrid[0:512, 0:512]; s = 512//n; A, B = np.array(lin(a)), np.array(lin(b))
    if kind == "stripe": k = ((x//(s//2)) % 2).astype(float)
    elif kind == "fan":
        k = np.zeros((512, 512))
        for o in (0, 1): yy = (y+o*s//2) % s; xx = (x+o*s//2) % s-s/2; d = np.hypot(xx, s-yy); k = np.maximum(k, ((d % (s/5)) < 2.6)*(d < s*.52))
    elif kind == "tile": k = ((x % s < 3) | (y % s < 3)).astype(float)
    elif kind == "check": k = ((x//s+y//s) % 2).astype(float)
    else: k = ((np.abs((x % s)-s/2)+np.abs((y % s)-s/2)) < s*.2).astype(float)
    k = k[..., None]; return (A*(1-k)+B*k).astype(np.float32)
W0, D0, H0 = 6, 4, 3.6; TALL = [H0]
def shell(x, z, wall, floor, w=W0, d=D0, h=None, uv=2.4, dado=None):
    """back wall, sides, floor; x is the left edge, z the floor"""
    h = h or TALL[0]; box(x, x+w, d, d+.12, z, z+h, wall, 0, uv); box(x-.06, x+.06, 0, d, z, z+h, wall, 0, uv); box(x+w-.06, x+w+.06, 0, d, z, z+h, wall, 0, uv); box(x, x+w, 0, d, z-.12, z, floor, 0, 1.6); box(x, x+w, 0, d, z+h, z+h+.1, M("#e9dcc0", .8), 0)
    t = M(dado or "#4a2415", .45, coat=.4); box(x+.06, x+w-.06, d-.08, d, z, z+.28, t, .02); box(x+.06, x+w-.06, d-.1, d, z+h-.2, z+h, M("#f0e2c4", .7), .03)
def lamp(x, y, z, e=60, c="#ffc27a", r=.13, bulb=9): ball((x, y, z), r, M(c, .4, emit=bulb), n=20); l = light("POINT", (x, y-.05, z), (x, y, 0), e, c, .25); return l
def chandelier(x, y, z, s=1, e=110):
    g = GOLD(); cyl((x, y, z), (x, y, z+1.0*s), .03*s, g, n=10); torus((x, y, z), .62*s, .04*s, g); torus((x, y, z+.32*s), .36*s, .03*s, g); b = M("#ffd9a0", .4, emit=10); cr = M("#eaf4ff", .05, trans=.6)
    for i in range(8): a = i*math.pi/4; p = (x+.62*s*math.cos(a), y+.62*s*math.sin(a)); cyl((*p, z), (*p, z+.16*s), .035*s, M("#fff6e0", .6), n=10); ball((*p, z+.23*s), .06*s, b, (1, 1, 1.5), 12); cyl((*p, z), (x, y, z+.5*s), .015*s, g, n=6); ball((*p, z-.13*s), .05*s, cr, (1, 1, 1.8), 12)
    ball((x, y, z-.16*s), .11*s, cr, (1, 1, 1.5), 16); light("POINT", (x, y-.2, z-.35*s), (x, y, 0), e, "#ffca8a", .35)
def frame(x, y, z, w, h, c="#3a5a6a"): box(x-w/2, x+w/2, y-.07, y, z-h/2, z+h/2, GOLD(), .03); box(x-w/2+.09, x+w/2-.09, y-.09, y-.05, z-h/2+.09, z+h/2-.09, M(c, .6, noise=.5, nscale=2), 0)
def window(x, y, z, w=1.2, h=1.8, c="#28406e", e=.9): f = M("#f0e2c4", .6); box(x-w/2-.1, x+w/2+.1, y-.06, y, z-.1, z+h+.1, f, .02); box(x-w/2, x+w/2, y-.075, y-.05, z, z+h, M(c, .1, emit=e), 0); box(x-.03, x+.03, y-.1, y-.05, z, z+h, f, 0); box(x-w/2, x+w/2, y-.1, y-.05, z+h*.55, z+h*.55+.06, f, 0)
def curtain(x0, x1, y, z0, z1, c="#8c1426"):
    m = M(c, .75); n = max(3, int((x1-x0)/.17))
    for i in range(n): cyl((x0+(i+.5)*(x1-x0)/n, y+(i % 2)*.06, z0), (x0+(i+.5)*(x1-x0)/n, y+(i % 2)*.06, z1), (x1-x0)/n*.62, m, n=14)
def table(x, y, z, r=.6, h=.8, c="#6b3a1c", cloth=None):
    m = M(c, .35, coat=.6); cyl((x, y, z+h-.07), (x, y, z+h), r, m, b=.02); cyl((x, y, z), (x, y, z+h), .07, m); cyl((x, y, z), (x, y, z+.06), r*.5, m, b=.02)
    if cloth: cyl((x, y, z+.12), (x, y, z+h+.02), r*1.14, M(cloth, .85), r*1.03, 48)
def bottle(x, y, z, s=1, c="#1d5a34"): m = M(c, .12, coat=1); cyl((x, y, z), (x, y, z+.32*s), .085*s, m, n=20); cyl((x, y, z+.32*s), (x, y, z+.42*s), .085*s, m, .035*s, 20); cyl((x, y, z+.42*s), (x, y, z+.58*s), .035*s, m, n=16); cyl((x, y, z+.54*s), (x, y, z+.62*s), .042*s, M("#d8b04a", .4, metal=.6), n=16); cyl((x, y, z+.1*s), (x, y, z+.24*s), .088*s, M("#f0e4c4", .7), n=20)
def barrel(x, y, z, r=.62, l=1.1):
    m = M("#7a4622", .7, noise=.4, nscale=3); i = M("#2c2a2e", .4, metal=.8)
    for a, b, p, q in ((0, .5, .86, 1), (.5, 1, 1, .86)): cyl((x, y+l*a, z+r), (x, y+l*b, z+r), r*p, m, r*q, 40)
    for a, p in ((.0, .87), (.22, .96), (.76, .96), (.98, .88)): cyl((x, y+l*a, z+r), (x, y+l*a+.06, z+r), r*p+.012, i, n=40)
    cyl((x, y-.12, z+r*.55), (x, y, z+r*.55), .045, GOLD(), n=12)
def plant(x, y, z, s=1, seed=1):
    r = random.Random(seed); cyl((x, y, z), (x, y, z+.45*s), .24*s, M("#b5562e", .6), .32*s, 28); g = M("#2f8a4a", .5, coat=.3); g2 = M("#1f6b3a", .5, coat=.3)
    for i in range(11):
        a = i*2.4; L = r.uniform(.8, 1.25)*s
        for k in range(5): t = k/5; ball((x+math.cos(a)*L*(t*.85+.05), y+math.sin(a)*L*(t*.6)*.8, z+.5*s+L*(1.25*t-1.0*t*t)*1.25), .16*s*(1.15-t*.7), g if i % 2 else g2, (1.5, .5, .32), 10, (0, -(1.25-2*t), a))
def armchair(x, y, z, c="#8c1426", s=1, turn=0):
    m = M(c, .55, coat=.2)
    def go(): box(-.55, .55, -.45, .45, .15, .5, m, .1); box(-.55, .55, .25, .5, .3, 1.35, m, .14); [box(q*.62-.13, q*.62+.13, -.45, .45, .15, .78, m, .12) for q in (-1, 1)]; [cyl((a, b, 0), (a, b, .18), .05, GOLD(), n=10) for a in (-.45, .45) for b in (-.35, .35)]
    e = group(new(go), (x, y, z), (0, 0, turn)); e.scale = (s,)*3
def rug(x, y, z, a, b, c="#9c1d30"): cyl((x, y, z), (x, y, z+.02), 1, M("#e0b860", .9), n=64).scale = (a, b, .02); cyl((x, y, z+.005), (x, y, z+.028), 1, M(c, .95), n=64).scale = (a*.92, b*.9, .023)
# ---- the nine rooms (x = left edge, z = floor)
def kitchen(x, z, e=1):
    shell(x, z, texmat(paper("#f4efe2", "#7fb7b0", "tile", 10), .35), texmat(paper("#f1ead8", "#2f5c62", "check", 4), .3), dado="#2f6f72"); st = M("#23272d", .35, metal=.5); cu = M("#c96a34", .22, metal=1)
    box(x+.4, x+2.6, 2.9, 3.9, z, z+1.1, st, .05); box(x+.35, x+2.65, 2.85, 3.9, z+1.1, z+1.18, M("#8d959c", .25, metal=1), .02); [box(x+.55+i*1.03, x+1.42+i*1.03, 2.86, 2.92, z+.25, z+.85, M("#ff7a1c", .5, emit=2.2), .02) for i in (0, 1)]
    cyl((x+1.0, 3.35, z+1.18), (x+1.0, 3.35, z+1.62), .34, cu); cyl((x+1.95, 3.35, z+1.18), (x+1.95, 3.35, z+1.45), .3, cu); box(x+.6, x+2.4, 3.0, 4, z+2.4, z+2.8, st, .05); box(x+1.0, x+2.0, 3.3, 4, z+2.8, z+3.6, st, .03)
    box(x+3.0, x+5.7, 1.5, 2.6, z+.85, z+.98, M("#c89a62", .5, noise=.25, nscale=5), .03); [box(x+a, x+a+.14, b, b+.14, z, z+.86, M("#f0e4c8", .6), .02) for a in (3.12, 5.44) for b in (1.6, 2.36)]
    cyl((x+3, 3.7, z+2.75), (x+5.6, 3.7, z+2.75), .03, cu, n=10)
    for i in range(5): u = x+3.2+i*.55; cyl((u, 3.7, z+2.45), (u, 3.7, z+2.75), .012, st, n=6); cyl((u, 3.66, z+2.2), (u, 3.76, z+2.2), .16+.05*(i % 3), cu, n=32)
    lamp(x+3, 1.6, z+3.0, 130*e, "#ffd9a0")
def lobby(x, z, e=1, stairs=True):
    shell(x, z, texmat(paper("#7a1626", "#c99a48", "fan", 5), .7), texmat(paper("#efe3cd", "#241618", "check", 4), .2)); w = M("#6b3318", .3, coat=.8)
    rug(x+3, 1.5, z, 2.1, 1.0); box(x+3.6, x+5.6, 2.2, 2.9, z, z+1.15, w, .05); box(x+3.5, x+5.7, 2.1, 3.0, z+1.15, z+1.25, M("#2b1712", .15, coat=1), .03); [box(x+3.75+i*.6, x+4.2+i*.6, 2.17, 2.22, z+.2, z+.95, GOLD(), .02) for i in range(3)]
    cyl((x+4.2, 2.4, z+1.25), (x+4.2, 2.4, z+1.29), .16, GOLD()); ball((x+4.2, 2.4, z+1.29), .13, GOLD(), (1, 1, .8)); box(x+3.7, x+5.5, 3.85, 4, z+1.5, z+2.9, w, .03)
    for i in range(6):
        for j in range(4): cyl((x+3.88+i*.29, 3.8, z+1.72+j*.32), (x+3.88+i*.29, 3.8, z+1.88+j*.32), .035, GOLD(), n=8)
    if stairs:
        for i in range(7): box(x+.1+i*.0, x+2.5-i*.3, 2.6, 3.95, z+i*.24, z+(i+1)*.24, w, .02); box(x+.1, x+2.52-i*.3, 2.9, 3.7, z+(i+1)*.24, z+(i+1)*.24+.02, M("#a31a30", .9), 0)
    chandelier(x+3, 1.8, z+2.55, .95, 150*e)
def cellar(x, z, e=1):
    shell(x, z, texmat(_brick("#6d5a50", "#3a302c"), .9, bump=.6), M("#54463e", .9, noise=.4, nscale=2), dado="#3a2a22")
    [barrel(x+a, 2.5, z+b) for a, b in ((.85, 0), (2.15, 0), (1.5, 1.08))]; w = M("#5a321a", .7)
    box(x+3.2, x+5.8, 3.4, 4, z, z+2.7, w, .03); r = random.Random(4)
    for i in range(7):
        for j in range(7): u, v = x+3.42+i*.36, z+.25+j*.35; cyl((u, 3.36, v), (u, 3.44, v), .15, M("#160d0a", .9), n=16); r.random() < .75 and cyl((u, 3.2, v), (u, 3.5, v), .085, M(r.choice(("#1d5a34", "#5a1426", "#2b3a1c")), .15, coat=1), n=14)
    lamp(x+3, 1.8, z+2.8, 90*e, "#ffb060")
def _brick(c, m, seed=3, rows=14):
    r = np.random.RandomState(seed); a = np.zeros((512, 512, 3), np.float32)+np.array(lin(m)); h = 512//rows; w = h*2; c = np.array(lin(c))
    for i in range(rows):
        for j in range(-1, 512//w+1): q = j*w+(w//2 if i % 2 else 0); a[i*h+3:(i+1)*h-1, max(0, q+3):max(0, q+w-1)] = c*(.6+.7*r.rand())
    return a
def cards(x, z, e=1):
    shell(x, z, texmat(paper("#1d4a3a", "#2c6a50", "stripe", 8), .8), M("#7a4622", .35, coat=.5, noise=.3, nscale=4)); rug(x+3, 1.6, z, 1.9, .95, "#23563f"); table(x+3, 1.7, z, 1.0, .82); cyl((x+3, 1.7, z+.82), (x+3, 1.7, z+.84), .92, M("#1f7a4c", .95), n=64)
    for i, (a, b) in enumerate(((2.6, 1.5), (2.8, 1.35), (3.3, 1.5), (3.0, 1.9), (3.5, 1.8))): box(x+a-.09, x+a+.09, b-.13, b+.13, z+.845, z+.855, M("#fbf6ea", .5), 0, rot=(0, 0, i*.9))
    for i, c in enumerate(("#d6303a", "#2f6bd0", "#1c1c22", "#e0a63c")): cyl((x+2.5+i*.32, 2.1, z+.84), (x+2.5+i*.32, 2.1, z+1.0+.06*(i % 3)), .1, M(c, .4), n=24)
    armchair(x+1.2, 1.9, z, "#7a1c2a", 1, .5); armchair(x+4.8, 1.9, z, "#7a1c2a", 1, -.5); frame(x+1.5, 4, z+2.3, 1.2, .9, "#4a3a5a"); frame(x+4.5, 4, z+2.3, 1.2, .9, "#3a5a4a"); box(x+2.5, x+3.5, 3.4, 4, z, z+1.4, M("#e9dcc6", .4, noise=.15), .05); box(x+2.72, x+3.28, 3.36, 3.5, z+.1, z+.9, M("#ff6a1a", .5, emit=3), 0)
    lamp(x+3, 1.7, z+2.55, 120*e, "#ffc880"); cyl((x+3, 1.7, z+2.55), (x+3, 1.7, z+2.95), .55, M("#1f6a45", .4, coat=.7), .12, 40)
def bar(x, z, e=1):
    shell(x, z, texmat(paper("#1c2350", "#c99a48", "fan", 5), .6), texmat(paper("#20253f", "#c9b27a", "check", 4), .2), dado="#c99a48"); d = M("#17162c", .2, coat=1); g = GOLD()
    box(x+1.0, x+5.0, 2.2, 2.8, z, z+1.1, d, .06); box(x+.9, x+5.1, 2.05, 2.9, z+1.1, z+1.2, g, .03); [box(x+1.2+i*.5, x+1.25+i*.5, 2.15, 2.22, z+.12, z+1.0, g, 0) for i in range(8)]
    box(x+1.3, x+4.7, 3.75, 4, z+1.3, z+3.1, M("#ffd9a0", .4, emit=.75), .05); r = random.Random(3)
    for j in range(3):
        box(x+1.3, x+4.7, 3.5, 3.9, z+1.35+j*.6, z+1.4+j*.6, g, 0)
        for i in range(11): bottle(x+1.5+i*.3, 3.68, z+1.4+j*.6, .72+.12*r.random(), r.choice(("#1d6a3c", "#a3301c", "#c98a1c", "#2a4a9a", "#7a1c4a")))
    for i in range(4): u = x+1.6+i*.95; cyl((u, 1.4, z), (u, 1.4, z+.75), .05, g, n=12); cyl((u, 1.4, z+.75), (u, 1.4, z+.88), .26, M("#a31a30", .4, coat=.5), b=.04)
    lamp(x+1.2, 1.9, z+2.9, 60*e); lamp(x+4.8, 1.9, z+2.9, 60*e)
def bath(x, z, e=1):
    shell(x, z, texmat(paper("#2aa39a", "#e8f4ec", "tile", 10), .25), texmat(paper("#e6f2ea", "#1f7f7c", "diamond", 5), .2), dado="#e0a63c"); w = M("#f4f1e8", .25, coat=.8)
    box(x+.8, x+5.2, 1.4, 3.3, z, z+.55, w, .1); box(x+1.05, x+4.95, 1.62, 3.1, z+.5, z+.56, M("#58d3d8", .05, emit=.5, coat=1), .02)
    for u in (.5, 5.5): cyl((x+u, 3.4, z), (x+u, 3.4, z+3.4), .2, w); box(x+u-.3, x+u+.3, 3.1, 3.7, z+3.2, z+3.4, GOLD(), .03)
    window(x+3, 4, z+1.5, 1.6, 1.5); [smoke((x+a, 2.2, z+1.3), (1.1, .8, .9), 1.1, "#ffffff", 1.6, i) for i, a in enumerate((2.0, 4.1))]; lamp(x+1.6, 3.7, z+2.6, 60*e, "#ffe0b0"); lamp(x+4.4, 3.7, z+2.6, 60*e, "#ffe0b0")
def pent(x, z, e=1):
    shell(x, z, texmat(paper("#5a2f6e", "#d8a65a", "diamond", 9), .7), M("#8a5428", .3, coat=.6, noise=.3, nscale=4)); rug(x+3, 1.4, z, 2.0, .9, "#d8b8c8"); au = GOLD(); wh = M("#fbf4ec", .85)
    box(x+1.6, x+4.4, 1.9, 3.9, z+.2, z+.75, wh, .16); box(x+1.55, x+4.45, 1.85, 3.0, z+.45, z+.85, M("#b3203c", .7), .14); [box(x+a, x+a+1.05, 3.1, 3.7, z+.75, z+1.05, wh, .13) for a in (1.8, 3.15)]; box(x+1.4, x+4.6, 3.8, 3.98, z+.2, z+2.0, au, .1); box(x+1.6, x+4.4, 3.74, 3.86, z+.9, z+1.85, M("#b3203c", .7), .08)
    window(x+.85, 4, z+1.2); window(x+5.15, 4, z+1.2); curtain(x+.12, x+.45, 3.75, z+.1, z+3.3, "#c9a24a"); curtain(x+5.55, x+5.88, 3.75, z+.1, z+3.3, "#c9a24a"); chandelier(x+3, 1.8, z+2.55, .8, 130*e)
def film(x, z, e=1):
    shell(x, z, M("#3a0f1c", .9), M("#4a1420", .95)); box(x+1.2, x+4.8, 3.86, 3.96, z+1.0, z+3.1, M("#e8eefc", .6, emit=1.7), 0); curtain(x+.12, x+1.15, 3.7, z+.05, z+3.4); curtain(x+4.85, x+5.88, 3.7, z+.05, z+3.4); curtain(x+.12, x+5.88, 3.6, z+3.0, z+3.5)
    for j, y in enumerate((1.3, 2.4)):
        for i in range(5): u = x+1.0+i+.0*j; box(u-.4, u+.4, y, y+.16, z+.3, z+1.0, M("#b3203c", .7), .08); box(u-.4, u+.4, y-.5, y, z+.3, z+.45, M("#8a1428", .7), .05)
    light("AREA", (x+3, 3.4, z+2.1), (x+3, 0, z+.6), 110*e, "#cfdcff", 3, 1.6); lamp(x+.6, 1, z+2.6, 22*e); lamp(x+5.4, 1, z+2.6, 22*e)
def roof(x, z, e=1):
    """an open terrace with a glasshouse feel: tiled floor, palms, fountain, strings of lights"""
    box(x, x+W0, 0, D0, z-.12, z, texmat(paper("#d8c8a8", "#8a5a42", "check", 4), .5), 0, 1.6); w = M("#f0e4cc", .5)
    for i in range(13): u = x+.2+i*.466; cyl((u, 3.9, z), (u, 3.9, z+.75), .07, w, n=12)
    box(x, x+W0, 3.78, 4.02, z+.75, z+.88, w, .03); plant(x+.9, 2.6, z, 1.5, 1); plant(x+5.1, 2.6, z, 1.5, 2); cyl((x+3, 2.4, z), (x+3, 2.4, z+.4), .95, w, b=.05); cyl((x+3, 2.4, z+.38), (x+3, 2.4, z+.42), .82, M("#58c8e0", .05, emit=.4), n=48); cyl((x+3, 2.4, z+.3), (x+3, 2.4, z+1.1), .12, w); cyl((x+3, 2.4, z+1.05), (x+3, 2.4, z+1.2), .2, w, .45); ball((x+3, 2.4, z+1.35), .16, GOLD())
    for i in range(17): t = i/16; ball((x+t*W0, 1.2, z+3.1-math.sin(t*math.pi*2 % math.pi)*.5), .065, M("#ffb860", .4, emit=4), n=28)
    light("POINT", (x+1.6, 1.2, z+2.4), (0, 0, 0), 70*e, "#ffc27a", .5); light("POINT", (x+4.4, 1.2, z+2.4), (0, 0, 0), 70*e, "#ffc27a", .5)
def salmon(x, y, z, s=1, rot=(0, 0, 0), ice=True):
    def go():
        b = M("#e8765a", .2, coat=1, metal=.2); g = M("#aebfca", .15, metal=.7, coat=1); ball((0, 0, 0), 1, g, (1.0, .22, .32)); ball((0, 0, -.05), 1, b, (.92, .225, .24)); [ball((.62, q*.16, .08), .06, M("#fff", .3), n=14) for q in (-1, 1)]; [ball((.65, q*.2, .08), .032, M("#111", .2), n=12) for q in (-1, 1)]
        for q in (-1, 1): cyl((-.9, 0, 0), (-1.35, 0, q*.32), .06, g, .2, 16)
        cyl((0, 0, .25), (-.2, 0, .5), .22, g, .02, 12)
        if ice: [ball((a, q*.12, c), .07, M("#e8f8ff", .05, trans=.6), n=8) for a, q, c in ((-.3, 1, .22), (.2, -1, .28), (.45, 1, .2), (-.6, -1, .1))]
    e = group(new(go), (x, y, z), rot); e.scale = (s,)*3; return e
