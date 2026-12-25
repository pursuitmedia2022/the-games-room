# python worlds.py <name> <scale%> <samples> <outdir> [ride]    Timeline "Stuck in the Past".
# The game itself: tunnel (the TV), ride (the cut-out everyone rides), tunnelp (the phone), lever0..4 (the phone's console and lever). Then pack.py.
# Concept pictures: past1 (question), past2 + a ride (the race home), past3 (home), pastp (phone)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
GAME = name in ("tunnel", "ride", "tunnelp", "vortex", "swirl") or name.startswith("lever"); PH = name.endswith("p") and not GAME; W, H = (780, 1688) if PH else (1600, 900); reset(); P = {}; EXPO = 0; CUT = False
G, N = (name, "") if GAME else (name[:-1], name[-1]); cos, sin, pi = math.cos, math.sin, math.pi
gold = mat("#e0a63c", .24, 1); brass = mat("#c98f3a", .32, 1); steel = mat("#aab6bc", .3, 1); dark = mat("#15161c", .45)
XS = [-7.35+i*2.1 for i in range(8)]                     # where eight players stand
def lathe(prof, m, n=96, loc=(0, 0, 0)):
    v = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("l", me)); o.location = loc; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .6
    for p in me.polygons: p.use_smooth = True
    return o
def ground(f, x0, x1, y0, y1, m, nx=120, ny=90):
    V = [(x0+(x1-x0)*i/nx, y0+(y1-y0)*j/ny) for j in range(ny+1) for i in range(nx+1)]; me = bpy.data.meshes.new("g"); me.from_pydata([(x, y, f(x, y)) for x, y in V], [], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new("g", me))
def cable(pts, r, m):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(q, "co", (*p, 1)) for q, p in zip(s.points, pts)]; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def bulbs(p, q, n, sag, c="#ffd98a", r=.09, e=14):
    p, q = Vector(p), Vector(q); L = [p.lerp(q, i/n)-Vector((0, 0, sag*4*(i/n)*(1-i/n))) for i in range(n+1)]; cable(L, .02, dark); m = mat(c, emit=e)
    for a in L[1:-1]: ball(a-Vector((0, 0, r)), r, m, n=12)
def dup(o, loc, rot=None, s=None):
    k = link(bpy.data.objects.new("d", o.data)); k.location = loc
    if rot: k.rotation_euler = rot
    if s: k.scale = s if hasattr(s, "__len__") else (s, s, s)
    return k
def tex(fn, w=256, h=256): y, x = np.mgrid[0:h, 0:w]; return fn(x/w, y/h).astype(np.float32)
col = lambda c: np.array(lin(c), np.float32)
def words(t, loc, size, m, rot=(pi/2, 0, 0), ex=.03):
    c = bpy.data.curves.new("t", "FONT"); c.body = t; c.size = size; c.extrude = ex; c.align_x = "CENTER"; c.align_y = "CENTER"; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = loc; o.rotation_euler = rot; return o
def tvcam(z=4.9, to=2.95, lens=34): camera((0, -19, z), (0, 0, to), lens)
def vortex(cx=0, cz=3.2):
    cs = ["#3a0f8a", "#5a14a8", "#a01a98", "#e02a6a", "#f0702a", "#ffb84a"]
    for i in range(46): t = i/45; y = 4+t*95; r = 13.5-t*4; k = min(5, int((1-t)*1.2+t*5.6)); torus((cx+sin(t*5)*t*7, y, cz+cos(t*4)*t*3), r*(1-t*.55), .10+.34*(i % 3 == 0)+.1*t, mat(cs[k], emit=.35+t*2.6), rot=(pi/2, 0, 0))
    for i in range(90): a = R.uniform(0, 2*pi); r = R.uniform(8, 12); y = R.uniform(4, 50); cyl((cx+r*cos(a), y, cz+r*sin(a)), (cx+r*.96*cos(a+.12), y+R.uniform(3, 9), cz+r*.96*sin(a+.12)), .035, mat(R.choice(cs[2:]), emit=2.5), n=6)
    for i in range(7): torus((cx, 3-i*.6, cz), 14.6+i*1.7, .1+.3*(i % 3 == 0), mat(cs[0], emit=.35), rot=(pi/2, 0, 0))
    ball((cx-6.6, 110, cz-2), 12, mat("#ffe0a0", emit=4))
def clock(p, r, rot, h=(.6, 2.1)):
    def go():
        lathe([(0, 0), (r, 0), (r, .16), (0, .16)], mat("#fff4dc", .5)); torus((0, 0, .14), r, r*.1, brass)
        for i in range(12): a = i*pi/6; k = r*.8; box(-.03*r, .03*r, -.1*r, .1*r, 0, .05, dark, 0).matrix_world = __import__("mathutils").Matrix.Translation((k*sin(a), k*cos(a), .18)) @ __import__("mathutils").Matrix.Rotation(-a, 4, "Z")
        for a, l, w in ((h[0], .5, .05), (h[1], .72, .035)): cyl((0, 0, .22), (l*r*sin(a), l*r*cos(a), .22), w*r, dark)
    group(new(go), p, rot)
EXPO = 0
red = mat("#d1452b", .75, noise=.25, nscale=3, bump=.05); red2 = mat("#e2583a", .75, noise=.2, nscale=3, bump=.05); jet = mat("#8fe6ff", emit=9)
def armchair(loc, s=1, rot=(0, 0, 0)):
    """one seat of Tock's old couch, about 2 wide, with a jet; loc is the front of the cushion, where the player sits"""
    def go():
        box(-.98, .98, -1.0, 1.3, -.75, -.2, red, .14); box(-.98, .98, .75, 1.5, -.6, 2.35, red, .28); box(-.68, .68, -1.1, .9, -.28, .18, red2, .15); box(-.7, .7, .45, 1.0, .1, 2.15, red2, .22); ball((0, .44, 1.45), .07, brass, n=12)
        for q in (-1, 1): box(q*.9-.22, q*.9+.22, -1.1, 1.3, -.7, .55, red, .14); cyl((q*.9, -1.15, .62), (q*.9, 1.35, .62), .27, red); cyl((q*.9, -1.19, .62), (q*.9, -1.1, .62), .19, brass, b=.02); cyl((q*.8, -.8, -1.0), (q*.8, -.8, -.7), .1, dark, .13)
        cyl((-.62, .1, -.95), (.62, .1, -.95), .24, brass, b=.05); lathe([(.17, 0), (.36, -.38), (.32, -.38), (.14, 0)], brass, loc=(0, .1, -1.1)); cyl((0, .1, -1.4), (0, .1, -2.45), .28, jet, .02)
        cyl((-.98, -.4, .8), (-1.2, -.4, 1.7), .045, steel); ball((-1.21, -.4, 1.78), .15, mat("#ffcf3a", .2, coat=1), n=16)
    group(new(go), (loc[0], loc[1]+.95*s, loc[2]-.2*s), rot).scale = (s, s, s)
CAM = Vector((0, -19, 4.9)); AIM = Vector((0, 0, 2.9))
def at(px, py, d):
    """the point that lands on pixel px, py of the 1600 x 900 picture, d away along the lens axis"""
    f = (AIM-CAM).normalized(); r = f.cross(Vector((0, 0, 1))).normalized(); u = r.cross(f); k = d*36/34/1600; return CAM+f*d+r*(px-800)*k-u*(py-450)*k
def inn(px, py, d): return at(800+(px-800)*.86, 425+(py-425)*.86, d/.86)   # pulled in from the edges, so the screen has room to breathe
def lamps():
    light("AREA", (0, -10, 9), (0, 0, 0), 2300, "#ffe6d0", 12, 4); light("AREA", (0, 9, 3), (0, 0, 1), 900, "#ff9ad0", 14, 6)
sky([(0, "#2a0f5a"), (1, "#14062e")], .7)
if N == "1":
    vortex(0, 3.2); [clock(p, r, ro) for p, r, ro in (((-9.6, 5, 5.4), .9, (1.2, .2, .3)), ((9.9, 6, 5.2), 1.0, (1.7, -.3, .2)))]
    for i, x in enumerate(XS): p = (x*.88, -.9, [.75, 1.1, .65, .95, 1.15, .7, 1.05, .8][i]); armchair(p, .7, (0, R.uniform(-.05, .05), -x*.02)); P[f"p{i}"] = p
    lamps(); tvcam(4.9, 2.9)
# the road home: 13 stops curling into the light, as pixels and distance
ROAD = [(135, 610, 18), (325, 655, 18), (515, 640, 18.4), (705, 655, 18.8), (895, 635, 19.3), (1085, 645, 19.8), (1270, 612, 20.6), (1445, 590, 21.4), (1490, 340, 28), (1330, 285, 29), (1165, 268, 30), (1005, 262, 31.5), (800, 300, 60)]
AT = [6, 11, 4, 1, 10, 8, 7, 3]                          # which stop each player has reached
# ---- things to ride: python worlds.py race-<ride>2 ... ; each is about 2 wide, built round (0, 0, 0). RIDE gives the chip's middle and size, and where the name goes
RIDE = {"chair": ((0, -1, .86), 1.32, -.0), "watch": ((0, -.2, .95), 1.4, -.55), "pod": ((0, -.2, .95), 1.32, -.3), "cart": ((0, -.2, .98), 1.36, -.25), "tub": ((0, -.2, .98), 1.36, -.2), "cuckoo": ((0, -.5, .75), 1.25, -.78), "cog": ((0, -.3, .78), 1.5, -.95)}
def rim(o): return __import__("mathutils").Matrix.Translation(o) @ __import__("mathutils").Matrix.Rotation(pi/2, 4, "X")
def fire(z, r=.28, y=.1): lathe([(r*.6, 0), (r*1.3, -.38), (r*1.15, -.38), (r*.5, 0)], brass, loc=(0, y, z)); cyl((0, y, z-.3), (0, y, z-1.35), r, jet, .02)
def ride(kind):
    enamel = mat("#fbf6ea", .18, coat=1); cream = mat("#fff4dc", .5); teal = mat("#17808a", .35, coat=.8); rubber = mat("#1a1b22", .5); wood = mat("#7a4322", .55, coat=.3, noise=.35, nscale=3); wood2 = mat("#4a2413", .55, coat=.3, noise=.3, nscale=3)
    if kind == "watch":
        lathe([(0, -.3), (1.05, -.26), (1.3, 0), (1.3, .12), (1.2, .2), (1.1, .16), (0, .16)], gold).matrix_world = rim((0, 0, .95)); lathe([(0, .17), (1.12, .17)], cream).matrix_world = rim((0, 0, .95)); torus((0, -.16, .95), 1.22, .09, gold, (pi/2, 0, 0))
        for i in range(12): t = i*pi/6; k = .93; x = box(-.035, .035, -.11, .11, 0, .04, dark, 0); x.matrix_world = __import__("mathutils").Matrix.Translation((k*sin(t), -.2, .95+k*cos(t))) @ __import__("mathutils").Matrix.Rotation(t, 4, "Y") @ __import__("mathutils").Matrix.Rotation(pi/2, 4, "X")
        cyl((0, 0, 2.2), (0, 0, 2.5), .14, gold, b=.03); cyl((0, 0, 2.45), (0, 0, 2.62), .22, brass, b=.04); torus((0, 0, 2.85), .3, .055, gold, (pi/2, 0, 0))
    if kind == "pod":
        lathe([(0, -.95), (.55, -.85), (.95, -.5), (1.12, 0), (1.14, .42), (1.02, .42), (.98, 0), (0, -.6)], brass); torus((0, 0, .42), 1.1, .09, gold); torus((0, 0, -.12), 1.12, .06, gold)
        g = mat("#dff4ff", .05, alpha=.13); lathe([(1.06, .45), (1.1, 1.0), (.98, 1.6), (.7, 2.1), (.35, 2.36), (0, 2.42)], g, loc=(0, .25, 0)); torus((0, .25, 1.75), .92, .025, gold); cyl((0, .25, 2.42), (0, .25, 2.75), .04, steel); ball((0, .25, 2.82), .11, mat("#ff4a3a", emit=5))
        for i in range(14): t = i*2*pi/14; ball((1.12*cos(t), 1.12*sin(t), .15), .05, gold, n=10)
        for q in (-1, 1): box(q*1.12-.22, q*1.12+.22, -.06, .06, -1.0, -.05, red, .05, rot=(0, -q*.45, 0))
        fire(-.9, .3, 0)
    if kind == "cart":
        me = bpy.data.meshes.new("c"); v = [(x*w, y*d, z) for z, w, d in ((-.55, .82, .6), (.5, 1.12, .8)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; me.from_pydata(v, [], [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); me.materials.append(teal); o = link(bpy.data.objects.new("c", me)); m = o.modifiers.new("s", "SOLIDIFY"); m.thickness = .09; bev(o, .03)
        for y in (-.84, .84): cyl((-1.17, y, .5), (1.17, y, .5), .07, brass)
        for x in (-1.16, 1.16): cyl((x, -.84, .5), (x, .84, .5), .07, brass)
        for x in (-.62, .62): cyl((x, -.68, -.5), (x*1.32, -.87, .46), .05, brass)
        box(-.95, .95, -.62, .62, -.7, -.52, dark, .04)
        for x in (-.55, .55):
            for y in (-.62, .62): cyl((x, y-.07, -.82), (x, y+.07, -.82), .27, steel, b=.03); cyl((x, y-.11, -.82), (x, y+.11, -.82), .09, brass)
    if kind == "tub":
        o = lathe([(0, -.55), (.62, -.5), (.88, -.25), (.98, .15), (1.02, .45), (1.1, .5), (1.08, .55), (.95, .5), (.9, .1), (0, -.35)], enamel); o.scale = (1.14, .85, 1); o = torus((0, 0, .5), 1.06, .07, enamel); o.scale = (1.14, .85, 1)
        for x, y in ((-.7, -.5), (.7, -.5), (-.7, .5), (.7, .5)): cyl((x*.9, y*.9, -.42), (x*1.1, y*1.1, -.78), .09, gold, .05); ball((x*1.12, y*1.12, -.8), .1, gold, n=14)
        for x in (.95, 1.2): cyl((x, .55, .5), (x, .55, 1.05), .05, gold); cyl((x-.12, .55, 1.08), (x+.12, .55, 1.08), .04, gold)
        cyl((1.08, .55, .95), (.85, .2, .92), .055, gold); foam = mat("#ffffff", .25, coat=1)
        for i in range(46): t = R.uniform(0, 2*pi); k = R.uniform(.55, 1.02); r = R.uniform(.09, .2); ball((1.1*k*cos(t), .8*k*sin(t), .5+R.uniform(0, .1)), r, foam, n=14)
        fire(-.5, .27, 0)
    if kind == "cuckoo":
        box(-.92, .92, -.45, .5, -.5, 1.75, wood, .06); box(-1.02, 1.02, -.6, .55, -.62, -.42, wood2, .05)
        me = bpy.data.meshes.new("gable"); me.from_pydata([(-.92, -.44, 1.74), (.92, -.44, 1.74), (0, -.44, 2.6), (-.92, .5, 1.74), (.92, .5, 1.74), (0, .5, 2.6)], [], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)]); me.materials.append(wood); link(bpy.data.objects.new("gable", me))
        for q in (-1, 1): box(q*.62-.95, q*.62+.95, -.75, .65, 1.98, 2.16, wood2, .05, rot=(0, q*.75, 0)); cyl((q*.98, -.5, -.4), (q*.98, -.5, 1.5), .09, wood2)
        for i in range(-2, 3): (i != 0) and ball((i*.3, -.72, 2.42-abs(i)*.29), .1, mat("#d1452b", .4, coat=.6), n=14)
        lathe([(0, .02), (.76, .02)], dark).matrix_world = rim((0, -.46, .75)); torus((0, -.48, .75), .78, .07, brass, (pi/2, 0, 0))
        for i in range(12): t = i*pi/6; ball((.78*sin(t), -.55, .75+.78*cos(t)), .055, cream, n=10)
        cyl((0, -.1, -.6), (0, -.1, -1.5), .03, brass); cyl((0, -.16, -1.62), (0, -.06, -1.62), .22, gold, b=.02)
        for x, z in ((-.5, -1.2), (.5, -1.45)): cyl((x, -.1, -.6), (x, -.1, z), .02, brass); lathe([(0, .3), (.13, .2), (.16, 0), (.08, -.25), (0, -.32)], wood2, 20, loc=(x, -.1, z-.2))
    if kind == "cog":
        def teeth(r, n, z, m, h=.2): lathe([(r*.42, 0), (r, 0), (r, h), (r*.42, h)], m, loc=(0, 0, z)); [box(r-.06, r+.2, -.11, .11, z+.01, z+h-.01, m, .03).__setattr__("rotation_euler", (0, 0, 0)) for _ in ()]; [setattr(box(-.13, .13, -.12, .12, z+.01, z+h-.01, m, .03), "matrix_world", __import__("mathutils").Matrix.Translation(((r+.08)*cos(i*2*pi/n), (r+.08)*sin(i*2*pi/n), z+h/2)) @ __import__("mathutils").Matrix.Rotation(i*2*pi/n, 4, "Z")) for i in range(n)]
        teeth(1.05, 14, -.22, gold, .2); teeth(.72, 10, -.46, brass, .2); cyl((0, 0, -.7), (0, 0, -.02), .3, steel, b=.04); torus((0, 0, -.56), .95, .04, jet)
def place(kind, loc, s, rot=(0, 0, 0)):
    c, d, n = RIDE[kind]
    if kind == "chair": armchair(loc, s, rot); o = Vector((loc[0], loc[1]+.95*s, loc[2]-.2*s))
    else: o = Vector((loc[0], loc[1]+.95*s, loc[2]+.12*s)); e = group(new(ride, kind), o, (.0 if kind in ("watch", "cuckoo") else .12, rot[1], rot[2])); e.scale = (s, s, s)
    q = lambda x, y, z: tuple(o+Vector((x*s, y*s, z*s))); return q(*c), q(c[0], c[1], c[2]+d), q(0, -1, n), q(0, *{"pod": (-1.1, .46), "tub": (-.9, .6)}.get(kind, (-.86, .56)))
if N == "2":
    V = sys.argv[5] if len(sys.argv) > 5 else "chair"; name = f"race-{V}"
    vortex(3, 4.2); Q = [inn(*q) for q in ROAD]; Q[-1] = at(800, 330, 62); low = [q+Vector((0, 1.7, -.1)) for q in Q]
    ball(at(775, 330, 62), 5.0, mat("#ffe9bd", emit=2.6)); torus(at(775, 330, 61), 5.5, .28, mat("#ffb84a", emit=4), (pi/2, 0, 0)); torus(at(775, 330, 60), 6.5, .14, mat("#ff8a5a", emit=3), (pi/2, 0, 0))
    def road(pts, r=.07):
        c = bpy.data.curves.new("road", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; s = c.splines.new("NURBS"); s.points.add(len(pts)-1); s.order_u = 3; s.use_endpoint_u = True
        for a, b in zip(s.points, pts): a.co = (*b, 1)
        c.materials.append(mat("#ffd98a", emit=5)); link(bpy.data.objects.new("road", c))
    road(low)
    for i, q in enumerate(Q[:-1]): P[f"s{i}"] = q; (i not in AT) and (ball(low[i], .2, mat("#fff0c8", emit=7)), torus(low[i], .42, .05, brass, (pi/2, 0, 0)))
    for i, k in enumerate(AT):
        tilt = 0 if V in ("pod", "cart", "tub") else [.05, -.12, .04, .1, -.06, -.05, .03, .04][i]
        for c, v in zip("abnk", place(V, Q[k], .86, (0, tilt, (800-ROAD[k][0])/4000 if V == "chair" else 0))): P[f"{c}{i}"] = v
    lamps(); light("AREA", at(1200, 100, 20), at(1300, 400, 27), 900, "#ffd8c0", 6); camera(CAM, AIM, 34)
if N == "3":
    vortex(4.5, 3.4); ball(at(1080, 400, 60), 11.5, mat("#ffe9bd", emit=2.6)); torus(at(1080, 400, 58), 12.2, .5, mat("#ffb84a", emit=4), (pi/2, 0, 0)); torus(at(1080, 400, 56), 14, .25, mat("#ff8a5a", emit=3), (pi/2, 0, 0))
    w = inn(1080, 560, 11.5); armchair(w, 1.0); P["win"] = w
    for i, q in {4: (700, 600, 23), 5: (520, 645, 23), 6: (340, 600, 23), 0: (165, 640, 22), 2: (1445, 640, 24), 7: (1500, 440, 29), 3: (1380, 255, 34)}.items(): v = inn(*q); armchair(v, .84, (0, .06*(-1)**i, 0)); P[f"p{i}"] = v
    lamps(); light("AREA", (0, -16, 8), w, 260, "#fff0dc", 5); camera(CAM, AIM, 34)
def console(up):
    """the phone's brass-edged desk and its lever: up 1 = standing, 0 = pulled right down"""
    wood = mat("#2a120a", .6, coat=.15, noise=.3); box(-3.6, 3.6, -3, -1.6, -2.6, .4, wood, .2); box(-3.6, 3.6, -3.06, -2.9, .1, .3, brass, .06); box(-.2, .2, -3.1, -1.4, .38, .46, dark, .02)
    t = .2+(1-up)*1.35; L = 2.3; k = (0, -2.4-L*sin(t)*.9, .25+L*cos(t)); cyl((0, -2.4, .2), k, .13, steel); ball(k, .42, mat("#ffcf3a", .2, coat=1)); return k
if name == "tunnel": # 200 past each side and 180 past the top and bottom, for other screen shapes
    W, H = 2000, 1260; vortex(3, 4.2); Q = [inn(*q) for q in ROAD]; Q[-1] = at(800, 330, 62); low = [q+Vector((0, 1.7, -.1)) for q in Q]
    ball(at(775, 330, 62), 5.0, mat("#ffe9bd", emit=2.6)); torus(at(775, 330, 61), 5.5, .28, mat("#ffb84a", emit=4), (pi/2, 0, 0)); torus(at(775, 330, 60), 6.5, .14, mat("#ff8a5a", emit=3), (pi/2, 0, 0)); c = bpy.data.curves.new("road", "CURVE"); c.dimensions = "3D"; c.bevel_depth = .07; q = c.splines.new("NURBS"); q.points.add(len(low)-1); q.order_u = 3; q.use_endpoint_u = True
    for a, b in zip(q.points, low): a.co = (*b, 1)
    c.materials.append(mat("#ffd98a", emit=5)); link(bpy.data.objects.new("road", c))
    for i, q in enumerate(low[:-1]): ball(q, .2, mat("#fff0c8", emit=7)); torus(q, .42, .05, brass, (pi/2, 0, 0)); P[f"s{i}"] = q
    lamps(); camera(CAM, AIM, 34*1600/2000)
if name == "ride": # straight on, 4 units wide and 5 high, the chip's middle in the middle
    W, H = 640, 800; V = sys.argv[5]; (armchair((0, -.95, .2)) if V == "chair" else ride(V)); c, d, n = RIDE[V]; sky([(0, "#6a4aa8"), (.5, "#c890c8"), (1, "#fff0e0")], .6); light("AREA", (-3, -8, 7), (0, 0, .8), 700, "#fff0dc", 5); light("AREA", (5, -6, 1), (0, 0, .8), 160, "#ff9ad0", 4); o = camera((0, -20, c[2]+.35), (0, 0, c[2]+.35)); o.data.type = "ORTHO"; o.data.ortho_scale = 5; bpy.context.scene.render.film_transparent = True; P["chip"] = c; P["top"] = (c[0], c[1], c[2]+d/2)
if name == "vortex": # the same tunnel and light without the line, for the logo (logo/)
    W, H = 1800, 1500; vortex(3, 4.2); ball(at(775, 330, 62), 5.0, mat("#ffe9bd", emit=2.6)); torus(at(775, 330, 61), 5.5, .28, mat("#ffb84a", emit=4), (pi/2, 0, 0)); torus(at(775, 330, 60), 6.5, .14, mat("#ff8a5a", emit=3), (pi/2, 0, 0)); P["sun"] = at(775, 330, 62)
    lamps(); camera(CAM, AIM, 34*1600/1800)
if name == "swirl": # the logo's vortex: the tunnel's colours wound into arms that spiral down into the light. Cut out, nothing behind it
    W, H = 1600, 1600; bpy.context.scene.render.film_transparent = True; TURN = 1.15
    def ramp(m, stops, emit, dim=1): # colour by distance from the middle
        nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); c = nt.nodes.new("ShaderNodeCombineXYZ"); l = nt.nodes.new("ShaderNodeVectorMath"); l.operation = "LENGTH"; d = nt.nodes.new("ShaderNodeMath"); d.operation = "DIVIDE"; d.inputs[1].default_value = 10; r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, k) in zip(e, stops): q.position = p; q.color = (*[v*dim for v in lin(k)], 1)
        L = nt.links.new; L(g.outputs["Position"], s.inputs[0]); L(s.outputs[0], c.inputs[0]); L(s.outputs[2], c.inputs[2]); L(c.outputs[0], l.inputs[0]); L(l.outputs["Value"], d.inputs[0]); L(d.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs["Base Color"]); L(r.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit; return m
    tones = [(0, "#fff0c0"), (.13, "#ffb84a"), (.26, "#f0702a"), (.4, "#e02a6a"), (.58, "#a01a98"), (.78, "#5a14a8"), (1, "#3a0f8a")]; cool = [(p, k) for p, k in zip((0, .1, .2, .3, .42, .6, 1), ("#ffe0a0", "#f0702a", "#e02a6a", "#a01a98", "#7a1ab0", "#4a18b0", "#2c1488"))]
    def arm(a0, r0, fat, m, back=0, flat=1): # one arm: in along a log spiral, sinking away from us, thinning to a point at its outer end
        c = bpy.data.curves.new("arm", "CURVE"); c.dimensions = "3D"; c.bevel_depth = 1; c.bevel_resolution = 6; s = c.splines.new("POLY"); n = 150; s.points.add(n)
        for i in range(n+1): t = i/n; r = r0*math.exp(-2.35*t); a = a0-TURN*2*pi*t; s.points[i].co = (r*cos(a), 9*(1-r/10)**1.4 if r < 10 else 0, r*sin(a), 1); s.points[i].co[1] += back; s.points[i].radius = fat*r*min(1, (t/.3)**.8)
        c.materials.append(m); return link(bpy.data.objects.new("arm", c))
    A, B, D = ramp(mat(rough=.35), tones, .85), ramp(mat(rough=.35), cool, .7), ramp(mat(rough=.8), cool, .12, .22); K = 9
    for k in range(K): a = 2*pi*k/K; arm(a, 10*(1, .93, .97)[k % 3], .105, A); arm(a+pi/K, 9.2*(1, 1.06, .95)[k % 3], .075, B, .25); arm(a+pi/K, 9.4, .24, D, 1.6)
    for k in range(K*2): arm(2*pi*(k+.25)/(K*2), R.uniform(8.6, 10.6), .014, mat(R.choice(["#ffb84a", "#ff8a5a", "#ff7ad0", "#ffe0a0"]), emit=3), -.35)
    ball((0, 8.2, 0), 1.25, mat("#ffe9bd", emit=2.6)); torus((0, 7.4, 0), 1.35, .1, mat("#ffb84a", emit=4), (pi/2, 0, 0))
    lamps(); o = camera((0, -60, 0), (0, 0, 0), 35); o.data.type = "ORTHO"; o.data.ortho_scale = 21.4
if name == "tunnelp":
    W, H = 780, 1688; vortex(0, 4.4); lamps(); camera((0, -15, 3.8), (0, 0, 3.4), 40)
if name.startswith("lever"):
    W, H = 780, 820; P["knob"] = console(1-int(name[5:])/4); lamps(); camera((0, -15, 3.8), (0, 0, 3.4), 40*1688/820, shift=(0, -.529)); bpy.context.scene.render.film_transparent = True
if PH:
    vortex(0, 4.4); lamps(); W, H = 780, 1688
    wood = mat("#2a120a", .6, coat=.15, noise=.3); box(-3.6, 3.6, -3, -1.6, -2.6, .4, wood, .2); box(-3.6, 3.6, -3.06, -2.9, .1, .3, brass, .06); box(-.2, .2, -3.1, -1.4, .38, .46, dark, .02); cyl((0, -2.4, .2), (0, -2.9, 2.6), .13, steel); ball((0, -2.95, 2.8), .42, mat("#ffcf3a", .2, coat=1)); P["knob"] = (0, -2.95, 2.8)
    for x, k in ((-1.75, 1), (0, -1), (1.75, .3)): cyl((x, -2.95, -.6), (x, -3.2, -.6), .48, mat("#fff4dc", .5)); torus((x, -3.2, -.6), .48, .07, brass, (pi/2, 0, 0)); cyl((x, -3.23, -.6), (x+.25*k, -3.23, -.3), .035, mat("#c8202c"))
    camera((0, -15, 3.8), (0, 0, 3.4), 40)
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
