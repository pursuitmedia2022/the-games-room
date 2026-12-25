# python worlds.py <past1|past2|past3|pastp> <scale%> <samples> <outdir>    Timeline "Stuck in the Past": question, the race home, home, phone
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
PH = name.endswith("p"); W, H = (780, 1688) if PH else (1600, 900); reset(); P = {}; EXPO = 0; CUT = False
G, N = name[:-1], name[-1]; cos, sin, pi = math.cos, math.sin, math.pi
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
if N == "2":
    vortex(3, 4.2); Q = [inn(*q) for q in ROAD]; low = [q+Vector((0, 1.7, -.1)) for q in Q]
    c = bpy.data.curves.new("road", "CURVE"); c.dimensions = "3D"; c.bevel_depth = .07; s = c.splines.new("NURBS"); s.points.add(len(low)-1); s.order_u = 3; s.use_endpoint_u = True
    for a, b in zip(s.points, low): a.co = (*b, 1)
    c.materials.append(mat("#ffd98a", emit=5)); link(bpy.data.objects.new("road", c))
    for i, q in enumerate(Q[:-1]): P[f"s{i}"] = q; (i not in AT) and (ball(low[i], .2, mat("#fff0c8", emit=7)), torus(low[i], .42, .05, brass, (pi/2, 0, 0)))
    P["home"] = Q[-1]
    for i, k in enumerate(AT): armchair(Q[k], .86, (0, [.05, -.12, .04, .1, -.06, -.05, .03, .04][i], (800-ROAD[k][0])/4000))
    lamps(); light("AREA", at(1200, 100, 20), at(1300, 400, 27), 900, "#ffd8c0", 6); camera(CAM, AIM, 34)
if N == "3":
    vortex(4.5, 3.4); ball(at(1080, 400, 60), 11.5, mat("#ffe9bd", emit=2.6)); torus(at(1080, 400, 58), 12.2, .5, mat("#ffb84a", emit=4), (pi/2, 0, 0)); torus(at(1080, 400, 56), 14, .25, mat("#ff8a5a", emit=3), (pi/2, 0, 0))
    w = inn(1080, 560, 11.5); armchair(w, 1.0); P["win"] = w
    for i, q in {4: (700, 600, 23), 5: (520, 645, 23), 6: (340, 600, 23), 0: (165, 640, 22), 2: (1445, 640, 24), 7: (1500, 440, 29), 3: (1380, 255, 34)}.items(): v = inn(*q); armchair(v, .84, (0, .06*(-1)**i, 0)); P[f"p{i}"] = v
    lamps(); light("AREA", (0, -16, 8), w, 260, "#fff0dc", 5); camera(CAM, AIM, 34)
if PH:
    vortex(0, 4.4); lamps(); W, H = 780, 1688
    wood = mat("#2a120a", .6, coat=.15, noise=.3); box(-3.6, 3.6, -3, -1.6, -2.6, .4, wood, .2); box(-3.6, 3.6, -3.06, -2.9, .1, .3, brass, .06); box(-.2, .2, -3.1, -1.4, .38, .46, dark, .02); cyl((0, -2.4, .2), (0, -2.9, 2.6), .13, steel); ball((0, -2.95, 2.8), .42, mat("#ffcf3a", .2, coat=1)); P["knob"] = (0, -2.95, 2.8)
    for x, k in ((-1.75, 1), (0, -1), (1.75, .3)): cyl((x, -2.95, -.6), (x, -3.2, -.6), .48, mat("#fff4dc", .5)); torus((x, -3.2, -.6), .48, .07, brass, (pi/2, 0, 0)); cyl((x, -3.23, -.6), (x+.25*k, -3.23, -.3), .035, mat("#c8202c"))
    camera((0, -15, 3.8), (0, 0, 3.4), 40)
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
