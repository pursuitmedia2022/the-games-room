# Close Call replacement ideas. python cc.py <name> <scale%> <samples> <outdir>   worlds: house circus ice, each with 1, 2 (TV) or p (phone)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
PART = name in ("ring", "phone", "hole") or name[:3] in ("can", "tgt"); PH = name.endswith("p") or name == "phone"; W, H = (780, 1688) if PH else (1600, 900)
if name == "ring": W, H = 2000, 1260
reset(); P = {}; EXPO = 0; CUT = False; CROP = None
G, N = ("circus", name) if PART else (name[:-1], name[-1]); cos, sin, pi = math.cos, math.sin, math.pi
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


NX = lambda n: -8.6+(n-100)*.05733                       # where a guess from 100 to 400 stands
GUESS = [160, 206, 268, 240, 110, 300, 390, 340]; ANS = 206
def tilt(o, p, r): e = group(o, p, r); return e

# ============ 1. The falling house: only the open window is safe ============
if G == "house":
    down = N == "2"; sky([(0, "#ffe0a8"), (.1, "#ffc58a"), (.35, "#7fc4e8"), (1, "#2f86c8")], .8)
    dirt = mat("#c99a62", .95, noise=.25, nscale=1.4, c2="#ddb47c", bump=.35); ground(lambda x, y: -1.2+.03*sin(x*1.7+y)+max(0, y-24)*.05, -70, 70, -18, 90, dirt, 160, 120)
    bd = [mat(c, .75, noise=.22, nscale=3, bump=.15) for c in ("#d9543a", "#cf4b33", "#e0604a")]; cream = mat("#fff0d2", .6, noise=.08); raw = [mat(c, .85, noise=.35, nscale=4, bump=.2) for c in ("#b06a3c", "#9f5c32", "#bd7846")]; stud = mat("#e0b070", .85, noise=.3, nscale=5); teal = mat("#1f7a80", .5, coat=.3); glass = mat("#20405a", .1, coat=1)
    FW, FH, FY = 9.6, 8.4, 4.6; hu = NX(ANS); hv = FY-.1; hw, hh = 1.12, 1.25
    def facade(hole):
        n = 21; dv = FH/n
        for k in range(n):                                # the boards, with a gap where the open window is
            z0, z1 = k*dv, (k+1)*dv-.02; cut = hole and z1 > hv-hh and z0 < hv+hh
            for a, b in (((-FW, hu-hw), (hu+hw, FW)) if cut else ((-FW, FW),)): box(a, b, -.09, 0, z0, z1, bd[k % 3], .015); box(a, b, .0, .1, z0, z1, raw[(k*7) % 3], .015)
        if hole:
            for a, b, c, d in ((hu-hw-.22, hu+hw+.22, hv+hh, hv+hh+.24), (hu-hw-.22, hu+hw+.22, hv-hh-.24, hv-hh), (hu-hw-.22, hu-hw, hv-hh, hv+hh), (hu+hw, hu+hw+.22, hv-hh, hv+hh)): box(a, b, -.2, .22, c, d, cream, .03)
        for x in [-FW+.15+i*1.6 for i in range(13)]:      # timber frame on the back
            if hole and abs(x-hu) < hw+.3: [box(x-.1, x+.1, .1, .34, a, b, stud, .02) for a, b in ((0, hv-hh-.24), (hv+hh+.24, FH))]
            else: box(x-.1, x+.1, .1, .34, 0, FH, stud, .02)
        for z in (.12, FH-.12): box(-FW, FW, .1, .36, z-.1, z+.1, stud, .02)
        box(-FW-.35, FW+.35, -.5, .3, FH, FH+.35, cream, .06); box(-FW-.2, FW+.2, -.35, .2, FH-.3, FH, teal, .04); [box(x-.12, x+.12, -.42, -.05, FH-.8, FH-.28, cream, .05) for x in [-FW+.4+i*1.15 for i in range(17)]]
        for d in (-1, 1): box(d*FW-.22, d*FW+.22, -.2, .14, 0, FH, cream, .04)
        if not hole:                                      # doors and shop windows along the bottom, a long sign over the top floor
            for i, x in enumerate((-7.6, -4.6, 0, 4.6, 7.6)):
                w = 1.0 if i != 2 else 1.25; box(x-w-.18, x+w+.18, -.2, 0, 0 if i == 2 else .7, 3.1, cream, .04); box(x-w, x+w, -.25, -.1, .1 if i == 2 else .88, 2.92, glass if i != 2 else teal, .03)
                if i != 2: box(x-.04, x+.04, -.29, -.1, .88, 2.92, cream, .01); box(x-w, x+w, -.29, -.1, 1.9, 1.98, cream, .01)
                else: [box(x+d*.62-.5, x+d*.62+.5, -.3, -.2, .5, 2.3, bd[1], .05) for d in (-1, 1)]
            box(-FW+.1, FW-.1, -.16, 0, 3.3, 3.5, cream, .04)
    # the rooms behind, open like a dolls' house
    wp = ["#e88aa0", "#5aa8a0", "#e8b84a", "#7f8ad0", "#8ab86a"]; wf = mat("#8a5630", .5, noise=.35, nscale=2, coat=.3); D0, D1 = FY+.35, FY+5.5
    for f in (0, 1):
        z = -1.2+f*4.1
        box(-9.4, 9.4, D0, D1, z-.12, z+.1, wf, .02); box(-9.4, 9.4, D0, D1, z+3.85, z+4.0, cream, .02)
        for i in range(5):
            x0 = -9.3+i*3.72; c = wp[(i+f*2) % 5]; m = texmat(tex(lambda u, v: (col(c)*(1-.16*((u*9) % 1 < .45))[..., None])), .85); box(x0, x0+3.72, D1-.1, D1, z+.1, z+3.85, m, 0, uv=3.75); box(x0-.06, x0+.06, D0, D1, z+.1, z+3.85, m if i else cream, .01, uv=3.75); box(x0, x0+3.72, D1-.18, D1-.1, z+.1, z+.35, cream, .01)
            light("AREA", (x0+1.86, D0+1.6, z+3.7), (x0+1.86, D0+2.5, z), 90 if down else 40, "#ffe0b0", 1.8); ball((x0+1.86, D0+2.2, z+3.35), .2, mat("#fff0c8", emit=7), n=16); cyl((x0+1.86, D0+2.2, z+3.5), (x0+1.86, D0+2.2, z+3.9), .02, dark)
    box(9.28, 9.4, D0, D1, -1.2, 6.9, cream, .02); box(-9.4, -9.28, D0, D1, -1.2, 6.9, cream, .02)
    if down:
        rx = lambda i: -9.3+i*3.72+1.86; Y = D0+2.9; w2 = mat("#6b3a1e", .4, coat=.6, noise=.3); wt = mat("#fffaf2", .2, coat=1); z1 = 3.0
        x = rx(0); box(x-1.3, x+1.3, Y-.6, Y+1.4, z1, z1+.7, w2, .06); box(x-1.25, x+1.25, Y-.65, Y+1.3, z1+.6, z1+.95, mat("#4a78c8", .9), .15); box(x-1.3, x-1.1, Y-.6, Y+1.4, z1, z1+1.9, w2, .06); box(x-1.0, x-.4, Y-.3, Y+1, z1+.9, z1+1.2, wt, .12)
        x = rx(1); [ball((x, Y, z1+.75), 1.0, wt, (1.25, .75, .7), 32)]; box(x-1.2, x+1.2, Y-.8, Y+.8, z1+.95, z1+1.6, mat(wp[3], .9), 0) if 0 else None; [ball((x+R.uniform(-.9, .9), Y+R.uniform(-.5, .3), z1+1.4+R.uniform(0, .3)), R.uniform(.15, .3), mat("#fff", .4), n=14) for _ in range(16)]
        x = rx(2); box(x-1.0, x+1.0, Y+.6, Y+1.4, z1+.05, z1+2.6, w2, .05); [box(x-.85+k*.24, x-.68+k*.24, Y+.5, Y+.7, z1+.4+j*.75, z1+.95+j*.75, mat(R.choice(("#c8323a", "#2f7ab0", "#e8b83a", "#3f8a4a")), .7), .02) for k in range(7) for j in range(3)]
        x = rx(3); cyl((x, Y, z1+.1), (x, Y, z1+1.1), .1, w2); cyl((x, Y, z1+1.1), (x, Y, z1+1.2), 1.1, w2); [cyl((x+q, Y-.2, z1+1.2), (x+q, Y-.2, z1+1.55), .16, wt) for q in (-.4, .4)]
        x = rx(4); box(x-1.2, x+1.2, Y, Y+1.2, z1+.1, z1+.9, mat("#c8323a", .85), .2); box(x-1.2, x+1.2, Y+.8, Y+1.3, z1+.5, z1+1.8, mat("#c8323a", .85), .2)
        x = rx(0); box(x-1.3, x+1.3, Y+.3, Y+1.3, -1.1, .7, w2, .05); box(x-1.2, x+1.2, Y-.1, Y+.4, -.1, .05, wt, .02); [box(x-1.1+k*.32, x-.98+k*.32, Y-.1, Y+.2, .05, .1, dark, 0) for k in range(7)]
        x = rx(4); box(x-1.1, x+1.1, Y+.3, Y+1.2, -1.1, 0, teal, .06); ball((x, Y+.7, .35), .4, brass)
    P0 = (0, FY, -1.2)
    if N == "1":
        group(new(lambda: facade(False)), P0, (.17, 0, 0)); P["sg"] = (0, FY-.25-6.0*sin(.17), -1.2+6.0*cos(.17))
        for x in (-8.6, 8.6): cyl((x, -.6, -1.2), (x, FY-5.2*sin(.17)-.2, -1.2+5.2*cos(.17)), .13, stud); 
        for x in (-6.2, 6.4): cyl((x, .4, -1.2), (x+.25, 2.1, .9), .11, stud); cyl((x+.25, 2.0, .8), (x, FY-3.6*sin(.17)-.2, -1.2+3.6*cos(.17)), .11, stud, .05)
        for i in range(46): x = R.uniform(-9, 9); z = R.uniform(-.6, 6); box(-.18, .18, -.03, .03, -.05, .05, raw[i % 3], .01, rot=(R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3))).location = (x, FY-1.9-R.uniform(0, 1.4), z)
    elif down:
        group(new(lambda: facade(True)), (0, FY, -1.02), (pi/2-.012, 0, 0)); 
        for i in range(70): x = R.uniform(-10, 10); y = R.uniform(-5.2, FY); a = R.uniform(.12, .5); box(-a, a, -.05, .05, -.02, .02, raw[i % 3], .01, rot=(R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(0, 3))).location = (x, y, -.62)
        dk = mat("#1a0f08", .9)
        for i, g in enumerate(GUESS):
            x = NX(g); y = .1+(.75 if i % 2 else -.55)*(i != 1); P[f"l{i}"] = (x, y, -.6 if i != 1 else -1.15)
            if i == 1: continue
            o = lathe([(0, 0), (.78, 0)], dk, 12, loc=(x, y, -.645)); [box(-.08, .08, -.34, .34, -.02, .03, raw[k % 3], .01, rot=(R.uniform(.5, 1.0), 0, k*pi/5-pi/2)).__setattr__("location", (x+.86*cos(k*pi/5), y+.86*sin(k*pi/5), -.5)) for k in range(10)]
        for x, y, s in ((-10.6, -3, 1), (10.6, -3.4, 1.1), (-5, -5.3, .7), (4.4, -5.4, .8), (0, -5.5, .7), (-11, 2, 1.2), (11, 2, 1.2)): smoke((x, y, -.6), (2.2*s, 1.3*s, .9*s), 1.1, "#e8cfa0", 1.8, int(x*3))
    else:
        group(new(lambda: facade(False)), P0, (.2, 0, 0))
    if not PH:
        for d in (-1, 1):                                 # the rest of the street
            for k, (c, w, h) in enumerate((("#5a8a9a", 5, 6.2), ("#d8a84a", 5.5, 7.4), ("#8a6aa0", 5, 5.6))):
                x = d*(13.6+k*5.6); m = mat(c, .8, noise=.2, nscale=3); box(x-w/2, x+w/2, 6+k, 14, -1.3, h, m, .05); box(x-w/2-.2, x+w/2+.2, 5.8+k, 6.1+k, h, h+.35, cream, .05); [box(x+q*1.25-.55, x+q*1.25+.55, 5.9+k, 6.05+k, z, z+1.6, cream, .03) and box(x+q*1.25-.42, x+q*1.25+.42, 5.84+k, 6.0+k, z+.13, z+1.47, glass, .01) for q in (-1, 1) for z in (.3, 3.3)]
        for i in range(41): x = -8.6+i*.43; k = i % 10 == 0; (N == "1") and box(x-.03-.02*k, x+.03+.02*k, -2.75-(.35 if k else .15), -2.5, -1.19, -1.13, mat("#fff8e8", .8, emit=.4), 0)
        P.update({f"p{i}": (x, -1.4, -1.15) for i, x in enumerate(XS)}); P.update({f"t{i}": (-8.6+i*4.3, -3.4, -1.15) for i in range(5)})
    light("SUN", (-7, -9, 9), (0, 0, 0), 3.6, "#ffe6bc", 2); light("AREA", (0, -14, 8), (0, 2, 1), 700, "#fff0dc", 14, 5)
    if PH: P["p"] = (0, -1.4, -1.15); camera((0, -15, 3.2), (0, 0, 1.7), 40)
    elif down: camera((0, -18.5, 8.6), (0, .6, 1.5), 31); P["w"] = (hu, .1, -1.15)
    else: tvcam(4.9, 1.95, 31.5)

# ============ 2. The human cannonballs: eight cannons, one very small paddling pool ============
if G == "circus":
    sky([(0, "#4a1030"), (1, "#1a0618")], .5); red = mat("#d3232f", .85); crm = mat("#fff0d4", .85); saw = mat("#d8a860", .95, noise=.35, nscale=2.2, c2="#ecc684", bump=.5)
    CUT = name == "hole" or name[:3] in ("can", "tgt")     # one piece on its own, see-through round it
    if not CUT: ground(lambda x, y: -1.2+.03*sin(x*2+y*3), -30, 30, -16, 24, saw, 140, 90)
    def arc(prof, m, cx, cy, a0=-.1, n=80):
        A = [a0+(pi-2*a0)*i/n for i in range(n+1)]; k = len(prof); V = [(cx+r*cos(a), cy+r*sin(a), z) for r, z in prof for a in A]; me = bpy.data.meshes.new("a"); me.from_pydata(V, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(k-1) for i in range(n)]); me.materials.append(m); return link(bpy.data.objects.new("a", me))
    CX, CY, TR, TZ = 0, 6, 19, 7.5; bl = mat("#ffdf9a", emit=11); q = random.Random(5)
    if not CUT:
        n = 48; CX, CY, TR, TZ = 0, 6, 19, 7.5                # the big top, striped to a point
        for i in range(n):
            a0, a1 = 2*pi*i/n, 2*pi*(i+1)/n; V = []; F = []
            prof = [(TR, -1.5), (TR, TZ)]+[(TR*(1-t), TZ+12*t**1.25) for t in (.1, .25, .4, .55, .7, .85, .97)]
            for r, z in prof: V += [(CX+r*cos(a0), CY+r*sin(a0), z), (CX+r*cos(a1), CY+r*sin(a1), z)]
            for j in range(len(prof)-1): F.append((2*j, 2*j+1, 2*j+3, 2*j+2))
            if sin((a0+a1)/2) < -.55: F = F[2:]               # leave the front open for the camera
            me = bpy.data.meshes.new("s"); me.from_pydata(V, [], F); me.materials.append(red if i % 2 else crm); link(bpy.data.objects.new("s", me))
        bl = mat("#ffdf9a", emit=11); hc = [mat(c, .85) for c in ("#7a4a9a", "#b0508a", "#4a58b0", "#c87a4a", "#3f8a8a")]; q = random.Random(5)
        for r in range(5):                                    # the crowd, in rows
            R0, z = 11.4+r*1.35, .4+r*.95; arc([(R0-.75, -1.2), (R0-.75, z-.55), (R0+.75, z-.55)], mat("#7a1c2c" if r % 2 else "#8c2434", .8), CX, CY)
            m = int(R0*4.2)
            for i in range(m):
                a = 2*pi*i/m+q.uniform(-.03, .03)
                if sin(a) < -.1: continue
                ball((CX+R0*cos(a), CY+R0*sin(a), z+q.uniform(-.08, .1)), .42, hc[q.randrange(5)], n=12)
        arc([(9.9, -1.2), (9.9, -.45), (10.5, -.45), (10.5, -1.2)], mat("#1f4fb0", .4, coat=.6), CX, CY-1)
        [ball((CX+9.85*cos(a), CY-1+9.85*sin(a), -.8), .13, bl, n=10) for a in [i*2*pi/60 for i in range(60)] if sin(a) > -.1]
        for d in (-1, 1): 
            for y in (11,): cyl((d*7.8, y, -1.2), (d*7.8, y, 17), .24, mat("#f0c050", .35, .7)); 
        for k in range(7): a = pi*(.08+.14*k); bulbs((0, 6, 15.5), (17*cos(a), 6+17*sin(a), 7.6), 15, .8, r=.12, e=12)
        bulbs((-15, 3, 8.2), (0, 3.5, 9.4), 20, 1.0, r=.11); bulbs((0, 3.5, 9.4), (15, 3, 8.2), 20, 1.0, r=.11)
        light("AREA", (0, -2, 6), (0, 12, 2.5), 900, "#ffd0a0", 14)
    cc = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]
    def cannon(x, y, c, s=1):
        m = mat(c, .25, coat=1); sm = mat("#fff4dc", .4)
        def barrel():
            lathe([(0, -1.0), (.5, -.95), (.78, -.55), (.82, 0), (.72, .9), (.68, 1.5), (.86, 1.55), (.9, 1.75), (.86, 1.95), (.66, 1.95), (.6, 1.4), (.6, .3), (0, .3)], m); [torus((0, 0, z), r, .06, gold) for z, r in ((-.45, .8), (.35, .8), (1.0, .72))]; [ball((.79*cos(a), .79*sin(a), 0), .1, sm, n=10) for a in [i*pi/5 for i in range(10)]]; torus((0, 0, 1.95), .76, .07, gold)
        group(new(barrel), (x, y, -.1), (.16, 0, 0)).scale = (s, s, s)
        for d in (-1, 1):
            w = new(lambda: (torus((0, 0, 0), .5, .09, m, (0, pi/2, 0)), [cyl((0, 0, 0), (0, .48*cos(k*pi/4), .48*sin(k*pi/4)), .04, gold) for k in range(8)], ball((0, 0, 0), .13, gold, n=14))); group(w, (x+d*.92*s, y, -1.2+.58*s)).scale = (s, s, s)
    def tub(x, y, z, r, c="#2f8fe0"):
        lathe([(0, 0), (r, 0), (r*1.06, .3), (r, .62), (r*.86, .62), (r*.84, .3), (0, .3)], mat(c, .3, coat=1), loc=(x, y, z)); [torus((x, y, z+h), r*1.02, .1, mat(k, .3, coat=1)) for h, k in ((.12, "#ffd23f"), (.36, "#ff5a7a"), (.6, "#ffd23f"))]; lathe([(r*.86, .5), (0, .5)], mat("#6fd8ff", .05, coat=1, bump=.5, nscale=4, emit=.25), loc=(x, y, z))
    PC = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]   # theme.css --p1 to --p8
    def rimpts(x, y, z, r): P.update(l=(x-r, y, z), r=(x+r, y, z), f=(x, y-r, z), b=(x, y+r, z))
    if N[:3] == "can":
        cannon(0, -.6, PC[int(N[3])], 1); c, k = cos(.16), sin(.16); P.update(l=(-.68, -.6-1.95*k, -.1+1.95*c), r=(.68, -.6-1.95*k, -.1+1.95*c), f=(0, -.6-1.95*k-.68*c, -.1+1.95*c-.68*k), b=(0, -.6-1.95*k+.68*c, -.1+1.95*c+.68*k), base=(0, -.6, -1.2)); CROP = (640, 380, 960, 800)
    elif N[:3] == "tgt":
        k = int(N[3]); wt = mat("#6fd8ff", .05, coat=1, bump=.5, nscale=4, emit=.25); y = .2; z = -1.2; CROP = (560, 480, 1040, 800); P["base"] = (0, y, z)
        if k == 0: tub(0, y, z, 1.3); rimpts(0, y, z+.62, 1.3*.93)
        elif k == 1:
            en = mat("#fffaf2", .12, coat=1); o = lathe([(0, .22), (.62, .22), (.86, .5), (.98, 1.05), (1.1, 1.12), (1.1, 1.2), (.96, 1.2), (.9, 1.05), (0, 1.0)], en); w = lathe([(.92, 1.02), (0, 1.02)], wt); [setattr(p, "scale", (1.28, .8, 1)) or setattr(p, "location", (0, y, z)) for p in (o, w)]
            [ball((q[0], y+q[1], z+.14), .17, gold, (1, 1, 1.1)) for q in ((-.72, -.42), (.72, -.42), (-.72, .42), (.72, .42))]; [cyl((1.24, y+d, z+1.15), (1.24, y+d, z+1.5), .05, gold) and ball((1.24, y+d, z+1.55), .1, gold) for d in (-.18, .18)]; cable([(1.3, y, z+1.1), (1.3, y, z+1.75), (1.12, y, z+1.86), (.96, y, z+1.72)], .07, gold)
            for _ in range(26): a = q.uniform(0, 6.3); r = q.uniform(.5, .95); ball((1.1*r*cos(a), y+.68*r*sin(a), z+1.06), q.uniform(.08, .17), mat("#ffffff", .3, coat=.6), n=14)
            P.update(l=(-1.2, y, z+1.2), r=(1.2, y, z+1.2), f=(0, y-.75, z+1.2), b=(0, y+.75, z+1.2))
        elif k == 2:
            tin = mat("#d6dee6", .22, .85); lathe([(0, 0), (.46, 0), (.7, 1.0), (.75, 1.02), (.75, 1.08), (.67, 1.08), (.64, .9), (0, .9)], tin, loc=(0, y, z)); lathe([(.572, .42), (.655, .78)], mat("#d3202c", .3, coat=1), loc=(0, y, z)).scale = (1.012, 1.012, 1); [torus((0, y, z+h), r, .03, tin) for h, r in ((.4, .565), (.8, .662))]; lathe([(.66, .92), (0, .92)], wt, loc=(0, y, z)); cable([(.74*cos(a), y-.25-.5*sin(a), z+1.0-.42*sin(a)) for a in [pi*i/16 for i in range(17)]], .028, tin); rimpts(0, y, z+1.08, .7)
        else:
            ch = mat("#fffdf8", .1, coat=1); bl2 = mat("#1f4fb0", .2, coat=1); lathe([(0, .02), (.5, .02), (.86, .14), (.9, .17), (.86, .19), (.5, .09), (0, .09)], ch, loc=(0, y, z)); torus((0, y, z+.17), .86, .022, gold); lathe([(0, .1), (.24, .1), (.26, .16), (.45, .36), (.55, .72), (.57, .74), (.53, .74), (.43, .4), (0, .4)], ch, loc=(0, y, z)); torus((0, y, z+.735), .553, .02, gold); torus((0, y, z+.6), .528, .03, bl2); lathe([(.51, .64), (0, .64)], mat("#a85a24", .06, coat=1, emit=.12), loc=(0, y, z)); torus((.63, y, z+.46), .19, .05, ch, (pi/2, 0, 0)); rimpts(0, y, z+.74, .54)
    elif N == "hole":
        CROP = (560, 180, 1040, 660); O = (0, 0, 2.6); nk = mat("#0b1236", 1, emit=.8); rr = random.Random(12); npt = 11; pts = []
        for i in range(npt*2): a = i*pi/npt+rr.uniform(-.07, .07); r = (1.55 if i % 2 == 0 else 1.0)*rr.uniform(.9, 1.12); pts.append((r*cos(a), r*sin(a)*.92))
        me = bpy.data.meshes.new("h"); me.from_pydata([(x, 0, O[2]+z) for x, z in pts], [], [tuple(range(len(pts)))]); me.materials.append(nk); link(bpy.data.objects.new("h", me)); st = mat("#fff", emit=8)
        for _ in range(22): a = rr.uniform(0, 6.3); r = rr.uniform(0, .95); ball((r*cos(a), -.03, O[2]+r*sin(a)*.9), rr.choice((.014, .02, .03)), st, n=8)
        ball((-.45, -.02, O[2]+.42), .2, mat("#fff2c8", emit=3), (1, .1, 1))
        for i in range(0, npt*2):                         # the torn cloth, curling out towards us
            p, r2 = pts[i], pts[(i+1) % len(pts)]; m = red if (i//2) % 2 else crm; mx, mz = (p[0]+r2[0])/2, (p[1]+r2[1])/2; L = math.hypot(mx, mz); k = 1+rr.uniform(.45, .75); ps = []
            V = [(p[0]*1.0, .02, O[2]+p[1]), (r2[0], .02, O[2]+r2[1]), ((p[0]+mx)/2*(1+(k-1)*.6), -.34, O[2]+(p[1]+mz)/2*(1+(k-1)*.6)), ((r2[0]+mx)/2*(1+(k-1)*.6), -.34, O[2]+(r2[1]+mz)/2*(1+(k-1)*.6)), (mx*k, -.3, O[2]+mz*k-.05)]
            me = bpy.data.meshes.new("f"); me.from_pydata(V, [], [(0, 1, 3, 2), (2, 3, 4)]); me.materials.append(m); o = link(bpy.data.objects.new("f", me)); d = o.modifiers.new("t", "SOLIDIFY"); d.thickness = .035; d = o.modifiers.new("s", "SUBSURF"); d.levels = 2; d.render_levels = 2; [setattr(p_, "use_smooth", True) for p_ in me.polygons]
    elif N in ("ring", "phone"): pass
    elif N == "1":
        for i, x in enumerate(XS): cannon(x, -.6, cc[i]); P[f"p{i}"] = (x, -1.0, 1.72)
        P["tag"] = (0, -.6, -1.2)
        for i in range(41): x = -8.6+i*.43; k = i % 10 == 0
    elif N == "2":
        cannon(-10.6, 3.5, "#e0262f", 1.1); cannon(10.8, 3.5, "#1f6fe5", 1.1); hx = NX(ANS); tub(hx, .2, -1.2, 1.12)
        for i in range(90): a = q.uniform(0, 2*pi); r = q.uniform(.5, 1.7); h = q.uniform(.1, 2.6)*(1.75-r*.7); ball((hx+r*cos(a), .2+r*sin(a)*.6, -.6+h), q.uniform(.04, .13), mat("#a8e8ff", .05, coat=1, emit=.4), (1, 1, 1.4), 10)
        dk = mat("#8a5a28", .95, noise=.3, bump=.5)
        for i, g in enumerate(GUESS):
            x = NX(g); y = .2+(.5 if i % 2 else -.5)*(i != 1); P[f"l{i}"] = (x, y, -1.05 if i != 1 else -.68)
            if i in (1, 6): continue
            torus((x, y, -1.2), .82, .2, saw); [ball((x+q.uniform(-1.3, 1.3), y+q.uniform(-.9, .6), -1.12), q.uniform(.05, .12), saw, n=8) for _ in range(16)]
        for i in range(41): x = -8.6+i*.43; k = i % 10 == 0; box(x-.03-.02*k, x+.03+.02*k, -2.75-(.35 if k else .15), -2.5, -1.17, -1.1, mat("#d3232f", .8, emit=.3), 0)
        P.update({f"t{i}": (-8.6+i*4.3, -3.4, -1.15) for i in range(5)})
        P["roof"] = (7.0, 10, 9.2)
    elif not CUT: cannon(0, -1.5, "#1f6fe5", 2.0); P["p"] = (0, -2.2, 3.45)
    light("SPOT", (-9, -9, 13), (-1.5, 0, -.5), 3800, "#fff0d0", .6, spot=60); light("SPOT", (9, -9, 13), (1.5, 0, -.5), 3800, "#ffe0f0", .6, spot=60); light("AREA", (0, -12, 6), (0, 2, 1), 700, "#ffe8d0", 14, 4); light("AREA", (0, 6, 14), (0, 9, 0), 1500, "#ffc890", 10); light("AREA", (0, 0, 3), (0, 14, 12), 1100, "#ffb890", 12)
    if N == "hole": camera((0, -19, 2.6), (0, 0, 2.6), 31.5)
    elif N == "ring": camera((0, -19, 4.9), (0, 0, 1.95), 25.2)
    elif PH: camera((0, -15, 3.6), (0, 0, 3.7), 40)
    else: tvcam(4.9, 1.95, 31.5)

# ============ 3. Thin ice: drill where you think the big fish is ============
if G == "ice":
    snow = mat("#eef4ff", .85, noise=.08, nscale=2, bump=.25); under = N != "1"
    sky([(0, "#5a6ab0"), (.12, "#2f3f8a"), (.4, "#141c52"), (1, "#070b28")], .9); stars(200, 90, zmin=8)
    for k, (c, h, yy, z0) in enumerate((("#3affb0", 9, 80, 13), ("#5ad0ff", 7, 84, 17), ("#b06aff", 6, 88, 22))):     # northern lights
        nn = 160; V = []; F = []
        for i in range(nn+1): x = -75+150*i/nn; y = yy+6*sin(i*.09+k*2); z = z0+3.5*sin(i*.05+k)+1.2*sin(i*.16+k*3); V += [(x, y, z), (x+1.5, y, z+h*(1+.35*sin(i*.3+k)))]
        for i in range(nn): F.append((2*i, 2*i+2, 2*i+3, 2*i+1))
        me = bpy.data.meshes.new("a"); me.from_pydata(V, [], F); u = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices: vi = me.loops[li].vertex_index; u.data[li].uv = (vi//2/nn, vi % 2)
        m = bpy.data.materials.new("au"); m.use_nodes = True; nt = m.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"]); a = tex(lambda u, v: ((1-v if 0 else v)**1.6*np.clip((1-v)*6, 0, 1)*(.65+.35*np.sin(u*90+np.sin(u*31)*3)))[..., None]*np.ones(3), 512, 128)
        ti = nt.nodes.new("ShaderNodeTexImage"); ti.image = image(a); ti.image.colorspace_settings.name = "Non-Color"; e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*lin(c), 1); e.inputs[1].default_value = 2.2; tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(ti.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes["Material Output"].inputs[0]); me.materials.append(m); link(bpy.data.objects.new("a", me))
    zi = 1.75 if N == "2" else (1.3 if PH else -1.2)      # height of the ice
    ground(lambda x, y: zi+max(0, y-20)*.09+(1.4*sin(x*.13+2)+.8*sin(x*.31))*min(1, max(0, (y-18)/10)), -90, 90, 14, 95, snow, 160, 80)
    for i in range(9): x = -48+i*12+R.uniform(-3, 3); rock((x, 78, zi+3), (9, 5, R.uniform(8, 15)), mat("#8a9ad0", .9, noise=.3, nscale=.3, c2="#dfe8ff"), sub=4, k=.6)
    pg = [mat(c, .9, noise=.3, nscale=3) for c in ("#1f4a44", "#27564c", "#183c3c")]
    for i in range(54):                                   # snowy pines
        x = R.uniform(-34, 34); y = R.uniform(20, 40); s = R.uniform(.8, 1.5); z = zi+(y-20)*.09; 
        if abs(x-9.5) < 3.4 and y < 30: continue
        for k in range(4): cyl((x, y, z+(.6+k*1.0)*s), (x, y, z+(2.3+k*1.0)*s), (1.5-k*.32)*s, pg[i % 3], 0, 14); cyl((x, y, z+(1.15+k*1.0)*s), (x, y, z+(2.34+k*1.0)*s), (1.04-k*.22)*s, snow, 0, 14)
    if not PH:                                            # a cabin with the lights on
        x, y, z = 9.5, 21, zi+.2; lg = [mat(c, .85, noise=.3, nscale=4) for c in ("#8a5530", "#7a4826")]
        for k in range(7): cyl((x-2.5, y, z+.25+k*.46), (x+2.5, y, z+.25+k*.46), .25, lg[k % 2])
        box(x-2.3, x+2.3, y+.1, y+4, z, z+3.4, lg[0], .02); [box(x+q-.55, x+q+.55, y-.35, y-.2, z+1.2, z+2.3, mat("#ffcf7a", emit=9), .02) for q in (-1.3, 1.3)]; box(x-.45, x+.45, y-.36, y-.2, z, z+2, lg[1], .03)
        for d in (-1, 1): box(-2.1, 2.1, -.5, 5, -.2, .2, snow, .15, rot=(0, d*.62, 0)).location = (x+d*1.6, y+2, z+4.4)
        light("POINT", (x, y-2.5, z+1.8), (0, 0, 0), 260, "#ffb060", .5)
    # ice
    IC = mat("#a8d8f4", .08, coat=1, noise=.25, nscale=.5, c2="#dff4ff", bump=.12)
    if N == "1":
        box(-60, 60, -20, 20, -1.6, -1.2, IC, 0)
        for i in range(26): x, y = R.uniform(-16, 16), R.uniform(-7, 14); a = R.uniform(0, 6); L = [(x, y, -1.19)]; [L.append((L[-1][0]+.7*cos(a+R.uniform(-.7, .7)), L[-1][1]+.7*sin(a+R.uniform(-.7, .7)), -1.19)) for _ in range(6)]; cable(L, .012, mat("#ffffff", .6, emit=.5))
        dw = mat("#0a2a48", .05, coat=1)
        for i, x in enumerate(XS):
            hx = x+.0; hy = -2.6; lathe([(.52, .02), (0, .02)], dw, 40, loc=(hx, hy, -1.2)); torus((hx, hy, -1.18), .56, .1, snow); P[f"p{i}"] = (x, -.9, -1.15); P[f"h{i}"] = (hx, hy, -1.2)
            c = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"][i]; box(x-.5, x+.5, -.75, .0, -1.2, -.95, mat(c, .6, coat=.3), .08)
            cable([(x+.62, -.9, -1.15), (x+.70, -1.5, .1), (x+.45, -2.1, .75), (x+.05, -2.6, .62)], .035, mat("#8a5530", .5)); cable([(x+.05, -2.6, .62), (x+.05, -2.6, -1.18)], .009, mat("#fff", .5, emit=.6)); ball((x+.05, -2.6, -1.12), .11, mat("#ff3a3a", .3, coat=1), n=14)
        for x in (-9.4, 9.4, -3.1, 3.2): lathe([(.2, 0), (.2, .06), (.15, .06), (.15, .45), (.2, .45), (.1, .62), (0, .62)], brass, 24, loc=(x, .7, -1.2)); ball((x, .7, -.95), .14, mat("#ffb84a", emit=26), n=14); light("POINT", (x, .4, -.5), (0, 0, 0), 60, "#ffb060", .2)
        sh = ball((-1.8, -5.1, -1.23), 1, mat("#1d4a70", .4, alpha=.55), (2.0, .45, .02))
    else:
        w = 34; top = zi; y0 = 0
        gr = tex(lambda u, v: col("#3fb8d8")*(1-v)[..., None]**1.3+col("#062048")*(1-(1-v)[..., None]**1.3)+(np.clip(np.sin(u*26+v*3)*np.sin(u*11-v*2), 0, 1)*np.clip(1-v*1.3, 0, 1)*.35)[..., None]*col("#bff4ff"), 512, 256)
        wm = texmat(gr, .9, emit=.9); me = bpy.data.meshes.new("w"); me.from_pydata([(-w, 6, top-10), (w, 6, top-10), (w, 6, top-.2), (-w, 6, top-.2)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], "uv", p) for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(wm); link(bpy.data.objects.new("w", me))
        holes = [NX(g) for i, g in enumerate(GUESS) if i != 6] if N == "2" else [0]; rx = NX(390); hr = .34
        edges = sorted(holes); xs = [-40]+sum([[h-hr, h+hr] for h in edges], [])+[(rx-1.7) if N == "2" else 40]
        lip = mat("#dff6ff", .1, coat=1, emit=.12, noise=.1)
        for a, b in zip(xs[::2], xs[1::2]):                # the slab, cut through so you see its thickness
            box(a, b, -1.2, 15, top-.42, top, lip, .05); box(a, b, -1.2, 15, top-.02, top+.03, snow, .04)
            for _ in range(int(min(b, 12)-max(a, -12))*3 if b > -12 else 0): x = R.uniform(max(a, -12), min(b, 12)); y = R.uniform(-1.1, .3); cyl((x, y, top-.4), (x, y, top-.45-R.uniform(.08, .4)), R.uniform(.04, .1), lip, 0, 8)
        if N == "2":
            box(rx+1.75, 40, -1.2, 15, top-.42, top, lip, .05); box(rx+1.75, 40, -1.2, 15, top, top+.03, snow, .04)
            box(-.95, .95, -.7, .7, -.2, .2, lip, .08, rot=(.05, .24, .1)).location = (rx, -.2, top-.34); [box(-a, a, -.2, .2, -.13, .13, lip, .05, rot=(R.uniform(-.4, .4), R.uniform(-.5, .5), R.uniform(0, 3))).__setattr__("location", (rx+d, R.uniform(-.8, .6), top-.25)) for d, a in ((-1.3, .24), (1.35, .3), (1.2, .18), (-1.15, .16))]
        # the big one
        def fish(c1, c2, fin):
            bm = mat(c1, .25, coat=1, noise=.2, nscale=4); be = mat(c2, .3, coat=1); fm = mat(fin, .3, coat=.6)
            ball((0, 0, 0), 1, bm, (2.1, .72, 1.02), 64); ball((-.05, -.03, -.22), 1, be, (1.95, .73, .82), 48)
            def flat(pts, y0=-.06, y1=.06): k = len(pts); me = bpy.data.meshes.new("f"); me.from_pydata([(x, y, z) for y in (y0, y1) for x, z in pts], [], [tuple(range(k)), tuple(range(2*k-1, k-1, -1))]+[(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)]); me.materials.append(fm); return bev(link(bpy.data.objects.new("f", me)), .04)
            flat([(1.8, .12), (2.5, .75), (3.2, 1.25), (3.0, .5), (2.75, 0), (3.0, -.5), (3.2, -1.2), (2.5, -.75), (1.8, -.15)]); flat([(-.7, .85), (-.3, 1.5), (.5, 1.6), (1.1, 1.15), (1.3, .7), (.2, .8)]); flat([(.3, -.85), (.7, -1.35), (1.2, -1.2), (1.2, -.6)])
            o = flat([(-.35, 0), (.35, -.55), (.75, -.4), (.5, .1)]); o.location = (0, -.78, -.15); o.rotation_euler = (.35, 0, 0)
            ball((-1.25, -.5, .28), .24, mat("#fffbe8", .1, coat=1), n=28); ball((-1.32, -.69, .29), .12, mat("#0c1018", .1, coat=1), n=20); torus((-2.0, -.12, -.2), .22, .085, mat("#ff8a8a", .3, coat=.6), (0, pi/2+.1, 0)); ball((-2.0, -.12, -.2), .18, mat("#2a0a14", .7), (.4, 1, 1), 16)
            [torus((x, 0, z), .16, .02, be, (pi/2, 0, 0)) for x, z in ()]
        hx = NX(ANS) if N == "2" else 0; fz = top-2.5
        if N == "2": group(new(lambda: fish("#f28a2a", "#ffd88a", "#e0402a")), (hx+1.45, .4, fz-.05), (0, .42, 0)).scale = (.85, .85, .85); P["f"] = (hx, -.6, fz+.9)
        ln = mat("#ffffff", .5, emit=1.2)
        q = random.Random(4); sm = ["#ff6a8a", "#ffd23f", "#6ae0c0", "#b08aff"]
        for i in range(16 if N == "2" else 9):                               # small fry
            x = q.uniform(-10, 10) if N == "2" else q.uniform(-3, 3); z = q.uniform(top-5.6, top-1.6); s = q.uniform(.1, .2)
            if N == "2" and abs(x-hx-.8) < 3: continue
            k = q.choice(sm); d = q.choice((0, pi)); group(new(lambda: fish(k, "#fff0d0", k)), (x, 1.5, z), (0, q.uniform(-.2, .2), d)).scale = (s*(1), s, s)
        for i in range(40): x = q.uniform(-11, 11); z = q.uniform(top-6, top-.8); ball((x, q.uniform(-.5, 2), z), q.uniform(.03, .1), mat("#d8f8ff", .05, coat=1, emit=.5), n=10)
        if N == "2":
            for i, g in enumerate(GUESS):
                x = NX(g); P[f"l{i}"] = (x, -.2, top+.04 if i != 6 else top-.12)
                if i == 6: continue
                e = top-1.5-[1.4, .9, 2.0, 1.2, 2.3, .7, 0, 1.9][i]; cable([(x, -.35, top+.3), (x, -.35, e if i != 1 else fz+.95)], .018, ln)
                if i != 1: P[f"e{i}"] = (x, -.35, e)
            # what the others caught
            x, z = NX(300), top-1.5-.7; bt = mat("#5a3a22", .7, noise=.2); box(x-.2, x+.2, -.5, -.15, z-.75, z, bt, .07); box(x-.6, x+.2, -.55, -.1, z-.95, z-.62, bt, .1); box(x-.62, x+.22, -.57, -.08, z-1.02, z-.92, dark, .02)
            x, z = NX(268), top-1.5-2.0; cyl((x, -.35, z-.7), (x, -.35, z-.1), .24, steel); cyl((x, -.35, z-.55), (x, -.35, z-.25), .247, mat("#d3202c", .5))
            hk = lambda x, z: torus((x+.08, -.35, z-.05), .09, .025, steel, (pi/2, 0, 0)); [hk(NX(g), top-1.5-d) for g, d in ((160, 1.4), (240, 1.2), (110, 2.3), (340, 1.9))]
            for i in range(26): x = -13+i*1.05+q.uniform(-.3, .3); rock((x, 1.8+q.uniform(-.6, .6), top-6.6), (q.uniform(.5, 1.1), .8, q.uniform(.3, .9)), mat("#2a4a6a", .9, noise=.3), sub=3, k=.3)
        else:
            cable([(0, -.35, top+.4), (0, -.35, top-2.7)], .018, ln); group(new(lambda: fish("#0d4468", "#0f4a70", "#0c3e60")), (.6, 4.5, top-3.7), (0, .1, 0)).scale = (.95, .95, .95); P["p"] = (0, -.3, top+.05); lathe([(0, 0), (.14, .2), (0, .5)], gold, loc=(0, -.35, top-3.1))
        light("AREA", (0, -9, top-2.5), (0, 0, top-3), 520, "#9fe4ff", 16, 4); light("AREA", (hx-2, -3, top-1), (hx, 0, fz), 160, "#fff0c8", 2)
    light("AREA", (-6, -12, 9), (0, 0, zi), 1500, "#ffe2c8", 8); light("AREA", (4, 16, 12), (0, 0, zi), 1500, "#7affd0", 14, 4); light("SUN", (6, 20, 14), (0, 0, 0), .7, "#8ab0ff", 6)
    if PH: camera((0, -15, 3.0), (0, 0, 3.0), 40)
    elif N == "2": camera((0, -19, 2.6), (0, 0, 1.55), 34)
    else: tvcam(4.9, 1.95, 31.5)
if CUT: bpy.context.scene.render.film_transparent = True; sky([(0, "#c87850"), (1, "#ffd8b0")], .55)
if CROP: rs = bpy.context.scene.render; rs.use_border = rs.use_crop_to_border = True; rs.border_min_x, rs.border_max_x = CROP[0]/W, CROP[2]/W; rs.border_min_y, rs.border_max_y = 1-CROP[3]/H, 1-CROP[1]/H
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
