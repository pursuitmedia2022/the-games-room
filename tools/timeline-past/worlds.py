# python worlds.py <name> <scale%> <samples> <outdir> [ride]    Timeline "Stuck in the Past".
# The game itself: tunnel (the TV), ride (the cut-out everyone rides), tunnelp (the phone), lever0..4 (the phone's console and lever). Then pack.py.
# The intro film (site/js/lib/tlfilm.js): museum, plinth, relic (the hourglass), egypt, shipb + shipf (behind and in front of the crew), moon
# Concept pictures: past1 (question), past2 + a ride (the race home), past3 (home), pastp (phone)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
GAME = name in ("tunnel", "ride", "tunnelp", "vortex", "swirl", "museum", "plinth", "relic", "egypt", "shipb", "shipf", "moon") or name.startswith("lever"); PH = name.endswith("p") and not GAME; W, H = (780, 1688) if PH else (1600, 900); reset(); P = {}; EXPO = 0; CUT = False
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
# ---- the intro film's pictures
wood = lambda c="#7a3f22", n=.3: mat(c, .4, coat=.4, noise=n, nscale=2.5)
if name in ("museum", "plinth"): # before it all goes wrong: the museum. museum = the room, plinth = close up. The hourglass itself is the cut-out "relic", so that it can break
    W, H = 2400, 1350; sky([(0, "#1a1040"), (1, "#0a0620")], .4); wall = mat("#4d2f96", .8, noise=.1); cream = mat("#f3e6d2", .5, coat=.2); marble = mat("#e9dcef", .35, coat=.5, noise=.12, nscale=.8)
    box(-16, 16, 6, 6.4, 0, 14, wall, 0); box(-16, 16, 5.8, 6, 0, 1.5, mat("#321a6e", .6), .03); box(-16, 16, 5.72, 6, 1.5, 1.66, gold, .03); box(-16, 16, 5.7, 6, 0, .3, mat("#24104e", .5), .03)
    fl = [mat("#efe2ee", .22, coat=.8, noise=.1), mat("#5a358f", .22, coat=.8, noise=.1)]; [box(i*2-16, i*2-14, j*2-16, j*2-14, -.3, 0, fl[(i+j) % 2], 0) for i in range(16) for j in range(11)]
    for x in (-11.2, -5.0, 5.0, 11.2): # columns
        cyl((x, 5.1, .5), (x, 5.1, 12), .55, marble, .48, n=48); [cyl((x+cos(k*pi/8)*.54, 5.1+sin(k*pi/8)*.54, .8), (x+cos(k*pi/8)*.47, 5.1+sin(k*pi/8)*.47, 12), .06, marble, n=10) for k in range(16)]; box(x-.8, x+.8, 4.3, 5.9, 0, .4, cream, .06); lathe([(.78, 0), (.8, .12), (.6, .3)], gold, loc=(x, 5.1, .4))
    def frame(x, z, w, h, sky_): box(x-w, x+w, 5.7, 5.98, z-h, z+h, gold, .1); box(x-w+.22, x+w-.22, 5.64, 5.76, z-h+.22, z+h-.22, mat(sky_, .7, emit=.12), .01)
    frame(-8.1, 5.3, 2.0, 1.6, "#ff9a5a"); [cyl((x, 5.62, z-s*.5), (x, 5.6, z-s*.5), s, mat(c, .8), n=3) for x, z, s, c in ()]; tri = lambda x, z, s, c, y: (lambda me: (me.from_pydata([(x-s, y, z), (x+s, y, z), (x, y, z+s*1.1)], [], [(0, 1, 2)]), me.materials.append(mat(c, .8)), link(bpy.data.objects.new("t", me))))(bpy.data.meshes.new("t"))
    box(-9.88, -6.32, 5.6, 5.63, 3.92, 4.5, mat("#f0b860", .8), 0); tri(-8.6, 4.5, 1.0, "#c8641e", 5.59); tri(-7.3, 4.5, .65, "#a84c18", 5.585); ball((-7.0, 5.62, 6.1), .27, mat("#fff0c0", emit=1), s=(1, .1, 1))
    frame(8.1, 5.3, 2.0, 1.6, "#1c1a5c"); ball((8.5, 5.62, 5.5), .85, mat("#efe4f4", .9), s=(1, .06, 1)); [ball((8.5+q, 5.56, 5.5+w), r, mat("#c4b2d2", .9), s=(1, .1, 1)) for q, w, r in ((-.3, .3, .2), (.25, -.25, .26), (.35, .35, .12))]; [ball((R.uniform(6.4, 9.8), 5.62, R.uniform(4.1, 6.6)), .035, mat("#ffffff", emit=3), n=8) for _ in range(16)]
    for x, c, prof in ((-8.1, "#2fb8c8", [(.2, 0), (.5, .25), (.62, .7), (.4, 1.15), (.2, 1.35), (.33, 1.6)]), (8.1, "#e8643a", [(.25, 0), (.42, .2), (.36, .7), (.62, 1.1), (.5, 1.45), (.22, 1.55), (.3, 1.75)])): # two old pots
        box(x-.75, x+.75, 4.2, 5.6, 0, 1.7, cream, .06); box(x-.85, x+.85, 4.1, 5.7, 1.7, 1.86, gold, .03); lathe(prof, mat(c, .3, coat=.8), loc=(x, 4.9, 1.86)); [torus((x, 4.9, 1.86+z), r, .045, gold) for z, r in ((prof[1][1], prof[1][0]), (prof[3][1], prof[3][0]))]
    # the plinth in the middle, in front of a tall lit niche
    arch = [(1.75, 1.66)]+[(1.75*cos(pi*i/48), 7.2+1.75*sin(pi*i/48)) for i in range(49)]+[(-1.75, 1.66)]; me = bpy.data.meshes.new("n"); me.from_pydata([(x, 5.69, z) for x, z in arch], [], [tuple(range(len(arch)))]); me.materials.append(mat("#a8308c", .8, emit=.32)); link(bpy.data.objects.new("n", me)); [cable([(q*1.85, 5.68, 1.6), (q*1.85, 5.68, 7.2)], .13, gold) for q in (-1, 1)]; cable([(1.85*cos(pi*i/40), 5.68, 7.2+1.85*sin(pi*i/40)) for i in range(41)], .13, gold)
    py = 2.6; box(-1.5, 1.5, py-1.5, py+1.5, 0, .3, cream, .06); box(-1.15, 1.15, py-1.15, py+1.15, .3, 2.5, marble, .06); box(-1.4, 1.4, py-1.4, py+1.4, 2.5, 2.78, gold, .05); cyl((0, py, 2.78), (0, py, 2.86), 1.05, mat("#8c1f4c", .9), n=64); torus((0, py, 2.84), 1.05, .05, gold)
    box(-1.02, 1.02, py-1.22, py-1.13, 1.12, 2.12, gold, .04); box(-.95, .95, py-1.24, py-1.2, 1.19, 2.05, mat("#2a1050", .5), .02); s = mat("#fff0cc", .5, emit=.6); words("DO NOT", (0, py-1.26, 1.83), .36, s, ex=.01); words("TOUCH", (0, py-1.26, 1.43), .36, s, ex=.01)
    red = mat("#c81e3c", .75, noise=.15); posts = [(-2.7, .9), (2.7, .9), (-2.9, 4.4), (2.9, 4.4)]
    for x, y in posts: cyl((x, y, 0), (x, y, .08), .36, gold, n=48, b=.02); cyl((x, y, .05), (x, y, 1.75), .07, gold); ball((x, y, 1.85), .15, gold)
    sag = lambda p, q, d: cable([(p[0]+(q[0]-p[0])*i/20, p[1]+(q[1]-p[1])*i/20, 1.6-d*sin(pi*i/20)) for i in range(21)], .09, red); sag(posts[0], posts[2], .35); sag(posts[1], posts[3], .35); sag(posts[0], posts[1], .95)
    P["relic"] = (0, py, 2.86); P["top"] = (0, py, 6.06); P["floor"] = (0, -1.2, 0); P["front"] = (0, .9, 0)
    light("SPOT", (0, -1.5, 13), (0, py, 3), 3600, "#ffe6b8", .6, spot=30, blend=.6); light("AREA", (0, 4.6, 2.2), (0, 6, 5), 110, "#ff7ab0", 2.5); light("AREA", (1, -11, 9), (0, 3, 2), 1300, "#d9b8ff", 9, 5); light("AREA", (-6, -8, 9), (-3, 2, 1), 700, "#ffd0a0", 5); [light("SPOT", (x, 1, 11), (x, 5.6, 4.6), 1300, "#ffd9a0", .5, spot=44, blend=.7) for x in (-8.1, 8.1)]
    EXPO = .2; camera((0, -13.5, 4.4), (0, 3, 3.25), 34) if name == "museum" else camera((-.4, -8.6, 3.5), (0, py, 3.1), 40)
if name == "relic": # the hourglass that holds all of history: 3.6 wide and 4.8 high, its foot at the bottom
    W, H = 900, 1200; bpy.context.scene.render.film_transparent = True
    for z in (.16, 3.0): lathe([(0, -.14), (.98, -.14), (1.04, -.05), (1.04, .05), (.98, .14), (0, .14)], gold, loc=(0, 0, z)); torus((0, 0, z), 1.03, .05, brass)
    for k in range(4): a = pi/4+k*pi/2+.35; x, y = cos(a)*.88, sin(a)*.88; cyl((x, y, .2), (x, y, 2.95), .055, gold); [ball((x, y, z), .11, gold) for z in (.95, 1.58, 2.2)]
    prof = lambda s: [(max(.07, s*.74*(abs(math.sin(pi*(u-.5)))**.62)*(1-.0*u))*(1 if .0 < u < 1 else .7), .3+2.56*u) for u in [i/48 for i in range(49)]]
    sand = mat("#ffb03a", .8, emit=.9, noise=.25, nscale=6); pink = mat("#ff6a9a", .8, emit=.8, noise=.25, nscale=6); pr = prof(.93); lathe([(0, .33)]+[(r, z) for r, z in pr if z < .95]+[(0, 1.28)], sand); lathe([(0, 1.62)]+[(r, z) for r, z in pr if 1.62 < z < 2.25]+[(0, 2.12)], pink); cyl((0, 0, 1.1), (0, 0, 1.62), .025, sand)
    gl = mat("#e8d8ff", .04, coat=1, alpha=.2); lathe(prof(1), gl); shine = mat("#ffffff", .3, emit=1.6, alpha=.55); [cable([(-.60*q(z), -.42*q(z), z) for z in [c+.045*i for i in range(-5, 6)]], .032, shine) for c, q in ((2.35, lambda z: 1), (.85, lambda z: 1))]
    lathe([(0, 0), (.3, 0), (.12, .16), (.16, .28), (0, .42)], gold, loc=(0, 0, 3.12)); ball((0, 0, 3.62), .17, mat("#ff4a7a", .15, coat=1, emit=.5))
    sky([(0, "#6a4aa8"), (.5, "#c890c8"), (1, "#fff0e0")], .7); light("AREA", (-4, -8, 7), (0, 0, 1.5), 700, "#fff0dc", 5); light("AREA", (5, -5, 1), (0, 0, 1.5), 260, "#ff9ad0", 4); o = camera((0, -20, 2.0), (0, 0, 2.0)); o.data.type = "ORTHO"; o.data.ortho_scale = 4.8
if name == "egypt": # 2560 BC, with the paint still wet
    W, H = 2200, 1238; sky([(0, "#ff9a4a"), (.12, "#f0606a"), (.3, "#a83a98"), (.6, "#4a1f98"), (1, "#1c0c50")], .85); sand = mat("#f0a860", .95, noise=.18, nscale=1.2, bump=.12); sun = mat("#ffe9bd", emit=3)
    ground(lambda x, y: .5*sin(x*.22+y*.1)*min(1, max(0, (y-1)/9))+.35*sin(y*.3+x*.07)*min(1, max(0, (y-2)/8))+(.02*sin(y*9+sin(x*.8)*1.5) if y < 8 else 0), -90, 90, -14, 130, sand, 260, 260); ball((9, 150, 17), 11, sun)
    def pyr(x, y, s, n): # stepped courses, then a gold cap
        for i in range(n): u = 1-i/n; box(x-s*u, x+s*u, y-s*u, y+s*u, i*s*1.28/n, (i+1)*s*1.28/n, mat(R.choice(["#ffc684", "#fbbd78", "#ffcf92"]), .9, noise=.12, nscale=.8), .03, rot=(0, 0, .5))
        c = s*3.2/n; cyl((x, y, s*1.28*(1-1.6/n)), (x, y, s*1.28*(1+1.1/n)), c*.95, mat("#ffc23a", .3, .6, emit=.7), 0, n=4); bpy.context.object.rotation_euler.z += .5+pi/4
    pyr(-13, 48, 19, 26); pyr(20, 74, 18, 22); pyr(44, 90, 13, 18)
    trunk = mat("#8a5230", .9, noise=.3); leaf = mat("#3a8a4a", .6, noise=.2)
    for px, py, h, a in ((-13.5, 9, 6.5, .7), (-11.7, 10.5, 5.2, -.4), (13.6, 8, 7, -.8), (15.6, 11, 5.6, .5)):
        c = [Vector((px+a*sin(t*1.4)*1.1, py, t*h)) for t in (0, .2, .4, .6, .8, 1)]; cable(c, .24, trunk); [torus(p.lerp(q, k), .25, .05, trunk) for p, q in zip(c, c[1:]) for k in (0, .5)]; top = c[-1]
        for i in range(11): # a frond: a bent strip, folded down along its middle and notched at the edges
            b = i*2*pi/11+a; o = Vector((cos(b), sin(b), 0)); e = Vector((-sin(b), cos(b), 0)); V = []; n = 22
            for k in range(n+1): u = k/n; p = top+o*u*2.9+Vector((0, 0, 1.0*sin(u*2.2)-1.9*u*u)); w = .5*sin(pi*min(1, u*.88+.1))*(1 if k % 2 else .62); V += [p-e*w-Vector((0, 0, w*.45)), p, p+e*w-Vector((0, 0, w*.45))]
            me = bpy.data.meshes.new("f"); me.from_pydata(V, [], [(3*k+q, 3*k+q+1, 3*k+q+4, 3*k+q+3) for k in range(n) for q in (0, 1)]); me.materials.append(leaf); link(bpy.data.objects.new("f", me))
        [ball(top+Vector((.2*cos(k*2), .2*sin(k*2), -.15)), .16, mat("#c8601c", .5), n=12) for k in range(3)]
    stone = mat("#e8a868", .9, noise=.2); [box(x-.7, x+.7, y-.6, y+.6, -.1, .8, stone, .07, rot=(0, 0, a)) for x, y, a in ((-7.6, 7, .3), (-6.2, 8.4, -.2), (8.9, 9, .5))]; box(-7.5, -6.2, 7, 8.1, .8, 1.6, stone, .07, rot=(0, 0, .1))
    light("SUN", (30, 80, 34), (0, 0, 0), 2.6, "#ffb070", 3); light("AREA", (-6, -14, 11), (0, 4, 1), 2600, "#e0a0ff", 10, 6); light("AREA", (8, -10, 5), (0, 6, 0), 700, "#ffc890", 8); light("SUN", (-20, -40, 30), (0, 0, 0), 1.1, "#ffb0c8", 8); P["ground"] = (0, 0, 0); camera((0, -15, 3.4), (0, 10, 4.6), 32)
if name in ("shipb", "shipf"): # a longship seen from the side, 16 long. b = mast and sail, f = the hull, which hides the bottom of the crew
    W, H = 1800, 1400; bpy.context.scene.render.film_transparent = True; pl = [mat(c, .55, noise=.3, nscale=2) for c in ("#8a4a24", "#a05a2c", "#7a3f1e")]
    if name == "shipb":
        cyl((0, 1, .4), (0, 1, 9.2), .17, wood()); cyl((-4.4, .8, 8.2), (4.4, .8, 8.2), .13, wood()); ball((0, 1, 9.3), .28, gold)
        n, m = 44, 26; V = [(-4.2+8.4*i/n, .7-1.5*sin(pi*j/m)*(.55+.45*sin(pi*i/n)), 8.1-5.3*j/m+.25*sin(pi*i/n)*(j/m)) for j in range(m+1) for i in range(n+1)]; me = bpy.data.meshes.new("s"); me.from_pydata(V, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(m) for i in range(n)]); me.materials.append(mat("#fff0d8", .85)); me.materials.append(mat("#d8342c", .85))
        for k, p in enumerate(me.polygons): p.use_smooth = True; p.material_index = (k % n)*8//n % 2
        link(bpy.data.objects.new("s", me)); [cable([(q*4.3, .8, 8.2), (q*6.6, .9, 1.6)], .035, mat("#e8cfa0", .8)) for q in (-1, 1)]
    else:
        up = lambda x: .012*x*x+.00028*x**4
        for k in range(6): pts = [(x*(1-.0*k), -1.25*math.sqrt(max(0, 1-(x/8.6)**2))*(1-.13*(5-k)*.6), up(x)-1.5+k*.42) for x in [i*.4-7.6 for i in range(39)]]; cable(pts, .25, pl[k % 3])
        rail = [(x, -1.3*math.sqrt(max(0, 1-(x/8.6)**2)), up(x)+.86) for x in [i*.4-7.8 for i in range(40)]]; cable(rail, .15, gold)
        for q in (-1, 1): e = Vector((q*7.6, 0, up(7.6)+.2)); pts = [e+Vector((q*u*1.5, 0, u*3.4-.6)) for u in (0, .2, .4, .6, .8, 1)]; pts += [pts[-1]+Vector((q*.1, 0, .6)), pts[-1]+Vector((-q*.5 if q < 0 else .7, 0, 1.0))]; cable(pts, .3, pl[1]); [torus(p, .33, .07, gold, (pi/2-.3, 0, 0)) for p in pts[2:6:1]]
        d = Vector((9.6, 0, up(7.6)+4.0)); ball(d, .72, pl[1], s=(1.35, .8, .8)); ball(d+Vector((.8, 0, -.08)), .45, pl[1], s=(1.3, .85, .7)); [ball(d+Vector((.25, -.5, .3)), .2, mat("#fff6e2", .3)), ball(d+Vector((.32, -.67, .3)), .1, dark), ball(d+Vector((1.28, -.24, .08)), .07, dark)]; [cyl(d+Vector((.5+i*.2, -.3, -.3)), d+Vector((.5+i*.2, -.34, -.56)), .07, mat("#fff6e2", .3), 0, n=12) for i in range(4)]; [cyl(d+Vector((-.3-i*.4, 0, .5-i*.25)), d+Vector((-.7-i*.45, 0, 1.15-i*.2)), .17, gold, 0, n=16) for i in range(3)]
        for i, c in enumerate(("#e0262f", "#f6b80f", "#1f6fe5", "#18a04a", "#ec3c96", "#0fb5b0", "#f26b12")): x = (i-3)*1.95; y = -1.45*math.sqrt(1-(x/8.6)**2)-.1; z = up(x)+.25; cyl((x, y, z), (x, y-.14, z), .82, mat(c, .5, coat=.3), n=48, b=.04); torus((x, y-.14, z), .8, .07, gold, (pi/2, 0, 0)); ball((x, y-.16, z), .24, gold, s=(1, .6, 1)); [box(-.05, .05, -.02, .02, -.72, .72, mat("#fff6e2", .5), .01, rot=(0, a, 0)).__setattr__("location", (x, y-.15, z)) for a in (0, pi/2)]
    sky([(0, "#6a4aa8"), (.5, "#c890c8"), (1, "#fff0e0")], .6); light("AREA", (-6, -14, 12), (0, 0, 2), 2600, "#fff0dc", 8); light("AREA", (10, -10, 1), (0, 0, 2), 700, "#ff9ad0", 7); o = camera((0, -40, 3.6), (0, 0, 3.6), 35); o.data.type = "ORTHO"; o.data.ortho_scale = 22.5
if name == "moon":
    W, H = 1400, 1400; bpy.context.scene.render.film_transparent = True; g = mat("#e9dff0", .95, noise=.22, nscale=1.1, bump=.25); o = ball((0, 0, 0), 5, g, n=192); cut = []
    for i in range(34): a, b = R.uniform(-1.4, 1.4), R.uniform(-1.4, 1.4); v = Vector((sin(a)*cos(b), -cos(a)*cos(b), sin(b))); r = R.choice([.18, .25, .35, .5, .75, 1.0]); q = v.to_track_quat("Z", "Y").to_euler(); e = 5*math.sqrt(max(.1, 1-(r/5)**2)); torus(v*e, r, r*.13, g, q); ball(v*e, r*.95, mat("#b9a8cc", .95, noise=.2, nscale=2), s=(1, 1, .06), rot=q)
    sky([(0, "#3a1f78"), (1, "#8a60c8")], .4); light("AREA", (-14, -16, 14), (0, 0, 0), 9000, "#fff0dc", 6); light("AREA", (14, -4, -6), (0, 0, 0), 3000, "#ff7ac0", 8); c = camera((0, -40, 0), (0, 0, 0), 35); c.data.type = "ORTHO"; c.data.ortho_scale = 10.8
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
