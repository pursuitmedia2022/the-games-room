# python scenes.py <name> <scale%> <samples> <outdir>
# Three story concepts for Odd One Out: over (balloons), bomb, museum, each 1, 2 (TV) or p (phone); balloon0..7 and crate are cut-outs
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import Matrix
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
CUT = name.startswith("balloon") or name == "crate"; PH = name.endswith("p") and not CUT; W, H = (780, 1688) if PH else (1600, 900); reset(); P = {}; EXPO = 0
G, N = name[:-1], name[-1]; cos, sin, pi = math.cos, math.sin, math.pi
if name == "crate": G = "crate"
gold = mat("#e0a63c", .24, 1); brass = mat("#c98f3a", .3, 1); steel = mat("#aab6bc", .3, 1); dark = mat("#15161c", .45)
XS = [-7.0+i*2.0 for i in range(8)]
def lathe(prof, m, n=96, loc=(0, 0, 0), wob=0, pick=None):
    v = [(r*(1+wob*abs(sin(i*pi/8)))*cos(2*pi*i/n), r*(1+wob*abs(sin(i*pi/8)))*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); [me.materials.append(q) for q in (m if isinstance(m, list) else [m])]; o = link(bpy.data.objects.new("l", me)); o.location = loc; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .6
    for a, p in enumerate(me.polygons):
        p.use_smooth = True
        if pick: p.material_index = pick(a // n, a % n)
    return o
def cable(pts, r, m, smooth=False):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6
    if smooth: s = c.splines.new("NURBS"); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = 16
    else: s = c.splines.new("POLY"); s.points.add(len(pts)-1)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    c.use_fill_caps = True; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def dup(o, loc, rot=None, s=None):
    k = link(bpy.data.objects.new("d", o.data)); k.location = loc
    if rot: k.rotation_euler = rot
    if s: k.scale = s if hasattr(s, "__len__") else (s, s, s)
    return k
def tex(fn, w=512, h=512): y, x = np.mgrid[0:h, 0:w]; return fn(x/w, y/h).astype(np.float32)
col = lambda c: np.array(lin(c), np.float32)
def tvcam(z=4.9, to=2.95, lens=34): camera((0, -19, z), (0, 0, to), lens)

# ============ 1 Odd One Overboard: eight balloons over a sea with fins in it ============
def cloud(seed, m):
    q = random.Random(seed); s = set(bpy.data.objects)
    for i in range(20): u = q.uniform(-1, 1); r = (1-abs(u)*.62)*q.uniform(.55, .95); ball((u*2.6, q.uniform(-.5, .5), r*.5+q.uniform(0, 1.15)*(1-u*u)), r, m, n=20)
    L = [o for o in bpy.data.objects if o not in s]; bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object
    d = o.modifiers.new("r", "REMESH"); d.mode = "VOXEL"; d.voxel_size = .055; d.use_smooth_shade = True; o.modifiers.new("s", "SMOOTH").iterations = 6
    for sc, st in ((.75, .42), (.28, .16)): t = bpy.data.textures.new("t", "CLOUDS"); t.noise_scale = sc; t.noise_depth = 2; e = o.modifiers.new("d", "DISPLACE"); e.texture = t; e.strength = st; e.mid_level = .5; e.texture_coords = "GLOBAL"
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); [setattr(p, "use_smooth", True) for p in me.polygons]; k = link(bpy.data.objects.new("cl", me)); k.location = (0, 0, -200); return k
def fin(x, y, z, s, rz=0):
    g = mat("#4a5a70", .35, coat=.6); V = [(-.75, 0), (-.35, .5), (.12, 1.0), (.5, 1.28), (.6, 1.2), (.46, .75), (.48, .35), (.62, 0)]; n = len(V)
    me = bpy.data.meshes.new("f"); me.from_pydata([(a, d*.09*(1-b/1.5), b) for d in (-1, 1) for a, b in V], [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]); me.materials.append(g); o = link(bpy.data.objects.new("f", me)); o.location = (x, y, z-.12*s); o.scale = (s, s, s); o.rotation_euler = (0, 0, rz); bev(o, .035, 3)
    fm = mat("#ffffff", .6, emit=.35); 
    for k in range(3): t = torus((x, y, z+.02), (.75+k*.42)*s, .035*s/(1+k*.6), fm); t.scale = (1.35, .8, .5)
if G == "over":
    late = N == "2"
    sky([(0, "#ffd9a0"), (.05, "#ffb886"), (.16, "#f58fa0"), (.38, "#8a86d8"), (1, "#2f58b8")] if not late else [(0, "#ff9a5a"), (.05, "#f0607a"), (.18, "#9a4aa8"), (.42, "#3c3a98"), (1, "#141a5a")], .95 if not late else .8)
    sea = mat("#1c6f9a" if not late else "#23407e", .12, coat=1, bump=.55, nscale=.55, noise=.25); box(-160, 160, -30, 300, -4.6, -4.0, sea, 0)
    cm = mat("#fff2ea", 1, emit=.42) if not late else mat("#e8a8c0", 1, emit=.2); C = [cloud(i+2, cm) for i in range(4)]; q = random.Random(5)
    ph = [(-15, 36, 9, 2.3), (17, 40, 11, 2.6), (3, 52, 15, 2.5), (-26, 50, 2.5, 2.2), (28, 52, 3, 2.4), (-9, 70, 6, 2.6), (13, 72, 4.5, 2.4), (-36, 60, 16, 3), (38, 64, 17, 3)] if not PH else [(-7, 30, 14, 1.8), (8, 34, 9, 1.8), (-8, 44, 3, 1.9), (6, 50, 20, 2), (9, 40, 0, 1.5)]
    for i, (x, y, z, s) in enumerate(ph): dup(C[i % 4], (x, y, z), (0, 0, q.uniform(-.4, .4)+pi*(i % 2)), (s, s*.8, s*.85))
    # an island on the horizon
    gr = mat("#4a8a4a" if not late else "#2f4a5a", .95, noise=.4, nscale=.6); sd = mat("#f0d8a0" if not late else "#a07a80", .95)
    ix = 25 if not PH else 5; ball((ix, 120, -4.2), 17 if not PH else 9, sd, (1, .6, .07), 48); k = 1 if not PH else .55; [ball((ix+max(-9, min(9, q.gauss(0, 4.6)))*k, 121+q.uniform(-2, 3), -3.6+q.uniform(0, 3.4)*k), q.uniform(1.6, 3)*k, gr, (1, 1, .85), 16) for _ in range(46)]
    for i in range(6): x = ix+(-11+i*4.3)*k; hh = q.uniform(6, 9)*k; cable([(x, 118, -4), (x+.5, 118, -4+hh*.6), (x+1.3, 118, -4+hh)], .28*k, mat("#7a5432", .9), True); [cable([(x+1.3, 118, -4+hh), (x+1.3+1.7*cos(a)*k, 118, -3.4+hh+.5*k), (x+1.3+3.3*cos(a)*k, 118, -4+hh-1.2*k+sin(a)*k)], .3*k, gr, True) for a in [j*pi/4 for j in range(8)]]
    sx = -17 if not PH else -4; ball((sx, 190, 5 if not late else 3), 7 if not PH else 5, mat("#fff0c0" if not late else "#ffb060", emit=9))
    F = [(-15, 26, 1.7, .1), (3, 36, 1.7, pi), (16, 24, 1.8, .2)] if not late else [(5.2, 29, 2.0, .15), (15.4, 28, 2.2, pi-.1), (10.8, 46, 2.0, .3), (-14, 34, 1.7, 0)]
    if PH: F = [(-4, 22, 1.5, .1), (4, 30, 1.6, pi)]
    for x, y, s, r in F: fin(x, y, -4.0, s, r)
    P["splash"] = (10, 32, -4.0)
    light("SUN", (-9, 22, 9), (0, 0, 0), 3.0 if not late else 2.2, "#ffc890" if not late else "#ff9a70", 4); light("SUN", (6, -14, 9), (0, 0, 0), 1.5 if not late else .8, "#ffe4d8" if not late else "#b8b0ff", 8)
    if PH: camera((0, -17, 1.4), (0, 0, 4.4), 40)
    else: camera((0, -19, 1.6), (0, 0, 2.9), 32)
if name.startswith("balloon"):
    W, H = 440, 860; c = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"][int(N)]
    a, b = mat(c, .5, coat=.35), mat("#fff3dc", .55, coat=.2); K = [(.42, 2.42), (.62, 2.68), (1.02, 3.2), (1.42, 3.85), (1.62, 4.45), (1.54, 5.02), (1.2, 5.54), (.66, 5.86), (.02, 5.96)]; K = [(a, b+.3) for a, b in K]
    pf = []
    for i in range(len(K)-1):
        p0, p1, p2, p3 = K[max(0, i-1)], K[i], K[i+1], K[min(len(K)-1, i+2)]
        for j in range(8): t = j/8; pf.append(tuple(.5*(2*p1[d]+(p2[d]-p0[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t*t+(3*p1[d]-p0[d]-3*p2[d]+p3[d])*t**3) for d in (0, 1)))
    pf.append(K[-1]); lathe(pf, [a, b, gold], 128, wob=.035, pick=lambda j, i: 2 if j in (0, 1) else (0 if (j > 24 and j < 33) else (i // 8) % 2))
    wk = mat("#b57a3a", .8, noise=.45, nscale=14, bump=.8); wk2 = mat("#7a4a20", .6, coat=.4)
    lathe([(0, 0), (.82, 0), (.9, .1), (1.0, .82), (.94, .82), (.84, .1), (0, .1)], wk, 64); torus((0, 0, .84), .98, .075, wk2); torus((0, 0, .06), .84, .06, wk2); torus((0, 0, .44), .95, .035, wk2)
    for i in range(20): t = i*pi/10; cable([(.85*cos(t), .85*sin(t), .05), (.995*cos(t), .995*sin(t), .82)], .022, wk2)
    for t in (.5, pi-.5, pi+.42, -.42): cable([(.98*cos(t), .98*sin(t), .84), (.42*cos(t), .42*sin(t), 2.75)], .02, wk2)
    for t in (-.45, -pi+.45): o = ball((1.1*cos(t), 1.1*sin(t), .4), .17, mat("#d8b98a", .95, noise=.2, nscale=9), (1, 1, 1.35), 24)
    cyl((0, 0, 2.35), (0, 0, 2.5), .16, steel); cyl((0, 0, 2.5), (0, 0, 3.05), .13, mat("#ffb040", emit=12), .01)
    sky([(0, "#ffd0b0"), (1, "#8aa0ff")], .75); light("AREA", (-5, -7, 9), (0, 0, 4), 900, "#ffe6c8", 4); light("AREA", (6, -3, 2), (0, 0, 3), 320, "#ff9ac0", 4); light("AREA", (-2, 6, 6), (0, 0, 4), 500, "#ffd090", 4)
    cam = camera((0, -30, 3.6), (0, 0, 3.12), 50); cam.data.type = "ORTHO"; cam.data.ortho_scale = 6.75
if name == "crate":
    W, H = 560, 440; wd = [mat(c, .75, noise=.35, nscale=5, bump=.25) for c in ("#c08a4e", "#b37c42", "#cb965a")]; ir = mat("#3c3a40", .4, .8)
    for k in range(4): z = -.98+k*.5; box(-1.7, 1.7, -.7, .7, z, z+.47, wd[k % 3], .03)
    for x in (-1.58, 1.58): box(x-.17, x+.17, -.78, -.68, -1.02, 1.02, wd[1], .03); [cyl((x, -.76, z), (x, -.82, z), .05, ir, n=14) for z in (-.8, -.3, .3, .8)]
    for z in (-1.0, 1.0): box(-1.8, 1.8, -.8, .75, z-.09, z+.09, wd[2], .03)
    box(-1.3, 1.3, -.755, -.7, -.52, .52, mat("#fff3d8", .8), .02); rp = mat("#d9bd86", .95, noise=.3, nscale=20)
    for d in (-1, 1): cable([(d*1.5, -.2, 1.05), (d*.05, -.2, 1.9)], .055, rp)
    torus((0, -.2, 1.95), .1, .05, rp, (pi/2, 0, 0))
    sky([(0, "#ffd0b0"), (1, "#8aa0ff")], .8); light("AREA", (-4, -7, 6), (0, 0, 0), 520, "#ffe6c8", 4); light("AREA", (5, -4, 1), (0, 0, 0), 120, "#ff9ac0", 4)
    cam = camera((0, -20, 1.6), (0, 0, .47), 50); cam.data.type = "ORTHO"; cam.data.ortho_scale = 4.1

# ============ 2 Snip!: four wires, one bomb ============
WC = ["#e02a30", "#2a78f0", "#ffd400", "#22b45a"]
if G == "bomb":
    boom = N == "2"; iron = mat("#1b1d24", .28, .5, coat=1); con = mat("#39424c", .8, noise=.3, nscale=1.2, bump=.15); red = mat("#ff2a1c", emit=14 if boom else 5)
    if not PH:
        sky([(0, "#1a2430"), (1, "#0a1018")], .5); fl = mat("#2a333c", .22, coat=.8, noise=.35, nscale=.6); box(-30, 30, -25, 14, -1.6, -1.2, fl, 0)
        # a round steel vault with ribs, running away behind it
        for i in range(9): y = 3+i*3.2; torus((0, y, 3), 9.6, .34, mat("#5a6874", .35, .8), (pi/2, 0, 0)); [ball((9.25*cos(a), y-.25, 3+9.25*sin(a)), .13, brass, n=10) for a in [k*pi/14 for k in range(-2, 17)]]
        n = 72; V = [(9.8*cos(2*pi*i/n), y, 3+9.8*sin(2*pi*i/n)) for y in (-6, 30) for i in range(n)]; me = bpy.data.meshes.new("t"); me.from_pydata(V, [], [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)]); me.materials.append(con); link(bpy.data.objects.new("t", me))
        lathe([(0, 0), (9.7, 0)], mat("#46525e", .4, .7), loc=(0, 0, 0)).matrix_world = Matrix.Translation((0, 29, 3)) @ Matrix.Rotation(pi/2, 4, "X"); [torus((0, 28.7, 3), r, .22, brass, (pi/2, 0, 0)) for r in (3, 6.4)]
        for i in range(6): y = 5+i*3.6; [box(d*8.6-.12, d*8.6+.12, y-.8, y+.8, 6.0, 6.2, mat("#bfe8ff" if not boom else "#ff5a3a", emit=9), .02) for d in (-1, 1)]
        for d in (-1, 1): cyl((d*6.4, 2.6, 8.9), (d*6.4, 2.6, 9.4), .5, dark); ball((d*6.4, 2.6, 8.8), .42, red, (1, 1, 1.1))
        # hazard step
        st = texmat(tex(lambda u, v: np.where((((u*16+v*1.2) % 1) < .5)[..., None], col("#f4b81c"), col("#17181d"))), .5); box(-3.6, 3.6, -.9, 3.6, -1.2, -.55, con, .06); box(-3.6, 3.6, -.96, -.9, -1.12, -.64, st, 0, uv=7.2)
        # the bomb
        cz = 2.55; bx = ball((0, 1.2, cz), 2.25, iron, n=96); lathe([(1.75, -.9), (1.35, -.35), (1.1, -.2), (0, -.2)], brass, loc=(0, 1.2, .75))
        torus((0, 1.2, cz), 2.27, .1, brass); torus((0, 1.2, cz), 2.27, .1, brass, (0, pi/2, 0)) if 0 else None
        for i in range(24): a = i*pi/12; ball((2.36*cos(a), 1.2+2.36*sin(a), cz), .085, gold, n=12)
        lathe([(.62, 0), (.62, .42), (.5, .5), (0, .5)], brass, loc=(0, 1.2, cz+2.1)); L = [(0, 1.2, cz+2.5), (.1, 1.2, cz+3.0), (.55, 1.2, cz+3.3), (1.0, 1.1, cz+3.15), (1.35, 1.1, cz+2.75)]; cable(L, .085, mat("#d8c49a", .95), True)
        fx, fy, fz = L[-1]; ball((fx, fy, fz), .16, mat("#fff0b0", emit=40)); q = random.Random(4)
        for i in range(40): a = q.uniform(0, 2*pi); r = q.uniform(.2, .85); cable([(fx+cos(a)*r*.35, fy, fz+sin(a)*r*.35), (fx+cos(a)*r, fy+q.uniform(-.3, .3), fz+sin(a)*r)], .012, mat("#ffc04a", emit=22))
        light("POINT", (fx, fy-.4, fz), (0, 0, 0), 60, "#ffb050", .2)
        # the clock face: a black window in a brass frame
        box(-1.25, 1.25, -1.28, -.75, cz-.62, cz+.62, brass, .12); box(-1.08, 1.08, -1.33, -1.2, cz-.46, cz+.46, mat("#0a0506", .1, coat=1), .04); P["c0"] = (-1.08, -1.33, cz+.46); P["c1"] = (1.08, -1.33, cz-.46)
        # four wires out to four posts
        Q = [(-6.0, 4.9), (-6.6, 2.35), (6.0, 4.9), (6.6, 2.35)]
        for i, (x, z) in enumerate(Q):
            d = -1 if x < 0 else 1; m = mat(WC[i], .3, coat=1); s = (d*1.75, -.1, cz+(.75 if z > 3 else -.45)); cyl((s[0]-d*.25, s[1]+.2, s[2]), (s[0]+d*.12, s[1]-.03, s[2]), .27, brass); mid = [s, (d*2.7, -.7, s[2]+.15), (d*3.5, -.7, z-.55), (d*4.6, -.6, z-.65), (d*5.4, -.4, z-.25), (x, -.2, z)]
            if boom and i == 3:
                cable([s, (2.7, -.7, s[2]+.05), (3.4, -.8, s[2]-.1), (3.9, -.8, s[2]-.55)], .15, m, True); cable([(x, -.2, z), (x-.6, -.4, z-.2), (x-1.1, -.6, z-.9), (x-1.0, -.6, z-1.6)], .15, m, True)
                for ex, ez in ((3.9, s[2]-.6), (x-1.0, z-1.65)):
                    ball((ex, -.85, ez), .13, mat("#fff4c0", emit=40))
                    for k in range(34): a = q.uniform(0, 2*pi); r = q.uniform(.25, .95); cable([(ex+cos(a)*r*.3, -.9, ez+sin(a)*r*.3), (ex+cos(a)*r, -1, ez+sin(a)*r)], .012, mat("#ffd060", emit=22))
            else: cable(mid, .15, m, True)
            box(x-.45+d*.3, x+.45+d*.3, -.45, .15, z-.5, z+.5, mat("#59646e", .35, .8), .08); cyl((x-d*.35, -.2, z), (x+d*.05, -.2, z), .28, brass); cyl((x+d*.3, 0, z-3 if z > 3 else -1.2), (x+d*.3, 0, z-.4), .1, steel) if z < 3 else cyl((x+d*.3, 0, z+.4), (x+d*.3, 0, 12), .1, steel); P[f"w{i}"] = (d*4.6, -.7, z-.62)
        P.update({f"p{i}": (x, -3.2, -1.2) for i, x in enumerate(XS)})
        light("AREA", (0, -7, 10), (0, 1, 2), 1700 if not boom else 520, "#ffe8d0", 9, 4); light("AREA", (-8, -6, 5), (0, 1, 2.5), 420, "#7ab8ff" if not boom else "#ff3a2a", 4); light("AREA", (8, -6, 5), (0, 1, 2.5), 420 if not boom else 700, "#ffb27a" if not boom else "#ff3a2a", 4); light("AREA", (0, 9, 7), (0, 1, 3), 700, "#8ad0ff" if not boom else "#ff4a30", 8)
        light("AREA", (0, -14, 5), (0, -3, 0), 320, "#fff0e0", 14, 3); tvcam(4.7, 2.7)
        if boom:
            for i, (x, z) in enumerate(((3.4, .2), (5.2, .5))): smoke((x, -.4, z), (1.5, .8, 1.1), 1.6, "#55504e", 2, i+2)
    else:
        sky([(0, "#1a2430"), (1, "#0a1018")], .5); pl = mat("#36414b", .42, .75, noise=.25, nscale=2, bump=.05); box(-8, 8, 0, 1, -8, 16, pl, .1)
        for z in (8.1, -.6):
            box(-3.35, 3.35, -.5, .05, z-.42, z+.42, brass, .1); [cyl((x, -.5, z), (x, -.62, z), .13, steel, n=6) for x in (-3.05, 3.05)]
        for i, x in enumerate((-2.25, -.75, .75, 2.25)): 
            m = mat(WC[i], .28, coat=1); w = .16*(-1)**i; cable([(x, -.35, 8), (x+w, -.8, 6.6), (x-w, -.95, 4.6), (x+w, -.95, 2.4), (x, -.8, .8), (x, -.35, -.5)], .27, m, True); [cyl((x, -.35, z), (x, -.35, z+d*.5), .36, gold) for z, d in ((7.75, -1), (-.25, 1))]; P[f"w{i}"] = (x, -.95, 3.7)
        # wire cutters, open round the third wire
        P["cut"] = (.75, -1.1, 2.3); g = mat("#c8262f", .4, coat=.6)
        def snips():
            for d in (-1, 1): cable([(d*.1, 0, -.15), (d*.42, 0, .2), (d*.46, 0, .55), (d*.2, 0, 1.0)], .13, steel, True); cable([(-d*.08, 0, .0), (d*.35, 0, -.6), (d*.62, 0, -1.4), (d*.55, 0, -2.5)], .2, g, True)
            cyl((0, -.2, 0), (0, .2, 0), .26, steel); cyl((0, -.24, 0), (0, -.2, 0), .12, gold)
        group(new(snips), (.75, -1.75, 1.1), (0, 0, 0))
        light("AREA", (-5, -9, 10), (0, 0, 3.5), 900, "#ffe6cc", 4); light("AREA", (6, -7, 2), (0, 0, 3), 380, "#ff4a3a", 4); light("AREA", (-6, -6, 0), (0, 0, 3), 260, "#6ab0ff", 4); camera((0, -17, 3.7), (0, 0, 3.7), 42)

# ============ 3 The Midnight Job: four glass cases, three of them wired ============
def jewel(i, x, y, z):
    c = ["#e01c3c", "#1c62e8", "#12a858", "#8a34e0"][i]; g = mat(c, .04, 0, emit=.35, coat=1, trans=.35)
    ball((x, y, z+.1), .5, mat("#5a1026", .95, noise=.2, nscale=5), (1.15, .9, .32), 40); torus((x, y, z+.62), .4, .045, gold, (pi/2, 0, 0))
    lathe([(0, -.38), (.36, .1), (.27, .25), (0, .25)], g, 8, loc=(x, y, z+.62)).modifiers.clear(); [setattr(p, "use_smooth", False) for p in bpy.data.meshes[-1].polygons]
def case(i, x, y, z0=-1.2, h=1.5):
    mb = mat("#e8e0d4", .18, coat=.6, noise=.14, nscale=1.6); box(x-.95, x+.95, y-.8, y+.8, z0, z0+.25, mb, .05); box(x-.75, x+.75, y-.62, y+.62, z0+.25, z0+h-.15, mb, .03); box(x-.95, x+.95, y-.8, y+.8, z0+h-.15, z0+h, brass, .04); z = z0+h
    jewel(i, x, y, z); gl = mat("#dff4ff", .02, 0, trans=1, alpha=.16); box(x-.78, x+.78, y-.64, y+.64, z, z+1.6, gl, .03)
    for a in (-.78, .78):
        for b in (-.64, .64): cyl((x+a, y+b, z), (x+a, y+b, z+1.6), .025, brass, n=10)
    for a, b, c, d in ((-.78, -.64, .78, -.64), (-.78, .64, .78, .64), (-.78, -.64, -.78, .64), (.78, -.64, .78, .64)): cyl((x+a, y+b, z+1.6), (x+c, y+d, z+1.6), .03, brass, n=10)
    light("SPOT", (x, y-1.5, z+6), (x, y, z+.5), 420, "#ffe9c8", .15, spot=24, blend=.6); P[f"j{i}"] = (x, y-.64, z+.7); P[f"q{i}"] = (x, y-.64, z0+h*.5)
if G == "museum":
    al = N == "2"; sky([(0, "#1a2a52"), (1, "#0a1230")], .6)
    ck = texmat(tex(lambda u, v: np.where(((np.floor(u*2)+np.floor(v*2)) % 2 == 0)[..., None], col("#d8d2c8"), col("#2a3040"))*(1+.12*np.sin(u*21+np.sin(v*17)*2)[..., None])), .09, interp="Linear"); box(-24, 24, -16, 22, -1.5, -1.2, ck, 0, uv=4)
    wl = mat("#24506a" if not al else "#5a2a38", .8, noise=.12, nscale=1); Y = 11; mb = mat("#e4dccd", .4, noise=.12, nscale=1.4, coat=.2)
    # the back wall, with arched windows onto the moonlight and gold frames between them
    box(-24, 24, Y, Y+.5, -1.2, 14, wl, 0); box(-24, 24, Y-.3, Y, -1.2, .2, mb, .05); box(-24, 24, Y-.5, Y, 9.2, 9.9, mb, .08)
    sk = mat("#4f7fe0", emit=1.1 if not al else .8)
    for x in ((-10.4, 0, 10.4) if not PH else (0,)):
        box(x-1.6, x+1.6, Y-.12, Y-.02, 1.2, 6.2, sk, 0); lathe([(0, 0), (1.6, 0)], sk, 64).matrix_world = Matrix.Translation((x, Y-.1, 6.2)) @ Matrix.Rotation(pi/2, 4, "X")
        cable([(x-1.7, Y-.2, 1.1), (x-1.7, Y-.2, 6.2)]+[(x-1.7*cos(a), Y-.2, 6.2+1.7*sin(a)) for a in [k*pi/24 for k in range(1, 24)]]+[(x+1.7, Y-.2, 6.2), (x+1.7, Y-.2, 1.1)], .2, mb)
        [cable([(x+d, Y-.2, 1.2), (x+d, Y-.2, 7.6)], .05, dark) for d in (-.55, .55)]; [cable([(x-1.6, Y-.2, z), (x+1.6, Y-.2, z)], .05, dark) for z in (2.8, 4.5, 6.2)]; box(x-2.1, x+2.1, Y-.6, Y, .85, 1.15, mb, .05)
    def art(x, z, w, h, sd):
        q = np.random.default_rng(sd); base = [col(c) for c in (("#20444a", "#c8843a", "#e8c890"), ("#3a1c30", "#a8402c", "#e8b070"), ("#1c2c50", "#5a7ab0", "#e8d8b8"), ("#243c20", "#8a9a40", "#e0d090"))[sd % 4]]; a = q.uniform(0, 6, 6)
        def f(u, v): t = np.clip(v+.09*np.sin(u*7+a[0])+.05*np.sin(u*17+a[1]), 0, 1)[..., None]; s = np.exp(-(((u-.65)/.12)**2+((v-.3)/.12*h/w)**2))[..., None]; return (base[2]*(1-t)+base[1]*t)*(t < .6)+base[0]*(t >= .6)+s*.5
        box(x-w/2-.28, x+w/2+.28, Y-.28, Y, z-h/2-.28, z+h/2+.28, gold, .12); box(x-w/2, x+w/2, Y-.34, Y-.2, z-h/2, z+h/2, texmat(tex(f)[::-1], .6), 0, uv=max(w, h)); light("SPOT", (x, Y-3, z+4.5), (x, Y, z), 120, "#ffdca8", .1, spot=50, blend=.8)
    if not PH: art(-5.2, 5.2, 3.6, 2.6, 0); art(5.2, 5.2, 3.6, 2.6, 2); art(-15.6, 4.6, 3.0, 4, 1); art(15.6, 4.6, 3.0, 4, 3)
    for x in ((-13.2, -7.9, -2.7, 2.7, 7.9, 13.2) if not PH else (-4.4, 4.4)): # fluted columns
        n = 96; R0 = .55; V = [((R0-.05*abs(sin(i*pi/8)))*cos(2*pi*i/n)*k+x, Y-1.4+(R0-.05*abs(sin(i*pi/8)))*sin(2*pi*i/n)*k, z) for z, k in ((-.4, 1), (9, .88)) for i in range(n)]; me = bpy.data.meshes.new("c"); me.from_pydata(V, [], [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)]); me.materials.append(mb); link(bpy.data.objects.new("c", me))
        lathe([(.95, -1.2), (.95, -.8), (.75, -.75), (.72, -.5), (.58, -.4)], mb, loc=(x, Y-1.4, 0)); lathe([(.5, 9), (.62, 9.1), (.9, 9.5), (.9, 9.8)], mb, loc=(x, Y-1.4, 0))
    CX = (-6.0, -2.0, 2.0, 6.0)
    if not PH:
        for i, x in enumerate(CX): case(i, x, -1.2)
        box(-7.6, 7.6, -3.4, 12, -1.2, -1.17, mat("#7a1428", .95, noise=.2, nscale=6), 0) if 0 else None
        ls = mat("#ff1020", emit=4.5 if not al else 7); q = random.Random(8)
        for a, b in (((-10, 3, .2), (10, 1.5, 3.6)), ((-10, 2, 4.4), (10, 3, .6)), ((-10, 4, 2.4), (10, 4, 2.8)), ((-9, 5, 6.2), (9, 4, 4.0))): cable([a, b], .022, ls); [ball(p, .09, ls, n=10) for p in (a, b)]
        P.update({f"p{i}": (x, -3.2, 5) for i, x in enumerate(XS)}); P.update({f"f{i}": (x, -3.4, -1.2) for i, x in enumerate(XS)})
        light("AREA", (0, Y-.8, 6), (0, -4, 0), 1500, "#7aa4ff", 16, 4); light("AREA", (0, -11, 10), (0, 0, 0), 750 if not al else 200, "#a8c0ff" if not al else "#ff9a90", 14, 4)
        if al: light("AREA", (-11, -3, 8), (0, 0, 0), 1500, "#ff2030", 4); light("AREA", (11, -3, 8), (0, 0, 0), 1500, "#ff2030", 4); [ball((x, Y-2, 8.4), .3, mat("#ff2a20", emit=30)) for x in (-5.2, 5.2)]
        tvcam(4.4, 2.75, 35)
    else:
        case(2, 0, -1.2, -1.2, 2.2); P["top"] = (0, -1.2, 10); ls = mat("#ff1020", emit=4.5)
        for a, b in (((-6, 2, 1), (6, 2, 4.6)), ((-6, 3, 6.6), (6, 2, 3)), ((-6, 4, 8), (6, 4, 7.2))): cable([a, b], .02, ls)
        light("AREA", (0, Y-.8, 6), (0, -4, 0), 700, "#8ab4ff", 8, 4); light("AREA", (0, -11, 9), (0, 0, 2), 420, "#a8c0ff", 8, 4); camera((0, -15, 3.6), (0, 0, 3.5), 38)
if CUT: bpy.context.scene.render.film_transparent = True
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
