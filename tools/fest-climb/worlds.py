# The game uses tback1/2 (the festival field, 2120 x 1260), trig1/2 (the tower cut out) and tphone2 (the tower on a phone); pack.py turns them into brand/take-your-pick/.
# python worlds.py <surf|tower|crowd><1|2|p> <scale%> <samples> <outdir>   three takes on the festival climb for Take Your Pick (1 = question, 2 = the storm, p = phone)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
LIVE = name[:-1] if name[:-1] in ("tback", "trig", "tphone") else ""; PH = name.endswith("p") or LIVE == "tphone"; W, H = (780, 1688) if PH else (2120, 1260) if LIVE == "tback" else (1600, 900); reset(); P = {}; EXPO = 0; CUT = False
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
def stars(n, r=60, c="#ffffff", zmin=2):
    m = mat(c, emit=6); s = ball((0, 0, -500), 1, m, n=8)
    for _ in range(n): a = R.uniform(.12*pi, .88*pi); z = R.uniform(zmin, 40); dup(s, (r*cos(a), r*sin(a), z), s=R.choice((.05, .07, .07, .12)))

# ============ Timeline: the time-travelling couch ============
if LIVE: G = "tower"
storm = N == "2"; CC = ["#e0262f", "#1f6fe5", "#18a04a", "#f2b01e", "#7a35c8", "#f27a16", "#ff5ab0", "#12a5a0"]
sky([(0, "#ff8a3a"), (.1, "#ff4a6a"), (.3, "#a01aa8"), (1, "#2f0f8a")] if not storm else [(0, "#6a5f8a"), (.12, "#3c3568"), (.5, "#1c1840"), (1, "#0c0a22")], .9 if not storm else .75)
tr = mat("#c9ced8", .3, .9); deck = mat("#5a357c", .6, noise=.2); white = mat("#f4ecff", .5); grass = mat("#a04a92" if not storm else "#39335a", .95, noise=.35, nscale=1)
hills = lambda y0=30: ground(lambda x, y: -2.4+(y > y0)*(y-y0)*.1+(y > y0)*1.8*sin(x*.09+y*.05), -90, 90, -24, 95, grass)
def truss(p, q, w=.42, n=12):
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); u = d.cross(Vector((0, 1, 0))).normalized()*w/2; v = Vector((0, 1, 0))*w/2; C = [u+v, u-v, -u+v, -u-v]
    for c in C: cyl(p+c, q+c, .05, tr, n=10)
    for i in range(n): a, b = p.lerp(q, i/n), p.lerp(q, (i+1)/n); [cyl(a+C[s], b+C[t], .028, tr, n=6) for s, t in (((0, 2), (1, 3)) if i % 2 else ((2, 0), (3, 1)))]
def flag(x, y, h, c, z=-2):
    cyl((x, y, z), (x, y, h), .07, tr); m = bpy.data.meshes.new("f"); L = [(x+2.8*i/12, y+.22*sin(i*.8), h-.1-.5*i/12) for i in range(13)]+[(x+2.8*i/12, y+.22*sin(i*.8), h-1.7+.75*i/12) for i in range(13)]; m.from_pydata(L, [], [(i, i+1, i+14, i+13) for i in range(12)]); m.materials.append(mat(c, .8)); link(bpy.data.objects.new("f", m))
def tents(n, y0, y1, w=44, keep=0):
    ms = [mat(c, .8, emit=.2 if not storm else .06) for c in ("#ffe2b0", "#ff9a7a", "#8fd0ff", "#ffd05a", "#e08ae0")]
    for i in range(n):
        x = R.uniform(-w, w); y = R.uniform(y0, y1)
        if abs(x) > keep: lathe([(1.5, 0), (1.35, 1.0), (0, 2.6)], ms[i % 5], 8, loc=(x, y, -2.4+max(0, y-30)*.1))
def coin(c, poncho=None):
    """a festival goer: a poker chip stood on its edge, 1 unit across"""
    v = lambda a, r, y: (r*cos(a), y, r*sin(a)); me = bpy.data.meshes.new("coin"); V = []; F = []; M = []; n = 48; R_ = [(.5, .0), (.5, .0)]
    prof = [(0, -.1), (.33, -.1), (.35, -.12), (.47, -.12), (.5, -.09), (.5, .09), (.47, .12), (.35, .12), (.33, .1), (0, .1)]
    for r, y in prof: V += [v(2*pi*i/n, max(r, .001), y) for i in range(n)]
    for j in range(len(prof)-1):
        for i in range(n): F.append((j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i)); M.append(1 if 1 < j < 7 and i % 6 < 2 else 0)
    me.from_pydata(V, [], F); me.materials.append(c); me.materials.append(white)
    for p, k in zip(me.polygons, M): p.material_index = k
    o = link(bpy.data.objects.new("coin", me)); o.location = (0, 0, -300); return o
COIN = None
def folk(pts, s=1.0, z=None, hats=True):
    """stand chips at the points (x, y[, colour]); the storm puts ponchos on"""
    global COIN, HAT
    if COIN is None:
        COIN = [coin(mat(c, .4, coat=.4)) for c in (CC if G != "surf" else ["#6a2a9a", "#8a2a8a", "#4a2a9a", "#a83280", "#5a2288", "#7a3ab0", "#3f3aa8", "#94307a"] if not storm else ["#2f3a86", "#3c3280", "#27457e", "#4a3a90"]*2)]; hc = [mat(c, .8) for c in (("#ffd98a", "#fff0d8", "#ff7ac0", "#6ad0ff") if G != "surf" else ("#e08a4a", "#c04a8a", "#8a4ac0", "#e0a060"))]
        if storm: HAT = [lathe([(.0, .62), (.2, .56), (.42, .32), (.58, -.1), (.62, -.42), (.58, -.42)], mat(c, .25, coat=1), 28, loc=(0, 0, -300)) for c in (("#ffd23f", "#6ad0ff", "#ff7ac0", "#8ae08a", "#ffffff") if G != "surf" else ("#3f62b0", "#5a50b0", "#3a7aa8", "#7a58b8"))]
        else: HAT = [lathe([(0, .3), (.2, .28), (.25, .02), (.52, .0), (.54, .04)], m, 28, loc=(0, 0, -300)) for m in hc]+[lathe([(0, .5), (.2, 0)], m, 24, loc=(0, 0, -300)) for m in hc[2:]]
    for q in pts:
        x, y = q[:2]; k = q[2] if len(q) > 2 else R.randrange(8); zz = (-1.9 if z is None else z)+R.uniform(-.04, .1)*s; t = R.uniform(-.16, .16)
        dup(COIN[k], (x, y, zz), (0, t, R.uniform(-.35, .35)), s)
        if storm and R.random() < .75 or not storm and hats and R.random() < (.3 if G != "surf" else .13): h = R.choice(HAT); dup(h, (x+.42*s*sin(t)*(not storm), y, zz+(.4 if not storm else .02)*s), (0, t, 0), s)
def storms(xs, y=46):
    ltn = mat("#e8f0ff", emit=40); q = random.Random(11)
    for x0 in xs:
        p = Vector((x0, y, 27)); L = [p]
        while p.z > 2: p = p+Vector((q.uniform(-1.5, 1.5), 0, -q.uniform(1, 2.2))); L.append(p)
        cable(L, .15, ltn); k = L[5]; cable([k, k+Vector((2, 0, -1.6)), k+Vector((2.8, 0, -3.6)), k+Vector((4.4, 0, -5))], .07, ltn)
    for i in range(16): smoke((-38+i*5, y+6+(i % 3)*4, 19+(i % 4)*1.6), (7, 3, 2.8), 1.4, "#8a86b8", 1.4, i)
def stage(y, w, z0, z1, floor=-.6):
    """a main stage with a screen: w half width, screen from z0 to z1"""
    box(-w-3, w+3, y-3, y+4, -2.4, floor, deck, .08); box(-w-3, w+3, y-3.1, y-2.95, floor-.24, floor-.02, mat("#ff9ad8" if not storm else "#7a9aff", emit=5), .02)
    for d in (-1, 1):
        truss((d*(w+1.7), y-1, floor), (d*(w+1.7), y-1, z1+1.5), .7, 18); [box(d*(w+4.6)-1.3, d*(w+4.6)+1.3, y-2, y, -2.2+k*1.75, -.55+k*1.75, mat("#17151f", .5), .08) for k in range(6)]; [cyl((d*(w+4.6)+e, y-2.04, -1.4+k*1.75), (d*(w+4.6)+e, y-1.98, -1.4+k*1.75), .5, mat("#4a4658", .4)) for k in range(6) for e in (-.62, .62)]
    truss((-w-2, y-1, z1+1.2), (w+2, y-1, z1+1.2), .7, 30); box(-w-.15, w+.15, y+.3, y+.7, z0-.15, z1+.15, tr, .06); box(-w, w, y+.2, y+.6, z0, z1, mat("#1a0f30", .7), .05)
    cl = ["#ff5ab0", "#ffb04a", "#5ad0ff", "#a86aff"]
    for i in range(10): x = -w+i*2*w/9; cyl((x, y-1.2, z1+.8), (x, y-1.6, z1+.2), .26, dark, .36); ball((x, y-1.6, z1+.2), .24, mat(cl[i % 4], emit=6), n=12)
    P.update(sl=(-w, y+.2, z1), sr=(w, y+.2, z0))
def floatie(i, loc, tilt=0):
    """eight pool toys, one each"""
    m = lambda c: mat(c, .22, coat=1); O = []; T = lambda c, r=1.0, t=.36, s=(1, 1, 1), z=0: O.append(torus((0, 0, z), r, t, m(c))) or O[-1]; B = lambda p, r, c, s=(1, 1, 1), rot=None: O.append(ball(p, r, m(c), s, rot=rot)) or O[-1]
    def neck(pts, r, c): o = cable(pts, r, m(c)); O.append(o); [B(p, r, c) for p in pts]
    def eyes(x, y, z, r=.075, g=.3): [B((x, y+d*g, z), r, "#15161c") for d in (-1, 1)] if False else B((x, y-g, z), r, "#15161c")
    arc = lambda pts, k=16: [Vector(pts[0])*(1-t)**3+Vector(pts[1])*3*t*(1-t)**2+Vector(pts[2])*3*t*t*(1-t)+Vector(pts[3])*t**3 for t in (j/k for j in range(k+1))]
    if i == 0: # doughnut
        T("#e8a860"); O.append(torus((0, 0, .1), 1.0, .33, m("#ff8ac8"))); q = random.Random(3)
        for _ in range(70):
            a = q.uniform(0, 2*pi); b = q.uniform(.1, 2.6); r = 1+.34*cos(b); p = Vector((r*cos(a), r*sin(a), .1+.34*sin(b))); d = Vector((q.uniform(-1, 1), q.uniform(-1, 1), .1)).normalized()*.07; O.append(cyl(p-d, p+d, .028, m(q.choice(("#fff", "#ffd23f", "#5ad0ff", "#8a4aff"))), n=8))
    if i == 1: # shark
        T("#5a86b8"); B((-1.25, -.1, .28), .48, "#5a86b8", (1.25, .8, .75)); B((-1.4, -.12, .14), .42, "#f4f8ff", (1.1, .82, .5)); B((-1.45, -.45, .42), .07, "#15161c"); O.append(cyl((1.1, 0, .2), (1.55, 0, 1.0), .3, m("#4a76a8"), .02, 24))
    if i == 2: # watermelon
        T("#2fa04a"); O.append(torus((0, 0, .09), .97, .31, m("#ff4a5a"))); [B((.98*cos(a*.45), .98*sin(a*.45), .4), .055, "#201018", (1, 1.5, .5)) for a in range(14)]
    if i == 3: # rubber duck
        T("#ffd23f"); B((-1.2, -.1, .75), .47, "#ffd23f"); B((-1.62, -.15, .68), .2, "#ff8a1e", (1.5, 1, .5)); B((-1.38, -.5, .9), .07, "#15161c"); B((1.25, 0, .3), .3, "#ffd23f", (1.3, .7, .8), (0, -.6, 0))
    if i == 4: # flamingo
        T("#ff7ab8"); neck(arc([(-1.1, -.1, .1), (-1.9, -.1, .8), (-1.0, -.1, 1.2), (-1.35, -.1, 1.75)]), .16, "#ff7ab8"); B((-1.45, -.1, 1.82), .27, "#ff7ab8"); O.append(cyl((-1.62, -.1, 1.8), (-1.95, -.1, 1.55), .14, m("#fff"), .06, 20)); B((-1.95, -.1, 1.53), .09, "#15161c"); B((-1.52, -.33, 1.9), .05, "#15161c")
    if i == 5: # dinghy
        a = T("#ff7a1e", 1.0, .36); a.scale = (1.3, .95, 1); b_ = torus((0, 0, .1), 1.0, .37, m("#fff4e0")); b_.scale = (1.28, .93, .35); O.append(b_)
    if i == 6: # life ring, red and white
        T("#f4f4f8"); [O.append(q) for q in ()]
        for k in range(4):
            a0 = k*pi/2+.4; O.append(cable([(cos(a0+t*.09)*1.0, sin(a0+t*.09)*1.0, 0) for t in range(8)], .385, m("#e0262f")))
    if i == 7: # swan
        T("#fdfdff"); neck(arc([(-1.1, -.1, .1), (-1.8, -.1, .6), (-.9, -.1, 1.0), (-1.25, -.1, 1.5)]), .19, "#fdfdff"); B((-1.32, -.1, 1.56), .29, "#fdfdff"); O.append(cyl((-1.5, -.1, 1.52), (-1.86, -.1, 1.38), .13, m("#ff8a1e"), .05, 20)); B((-1.4, -.36, 1.64), .055, "#15161c")
    g = group(O, loc, (tilt, tilt*.8, 0)); return g

# ============ 1 Crowd Surf: eight pool toys on top of a sea of chips, first to the stage headlines ============
if G == "surf":
    hills(34); tents(26, 34, 56, 46, 17); [flag(-30+i*5, 26+(i % 3)*3, 9, CC[i % 8]) for i in range(13) if abs(-27.5+i*5) > 15]
    if PH:
        stage(17, 6.5, 2.6, 8.2, -.8); cam = Vector((0, -14, 5.2)); at_ = (0, 6, 1.7); bump = lambda x, y: 0
        me_ = (0, -.9); pos = {1: me_, 6: (-2.9, 4.2), 0: (3.1, 7)}
    else:
        stage(18, 11.5, -.9, 6.7, -1.9); cam = Vector((0, -17, 6.5)); pit = math.radians(14.2); at_ = (0, -17+cos(pit), 6.5-sin(pit))
        prog = [.55, .98, .16, .45, .36, .28, .78, .05] if not storm else [.62, .45, .30, .52, .40, .22, .97, .12]
        pos = {}
        for i, q in enumerate(prog): y = -.8+q*12; pos[i] = ((-610+i*174.3)*(1-.12*q)*((y+17)*cos(pit)+7.1*sin(pit))/1333, y)
    bump = lambda x, y: .16*sin(x*.8+y*.5)+.12*sin(y*.9-x*.3)
    pts = []; y = -12.5 if PH else -8.5
    while y < 14.5:
        w = (y+(22 if PH else 24))*.68; n = int(2*w/.98); pts += [(-w+2*w*(j+.5*(int(y*10) % 2))/n+R.uniform(-.2, .2), y+R.uniform(-.18, .18)) for j in range(n+1)]; y += .8
    for p in pts: folk([p], 1.12, -1.75+bump(*p)*.6)
    for i, (x, y) in pos.items():
        z = -.62+bump(x, y)*.6; floatie(i, (x, y, z), .05*(-1)**i).scale = (.88,)*3 if not PH else (1,)*3; P[f"p{i}"] = (x, y-.35, z+.02); P[f"r{i}"] = (x+1, y-.35, z+.02)
    if storm: storms((-20, 23), 52)
    light("AREA", (0, -14, 14), (0, 2, -2), 2600 if not storm else 1900, "#ffe6d8" if not storm else "#b8c8ff", 18, 6); light("AREA", (0, 14, 12), (0, 0, -2), 2600, "#ff7ac0" if not storm else "#7a8aff", 18, 3); light("SUN", (6, 30, 8), (0, 0, 0), 1.8 if not storm else .5, "#ff9a6a" if not storm else "#8a9aff", 6)
    camera(cam, at_, 34 if PH else 30)

# ============ 2 The Tower: climb the lighting tower, but lightning likes whoever is highest ============
if G == "tower":
  if LIVE != "trig":
    hills(22); tents(34 if LIVE != "tback" else 46, 24, 50, 44, 0); [flag(-34+i*4.4, 17+(i % 3)*3, 8, CC[i % 8]) for i in range(16)]
  if LIVE != "tback":
    cx = 4.6 if not PH else 0; step = .80 if not PH else 2.5; z0 = -.96 if not PH else -2.0; wood = mat("#b9824c", .7, noise=.25, nscale=3); hw = 2.3 if not PH else 1.75
    lv = 8; top = z0+step*lv+.5
    for x in (-hw, hw):
        for y in (0, 2.2): truss((cx+x, y, -2.4 if LIVE != "trig" else -1.25), (cx+x, y, top), .3, 40 if not PH else 26)
    for i in range(8):
        z = z0+step*(i+.55); d = -1 if i % 2 else 1; a, b = (cx+d*hw-1.55, cx+d*hw+1.55) if not PH else (cx+d*1.05-1.35, cx+d*1.05+1.35)
        box(a, b, -1.25, 1.4, z-.1, z, wood, .03); box(a, b, -1.3, -1.24, z-.16, z+.03, mat("#ff9ad8" if not storm else "#7a9aff", emit=1.6), .01); P[f"p{i}"] = ((a+b)/2, -.7, z); P[f"r{i}"] = ((a+b)/2+1, -.7, z)
        for s in (0,): # a ladder up the middle
            for x in (-.32, .32): cyl((cx+x, .3, z-step*.6), (cx+x, .3, z+step*.5), .05, gold, n=10)
            for k in range(4 if not PH else 7): zz = z-step*.6+k*step/(4 if not PH else 7); cyl((cx-.32, .3, zz), (cx+.32, .3, zz), .035, gold, n=8)
    for d in (-1, 1): [cyl((cx+d*(.5+j*.75)*hw/2.3, -.2, top+.1), (cx+d*(.5+j*.75)*hw/2.3+d*.25, -.7, top+.55), .2, dark, .3) for j in range(3)]; [ball((cx+d*(.5+j*.75)*hw/2.3+d*.25, -.7, top+.55), .2, mat(["#ff5ab0", "#ffb04a", "#5ad0ff"][j], emit=8), n=12) for j in range(3)]
    truss((cx-hw-.3, 0, top), (cx+hw+.3, 0, top), .34, 14); P["top"] = (cx, 0, top+.5)
    if LIVE == "trig": [box(cx+x-.42, cx+x+.42, y-.42, y+.42, -1.32, -1.2, tr, .03) for x in (-hw, hw) for y in (0, 2.2)]
    if not PH and not LIVE:
        folk([(R.uniform(-15, 15), R.uniform(-5, -3)) for _ in range(90)], 1.05, -2.35)
        if storm:
            ltn = mat("#eef4ff", emit=60); q = random.Random(5); p = Vector((cx-3, 3, 16)); L = [p]; tgt = Vector(P["p7"])+Vector((.5, 1, 1.4))
            for k in range(1, 8): L.append(p.lerp(tgt, k/8)+Vector((q.uniform(-.55, .55), 0, 0)))
            L.append(tgt); cable(L, .09, ltn); light("POINT", tuple(tgt+Vector((0, -2, 1))), (0, 0, 0), 900, "#cfe0ff", .5); storms((-24,), 50)
  if LIVE == "tback" and storm:
    for i in range(16): smoke((-46+i*6, 52+(i % 3)*4, 17+(i % 4)*2.4), (8, 3, 3), 1.4, "#8a86b8", 1.4, i)
  if True:
    light("AREA", (-3, -13, 9), (2, 0, 3), 1900 if not storm else 1300, "#ffe0d0" if not storm else "#b8c8ff", 12, 6); light("SUN", (6, 30, 8), (0, 0, 0), 1.6 if not storm else .5, "#ff9a6a" if not storm else "#8a9aff", 6); light("AREA", (8, 6, 12), (4, 0, 2), 900, "#ff7ac0" if not storm else "#7a8aff", 8)
    if PH: camera((0, -15, 7.6), (0, 0, 8.2), 40)
    else: tvcam(4.4, 2.75, 34 if LIVE != "tback" else 34*1600/2120)
  CUT = LIVE == "trig"

# ============ 3 Pull a Crowd: eight little stages, and the fans go wherever the answers are right ============
if G == "crowd":
    hills(26); tents(30, 30, 50, 46, 0); [flag(-34+i*4.4, 22+(i % 3)*2, 8.5, CC[i % 8]) for i in range(16)]
    fans = [18, 34, 9, 16, 12, 10, 25, 5] if not storm else [13, 20, 6, 11, 17, 7, 38, 3]; XC = [-9.1+i*2.6 for i in range(8)] if not PH else [0]
    if PH: fans = [30]
    for i, x in enumerate(XC):
        c = CC[i if not PH else 1]; y = 2.2-abs(x)*.0; m = mat(c, .75); k = 1 if not PH else 1.5; g = []
        def st():
            box(-1.12, 1.12, -.8, .9, 0, .5, deck, .05); box(-1.12, 1.12, -.86, -.79, .36, .5, mat("#ff9ad8" if not storm else "#7a9aff", emit=5), .01)
            for d in (-1, 1): [cyl((d*1.04, yy, .4), (d*1.04, yy, 2.95), .05, tr, n=10) for yy in (-.7, .8)]
            for s in range(8): # striped awning
                a, b = -1.24+s*.31, -1.24+(s+1)*.31; h = lambda q: 3.3-.42*(q/1.24)**2; me = bpy.data.meshes.new("aw"); me.from_pydata([(a, -.95, h(a)), (b, -.95, h(b)), (b, .95, h(b)+.15), (a, .95, h(a)+.15), (a, -.98, h(a)-.3), (b, -.98, h(b)-.3)], [], [(0, 1, 2, 3), (4, 5, 1, 0)]); me.materials.append(m if s % 2 else white); link(bpy.data.objects.new("aw", me))
            box(-1.1, 1.1, .82, .9, .5, 3.0, mat("#3a1a5a", .8), .02); [ball((-.9+q*.36, -1.0, 2.62), .06, mat("#ffe0a0", emit=16), n=10) for q in range(6)]
        e = group(new(st), (x, y, -2.3)); e.scale = (k,)*3; P[f"p{i}"] = (x, y-.35*k, -2.3+.5*k); P[f"r{i}"] = (x+1, y-.35*k, -2.3+.5*k)
        pts = []
        for n in range(fans[i]): r, q = divmod(n, 5); pts.append((x+(q-2+(.25 if r % 2 else -.25))*(.46 if not PH else .85)+R.uniform(-.06, .06), y-1.7*k-r*(.55 if not PH else .8)+R.uniform(-.06, .06)))
        for p in pts: folk([p], .56 if not PH else 1, -2.02 if not PH else -1.85)
        P[f"f{i}"] = (x, y-1.8*k, -2.3)
    if storm: storms((-22, 24), 48)
    light("AREA", (0, -13, 12), (0, 0, -1), 2300 if not storm else 1500, "#ffe6d8" if not storm else "#b8c8ff", 18, 6); light("AREA", (0, 9, 10), (0, 0, -1), 1200, "#ff7ac0" if not storm else "#7a8aff", 18, 3); light("SUN", (6, 30, 8), (0, 0, 0), 1.6 if not storm else .5, "#ff9a6a" if not storm else "#8a9aff", 6)
    if PH: camera((0, -14, 6), (0, 0, .4), 40)
    else: camera((0, -17, 5), (0, -17+cos(.3), 5-sin(.3)), 30)
if CUT: bpy.context.scene.render.film_transparent = True
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
