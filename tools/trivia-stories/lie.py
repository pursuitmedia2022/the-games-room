# python scenes.py <name> <scale%> <samples> <outdir>    worlds: couch hall fest street farm yard bridge moon, each with 1, 2 (TV) or p (phone); cars and lander are cut-outs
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
def stars(n, r=60, c="#ffffff", zmin=2):
    m = mat(c, emit=6); s = ball((0, 0, -500), 1, m, n=8)
    for _ in range(n): a = R.uniform(.12*pi, .88*pi); z = R.uniform(zmin, 40); dup(s, (r*cos(a), r*sin(a), z), s=R.choice((.05, .07, .07, .12)))


XS = [-7.35+i*2.1 for i in range(8)]
def seg(a, b, n): return [a+(b-a)*i/n for i in range(n+1)]
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def picture(i, loc, size, tint=1.0):
    """a player's chip inside the scene, so things can pass in front of it"""
    im = bpy.data.images.load(f"/tmp/chips/{i}.png"); m = bpy.data.materials.new("c"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; nt.nodes.remove(b); t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; e = nt.nodes.new("ShaderNodeEmission"); e.inputs[1].default_value = tint; tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(t.outputs[1], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes["Material Output"].inputs[0])
    k = size*1.2; me = bpy.data.meshes.new("p"); me.from_pydata([(-k, 0, -k), (k, 0, -k), (k, 0, k), (-k, 0, k)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new()
    for li, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[li].uv = q
    me.materials.append(m); o = link(bpy.data.objects.new("p", me)); o.location = loc; return o
def blob(balls, m, res=.09):
    mb = bpy.data.metaballs.new("mb"); mb.resolution = mb.render_resolution = res; mb.threshold = .3
    for (x, y, z), r in balls: e = mb.elements.new(); e.co = (x, y, z); e.radius = r
    o = link(bpy.data.objects.new("mb%d" % R.randrange(10**6), mb)); mb.materials.append(m); return o

# ============ The Mouth of Truth: a stone giant that eats people who believe a fib ============
if G == "mouth":
    shut = N == "2"; sky([(0, "#ff9a5a"), (.12, "#c8486a"), (.4, "#4a2a7a"), (1, "#160e3a")], .8); stars(90, 90, zmin=12)
    st = mat("#3f8f8c", .85, noise=.4, nscale=.7, c2="#5fb0a4", bump=.6); st2 = mat("#2f7276", .88, noise=.4, nscale=.8, c2="#4a9490", bump=.6); moss = mat("#6f9a3a", .95, noise=.4, nscale=2, bump=.4)
    tooth = mat("#f6ead0", .3, coat=.6, noise=.1, nscale=2); gt = mat("#ffbe3a", .2, 1); red = mat("#d8324a", .5, coat=.2, noise=.15, nscale=2, bump=.12); lip = mat("#2a6a70", .7, noise=.3, nscale=1, bump=.4)
    d = -2.1 if shut else 0     # how far the top jaw has come down
    box(-13, 13, 6, 14, 5.9+d, 16, st, .9); box(-13.4, -7.9, 5, 14, -4, 8+d, st, .9); box(7.9, 13.4, 5, 14, -4, 8+d, st, .9); box(-13, 13, 5.2, 14, -5, -1.75, st2, .7)
    inside = mat("#3a0a18", .9); box(-9, 9, 15, 16, -3, 8, inside, 0); box(-8.6, 8.6, 6.5, 16, 5.75+d, 6.3+d, inside, 0)
    A = [(-8.1+16.2*t, 4.75, (-.2 if shut else -.4)+(5.9+d+.2)*math.sin(pi*t)**.38) for t in seg(0, 1, 60)]; cable(A, .62, lip)
    pl_ = bpy.data.meshes.new("pl"); V = [(x, 5.05, z) for x, _, z in A]+[(x*1.02, 5.05, 9) for x, _, z in A]; k_ = len(A); pl_.from_pydata(V, [], [(i, i+1, k_+i+1, k_+i) for i in range(k_-1)]); pl_.materials.append(st); link(bpy.data.objects.new("pl", pl_)); az = lambda x: (-.2 if shut else -.4)+(5.9+d+.2)*math.sin(pi*min(.99, max(.01, (x+8.1)/16.2)))**.38
    n = 9
    for i in range(n):
        x = -6.6+i*13.2/(n-1); top = az(x); lo = top-(1.15 if i in (0, 8) else 1.45) if not shut else -.35; w = .66 if not shut else .42; box(x-w, x+w, 5.12, 5.8, lo, top+.3, tooth, .22)
    for i in range(n): 
        x = -6.6+i*13.2/(n-1)
        if not shut: abs(x) > 6 and box(x-.6, x+.6, 5.0, 5.7, -1.6, .45, tooth, .22)
    # the tongue, rolling out to the front for everybody to stand on
    TZ = lambda y: -.62 if y < 4 else -.62-.05*(y-4); V = []; ny, nx = 60, 40
    for j in range(ny+1):
        y = -7.5+22*j/ny
        for i in range(nx+1): u = -1+2*i/nx; w = 9.6 if y < 3.5 else 9.6-3*min(1, (y-3.5)/1.2); k = max(0, abs(u)-.86)/.14; V.append((u*w, y, TZ(y)-.5*k*k-.16*math.exp(-(u/.03)**2)))
    me = bpy.data.meshes.new("to"); me.from_pydata(V, [], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]); me.materials.append(red); smooth(link(bpy.data.objects.new("to", me)))
    # eyes, brows, nose
    ez = 8.0+d; grn, rd = mat("#12a850", emit=1.0), mat("#e01f2a", emit=1.1); am = mat("#ffb03a", emit=1.2)
    for q, m in ((-1, grn), (1, rd)):
        m = am if shut else m; ball((q*6.4, 5.7, ez), 1.95, st2, (1.35, .5, .72)); ball((q*6.4, 4.95, ez), 1.7, m, (1.3, .3, .58))
        if shut: ball((q*6.4, 4.4, ez), .5, dark, (1, .4, 1.5))
        box(q*6.4-3.0, q*6.4+3.0, 4.0, 6.5, ez+.75, ez+1.9, st, .4, rot=(0, q*(-.16 if not shut else .2), 0)); P["e0" if q < 0 else "e1"] = (q*6.4, 4.4, ez)
    box(-1.5, 1.5, 3.4, 6.5, 6.35+d, 10+d, st, .7); [ball((q*1.35, 3.9, 6.95+d), .8, st, (1, 1, .8)) for q in (-1, 1)]; [ball((q*.75, 3.25, 6.6+d), .34, inside, (1, .6, .7)) for q in (-1, 1)]
    for i in range(46): x = R.uniform(-13, 13); y, z = R.choice(((5.0, 9.9+d), (4.6, -1.7), (5.6, 10.4+d))); abs(x) > (2 if z > 0 else 8.6) and ball((x, y+R.uniform(-.2, .6), z+R.uniform(-.2, .3)), R.uniform(.3, .8), moss, (1.3, 1, .6), 16)
    for q in (-1, 1):   # burning bowls either side
        x = q*10.6; cyl((x, .6, -4), (x, .6, .2), .4, st2); lathe([(0, 0), (.4, 0), (1.0, .7), (.86, .7), (0, .4)], brass, loc=(x, .6, .2)); blob([((x+R.uniform(-.35, .35), .6, 1.0+k*.28), .62-k*.09) for k in range(5)], mat("#ff8a1a", emit=2.5)); light("AREA", (x, -.6, 2), (0, 4, 2), 260, "#ff8a3a", 1.5)
    light("AREA", (0, 13, 1.6), (0, 0, 0), 2600 if not shut else 3600, "#ff6a2a", 8, 2); light("AREA", (0, -12, 11), (0, 5, 3), 2300, "#ffd8c0", 14, 4); light("AREA", (-12, -6, 9), (0, 5, 5), 900, "#8a9aff", 6)
    for i, x in enumerate(XS): P[f"p{i}"] = (x*.94, -1.6, TZ(0))
    if shut:
        for i, g in ((2, 2.5), (5, 4.5), (7, 6.5)): x = -6.6+g*13.2/8; picture(i, (x, 6.3, .72), 1.75, 1.0); P[f"j{i}"] = (x, 4.6, -.9)
        light("AREA", (0, 5.9, 3.2), (0, 6.4, 0), 200, "#ff9a5a", 10, .5); camera((0, -19, 4.9), (0, 0, 2.95), 34)
    else: P.update(t0=(-6.4, 5.5, 4.3), t1=(6.4, 5.5, .6)); camera((0, -19, 4.9), (0, 0, 3.4), 34)

# ============ The Great Fibbini: a magic show with two cabinets ============
if G == "magic":
    poof = N == "2"; sky([(0, "#2a1450"), (1, "#0c0620")], .5); fl = mat("#6a2f1c", .2, noise=.35, nscale=.8, coat=.8); box(-30, 30, -20, 12, -1.5, -1.2, fl, 0)
    for i in range(24): box(-13+i*1.1, -12.98+i*1.1, -20, 9, -1.21, -1.195, dark, 0)
    def drape(x0, x1, y, z0, z1, m, k=2.0, a=.34):
        n = int((x1-x0)*14); V = [(x0+(x1-x0)*i/n, y+a*sin(i/14*k*pi)+.08*sin(i*.21), z) for z in (z0, z1) for i in range(n+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(i, i+1, n+2+i, n+1+i) for i in range(n)]); me.materials.append(m); smooth(link(bpy.data.objects.new("cu", me)))
    drape(-16, 16, 9, -1.2, 13, mat("#4a2fd0", .75, noise=.25, nscale=.5), 1.6); cr = mat("#c01a3a", .7); drape(-15, -11.2, 1.5, -1.2, 12, cr); drape(11.2, 15, 1.5, -1.2, 12, cr)
    stm = mat("#ffd35a", emit=2.2)
    for i in range(70):
        x, z = R.uniform(-12, 12), R.uniform(1, 11); r = R.choice((.07, .1, .16)); v = [(r*(1 if j % 2 == 0 else .42)*cos(pi/2+j*pi/5), 0, r*(1 if j % 2 == 0 else .42)*sin(pi/2+j*pi/5)) for j in range(10)]; me = bpy.data.meshes.new("s"); me.from_pydata(v, [], [tuple(range(10))]); me.materials.append(stm); link(bpy.data.objects.new("s", me)).location = (x, 8.45, z)
    for i in range(27): x = -11.7+i*.9; ball((x, -4.2, -1.12), .13, mat("#ffe0a0", emit=8), n=12); box(x-.3, x+.3, -4.6, -4.35, -1.2, -.95, gold, .06)
    def cabinet(cx, c, sign, sc, open_):
        lac = mat(c, .2, coat=1); y0, y1 = 2.6, 5.4; w = 2.35; z1 = 5.3
        box(cx-w, cx+w, y1-.2, y1, -.7, z1, lac, .05); [box(cx+q*w-.14, cx+q*w+.14, y0, y1, -.7, z1, lac, .05) for q in (-1, 1)]; box(cx-w-.3, cx+w+.3, y0-.3, y1+.2, z1, z1+.4, gold, .1); box(cx-w-.3, cx+w+.3, y0-.3, y1+.2, -1.2, -.7, gold, .1)
        if open_:
            box(cx-w+.15, cx+w-.15, y1-.3, y1-.2, -.7, z1, mat("#120a2a", .8), 0); light("AREA", (cx, y0+.8, z1-.2), (cx, 4.5, 0), 120, sc, 3, 1)
            for q in (-1, 1): g_ = group(new(lambda: (box(0, q*2.2, -.08, .08, -.65, z1-.05, lac, .05), box(q*.25, q*1.95, -.14, -.08, -.3, z1-.4, gold, .04), box(q*.4, q*1.8, -.18, -.12, -.15, z1-.55, lac, .04))), (cx+q*w, y0, 0), (0, 0, q*-.95))
            [ball((cx+R.uniform(-1.8, 1.8), 4.6, R.uniform(.4, 4.8)), .05, mat(sc, emit=9), n=8) for _ in range(22)]
        else:
            for q in (-1, 1): box(cx, cx+q*2.3, y0-.1, y0+.08, -.65, z1-.05, lac, .05); box(cx+q*.25, cx+q*2.05, y0-.16, y0-.1, -.3, z1-.4, gold, .04); box(cx+q*.4, cx+q*1.9, y0-.2, y0-.14, -.15, z1-.55, lac, .04); ball((cx+q*.16, y0-.25, 2), .12, gold)
        box(cx-1.9, cx+1.9, y0-.2, y0+.2, z1+.55, z1+1.75, mat("#120a2a", .5), .15); words(sign, (cx, y0-.25, z1+1.13), 1.05, mat(sc, emit=5)); [ball((cx-1.75+k*.35, y0-.24, z), .07, mat("#ffe0a0", emit=8), n=10) for k in range(11) for z in (z1+.62, z1+1.68)]
    cabinet(-7.3, "#0f7a52", "TRUTH", "#4aff9a", not poof or True); cabinet(7.3, "#b01a34", "LIE", "#ff5a5a", True)
    if not poof: box(-4.3, 4.3, 5.2, 5.4, 2.9, 7.6, gold, .2); box(-4.1, 4.1, 5.1, 5.25, 3.1, 7.4, mat("#fff3da", .8, emit=.45), .1); [cyl((q*3.6, 5.3, 7.5), (q*3.6, 5.3, 13), .05, gold) for q in (-1, 1)]
    else:
        box(-4.3, 4.3, 5.2, 5.4, 2.9, 7.6, gold, .2); box(-4.1, 4.1, 5.1, 5.25, 3.1, 7.4, mat("#fff3da", .8, emit=.45), .1); [cyl((q*3.6, 5.3, 7.5), (q*3.6, 5.3, 13), .05, gold) for q in (-1, 1)]
        pf = [mat(c, .9, emit=.35) for c in ("#c86aff", "#ff8ad8", "#e0b0ff")]
        for q_ in range(3): blob([((-7.0+R.uniform(.1, 2.5)*cos(a)*1.2, 2.2+R.uniform(-.7, .4), 1.6+R.uniform(.1, 2.3)*sin(a)), R.uniform(.7, 1.25)) for a in [R.uniform(0, 2*pi) for _ in range(17)]], pf[q_], .1)
        for i in range(60): ball((-7+R.gauss(0, 2.6), 1, 2+R.gauss(0, 1.9)), .06, stm, n=8)
    P.update(s0=(-4.1, 5.1, 7.4), s1=(4.1, 5.1, 3.1), f=(0, 1.5, .1))
    for i, x in enumerate((-8.4, -6.5, -4.6, -2.7, 2.7, 4.6, 6.5, 8.4)): P[f"p{i}"] = (x, -1.6, -1.2)
    [light("SPOT", (q*9, -10, 11), (q*6, 2, 1.5), 3800, "#ffe2c0", .6, spot=44) for q in (-1, 1)]; light("SPOT", (0, -11, 12), (0, 3, 2.5), 3200, "#fff0dc", .6, spot=40); light("AREA", (0, 4, 11), (0, 9, 4), 3800, "#9a7aff", 20, 3); light("AREA", (0, -12, 4), (0, 0, 1), 300, "#ffc0e0", 14, 3)
    tvcam()

# ============ Full of Hot Air: balloons over the cactus desert ============
LIVES = {"1": [4, 5, 3, 5, 2, 1, 4, 3], "2": [4, 5, 3, 5, 1, 0, 3, 3]}
if G == "sky":
    n2 = N == "2"; sky([(0, "#d8f2f6"), (.08, "#8fdcf4"), (.3, "#38a4e8"), (1, "#1f6fd0")], 1)
    sand = mat("#f0963a", .95, noise=.2, nscale=.5, c2="#ffb45a", bump=.15); hf = lambda x, y: -3.1+.35*sin(x*.3+y*.2)+.5*sin(x*.07+y*.09)*min(1, max(0, y-6)/10); ground(hf, -80, 80, -14, 110, sand, 200, 160)
    for x, y, w, h in ((-34, 80, 9, 13), (-17, 95, 7, 9), (30, 85, 10, 14), (14, 100, 6, 8)): lathe([(w*1.3, 0), (w, h*.35), (w*.86, h*.4), (w*.8, h), (0, h)], mat("#d8694a", .95, noise=.3, nscale=.2, c2="#f08a5a", bump=.4), 9, loc=(x, y, -3))
    cg = [mat(c, .75, noise=.15, nscale=2) for c in ("#3f9a4a", "#2f8a52", "#5aa83a")]; spine = mat("#fff2d0", .6); flw = mat("#ff4a8a", .6)
    def cactus(x, y, h, r, m, arms=True, sp=True):
        z = hf(x, y)-.1
        def limb(p, q, r):
            p, q = Vector(p), Vector(q); L = (q-p).length; prof = [(r*(.86 if False else 1), 0)]+[(r, L)]+[(r*cos(a), L+r*sin(a)) for a in seg(0, pi/2, 8)][1:]; nn = 96; V = [((rr*(1+.11*cos(12*2*pi*i/nn)))*cos(2*pi*i/nn), (rr*(1+.11*cos(12*2*pi*i/nn)))*sin(2*pi*i/nn), zz) for rr, zz in prof for i in range(nn)]; f = [(j*nn+i, j*nn+(i+1) % nn, (j+1)*nn+(i+1) % nn, (j+1)*nn+i) for j in range(len(prof)-1) for i in range(nn)]; me = bpy.data.meshes.new("k"); me.from_pydata(V, [], f); me.materials.append(m); o = smooth(link(bpy.data.objects.new("k", me))); o.location = p
            if sp:
                vs, fs = [], []
                for a in range(12):
                    for k in range(int(L/.26)+1):
                        t = a*pi/6; b = Vector((cos(t), sin(t), 0)); c = p+b*r*1.1+Vector((0, 0, .08+k*.26))
                        for e in (-.5, 0, .5): u = (b+Vector((-sin(t)*e, cos(t)*e, .3*abs(e)))).normalized()*.2; s = Vector((0, 0, .014)); i0 = len(vs); vs += [c-s, c+s, c+u]; fs.append((i0, i0+1, i0+2))
                me = bpy.data.meshes.new("sp"); me.from_pydata(vs, [], fs); me.materials.append(spine); link(bpy.data.objects.new("sp", me))
        limb((x, y, z), (x, y, z+h), r); ball((x, y, z+h+r*1.0), r*.3, flw, (1.2, 1.2, .7), 12)
        if arms:
            for q, hh in ((-1, .38), (1, .55)): a = r*2.6; ball((x+q*a, y, z+h*hh), r*.62, m, n=24); cyl((x, y, z+h*hh), (x+q*a, y, z+h*hh), r*.6, m); limb((x+q*a, y, z+h*hh), (x+q*a, y, z+h*(hh+.3)), r*.6)
    for x, y, h, r, k in ((-9.6, 3, 2.3, .42, 0), (-5.4, 4.5, 2.1, .4, 1), (-1.6, 3.6, 1.7, .36, 2), (6.0, 4.4, 2.2, .42, 1), (9.8, 3, 2.5, .44, 0), (-7.4, -.4, 1.0, .36, 2), (1.1, -.2, .9, .34, 0), (8.0, -.8, 1.0, .36, 2), (-3.6, -.9, .8, .32, 1)): cactus(x, y, h, r, cg[k])
    cactus(XS[5], .2, 1.55, .5, cg[1], arms=False)
    for i in range(40): x, y = R.uniform(-40, 40), R.uniform(12, 60); cactus(x, y, R.uniform(1.6, 3.4), .42, cg[i % 3], sp=False)
    cw = mat("#ffffff", 1, emit=.18)
    for x, y, z, s in ((-15, 40, 11, 2.2), (17, 46, 9.5, 2.6), (3, 60, 13, 2.4), (-30, 60, 14, 3), (30, 60, 16, 3)): [ball((x+(k-3)*s*.75+R.uniform(-.3, .3), y+R.uniform(-1, 1), z+R.uniform(0, .5)*s), s*(1.15-.2*abs(k-3)), cw, (1, 1, .8), 24) for k in range(7)]
    BC = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]; L = LIVES[N]; wick = mat("#b9793c", .8, noise=.4, nscale=9, bump=.5); wick2 = mat("#8a5426", .8); strg = mat("#fff6e2", .8)
    for i, x in enumerate(XS):
        k = L[i]; z = -.95+k*.42; y = 0; m = mat(BC[i], .12, coat=1, trans=.12)
        if k == 0: P[f"p{i}"] = (x, 0, hf(XS[5], .2)+1.9); continue
        lathe([(0, 0), (.4, 0), (.56, .55), (.5, .55), (0, .1)], wick, 40, loc=(x, y, z)); torus((x, y, z+.55), .54, .07, wick2); P[f"p{i}"] = (x, y-.5, z+.45); P[f"n{i}"] = (x, y-.5, z)
        SP = {1: [(0, 0)], 2: [(-.42, 0), (.42, .15)], 3: [(-.48, 0), (.48, .05), (0, .72)], 4: [(-.5, 0), (.5, 0), (-.3, .85), (.45, .9)], 5: [(-.55, 0), (.5, -.05), (-.6, .85), (.5, .85), (0, 1.5)]}[k]
        for j, (a, b) in enumerate(SP):
            p = Vector((x+a, y+.25+.3*(j % 2), z+2.3+b*.82)); ball(p, .5, m, (.92, .92, 1.12), 40); cyl(p-Vector((0, 0, .66)), p-Vector((0, 0, .52)), .1, m, .03)
            q = 1 if a > 0 else -1; cable([tuple(p-Vector((0, 0, .62))), (x+q*.62, y+.15, z+1.1), (x+q*.52, y, z+.55)], .014, strg)
    if n2:
        for i, zz in ((4, 2.7), (5, 2.9), (6, 3.75)):
            for j in range(9): a = j*2*pi/9+.2; r = R.uniform(.35, .75); q = (XS[i]+(.35 if i == 6 else 0)+r*cos(a), -.2, zz+r*sin(a)); o = ball(q, .13, mat(BC[i], .3, coat=1), (1.7, .25, .8), 12, (0, -a, 0))
    # the plane, towing the claim behind it
    rd = mat("#d8262f", .25, coat=1); cream = mat("#fff3da", .4, coat=.5); by, bz = 2.0, 6.8
    def plane():
        lathe([(0, -1.9), (.28, -1.8), (.62, -.6), (.66, .5), (.5, 1.15), (0, 1.3)], rd).rotation_euler = (0, pi/2, 0); lathe([(.52, 1.1), (.44, 1.42), (0, 1.5)], brass).rotation_euler = (0, pi/2, 0)
        box(-.55, .75, -2.4, 2.4, .62, .74, cream, .05); box(-.5, .7, -2.4, 2.4, -.5, -.4, cream, .05); [cyl((.1, q*1.7, -.4), (.1, q*1.7, .65), .04, wick2) for q in (-1, 1)]; box(-2.0, -1.5, -.8, .8, .02, .1, cream, .03); box(-2.05, -1.5, -.05, .05, 0, .85, rd, .05); cyl((1.5, 0, 0), (1.62, 0, 0), .16, gold); box(1.55, 1.6, -.09, .09, -1.0, 1.0, wick2, .02, rot=(.7, 0, 0)); [torus((.6, q*.5, -.95), .2, .09, dark, (pi/2, 0, 0)) for q in (-1, 1)]
    group(new(plane), (8.2, by, bz), (0, -.1, .22)); P["pl"] = (8.05, by-.8, bz+.62)
    nx = 80; x0, x1 = -8.6, 4.9; V = [(x, by+.18*sin(x*1.1), z+.07*sin(x*.9)) for z in (bz-1.25, bz+1.25) for x in seg(x0, x1, nx)]; me = bpy.data.meshes.new("bn"); me.from_pydata(V, [], [(i, i+1, nx+2+i, nx+1+i) for i in range(nx)]); me.materials.append(mat("#fffaf0", .8, emit=.12)); smooth(link(bpy.data.objects.new("bn", me)))
    [cable([(x1, by, bz+q*1.2), (6.3, by, bz)], .025, strg) for q in (-1, 1)]; [cyl((x, by-.02, bz-1.32), (x, by-.02, bz+1.32), .05, wick2) for x in (x0, x1)]; P.update(s0=(x0, by, bz+1.2), s1=(x1, by, bz-1.2))
    light("SUN", (-8, -9, 11), (0, 0, 0), 4.0, "#fff0d0", 2); light("AREA", (0, -14, 3), (0, 0, 2), 700, "#ffe0c0", 14, 6); camera((0, -19, 2.9), (0, 0, 2.95), 34)

# ============ The Truth Machine: a mad laboratory full of gunge ============
if G == "lab":
    n2 = N == "2"; sky([(0, "#1a3a52"), (1, "#0c1c30")], .5); box(-30, 30, -20, 12, -1.6, -1.3, texmat(tex(lambda u, v: np.where((((u*2).astype(int)+(v*2).astype(int)) % 2)[..., None] > 0, col("#e9e2cc"), col("#24606a"))), .25), 0, uv=2.4)
    wl = texmat(tex(lambda u, v: np.where((((u*4) % 1 < .04) | ((v*4) % 1 < .04))[..., None], col("#0f3a44"), col("#1c6470"))), .3); box(-30, 30, 9, 9.4, -1.3, 14, wl, 0, uv=3)
    en = mat("#f0a024", .28, coat=1, noise=.08); en2 = mat("#d8473a", .28, coat=1); goo = mat("#74e02a", .12, coat=1, emit=.45); gg = mat("#8af03a", .1, coat=1, emit=1.0); cop = mat("#d07a42", .25, 1); gl = mat("#d8fff0", .03, alpha=.07, coat=1); blk = mat("#12201c", .3)
    box(-6.6, 6.6, 4.4, 8, -1.3, 8.0, en, .5); box(-6.0, 6.0, 4.1, 4.6, 2.75, 7.5, blk, .4); box(-5.7, 5.7, 4.0, 4.2, 3.0, 7.25, mat("#0f3a2a", .25, coat=1, emit=.5), .35); P.update(s0=(-5.7, 4, 7.25), s1=(5.7, 4, 3.0)); [cyl((x, 4.2, z), (x, 4.05, z), .12, steel) for x in (-6.3, 6.3) for z in (2.4, 7.6)]
    for i in range(20): ball((-5.9+i*.62, 4.2, 7.78), .13, mat(("#ffe07a", "#ff6a4a", "#7affb0")[i % 3], emit=7), n=12)
    # the dial: truth on one side, lie on the other
    dx, dz, dr = -9.4, 5.6, 1.95
    def dial():
        T_ = lambda r, y, m: lathe([(0, 0), (r, 0), (r, .16), (0, .18)], m, loc=(0, 0, y)); T_(dr+.2, -.2, en2); T_(dr, .02, mat("#fff3da", .5)); torus((0, 0, .16), dr+.06, .14, brass)
        for a0, a1, c in ((.12, 1.45, "#e0303a"), (1.69, 3.02, "#1fa45a")):
            V = []; k = 30
            for i in range(k+1): a = a0+(a1-a0)*i/k; V += [(1.05*cos(a), 1.05*sin(a), .23), (1.68*cos(a), 1.68*sin(a), .23)]
            me = bpy.data.meshes.new("a"); me.from_pydata(V, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(k)]); me.materials.append(mat(c, .4)); link(bpy.data.objects.new("a", me))
        a = 1.72 if not n2 else 2.55; cyl((0, 0, .32), (1.6*cos(a), 1.6*sin(a), .32), .07, dark, .02); ball((0, 0, .32), .2, brass)
        words("TRUTH", (-.78, -.5, .22), .42, mat("#1a8a4a"), (0, 0, 0), .01); words("LIE", (.8, -.5, .22), .42, mat("#c8202c"), (0, 0, 0), .01)
    group(new(dial), (dx, 5.0, dz), (pi/2, 0, 0)); cyl((dx, 5.6, -1.3), (dx, 5.6, dz-1.6), .45, en2)
    # a glass vat of the stuff
    vx = 9.4; lathe([(1.75, 0), (1.75, 5.0), (1.5, 5.6)], gl, loc=(vx, 5.6, 1.4)); cyl((vx, 5.6, 1.45), (vx, 5.6, 5.3), 1.62, goo); cyl((vx, 5.6, -1.3), (vx, 5.6, 1.4), 1.95, en2, b=.12); cyl((vx, 5.6, 6.9), (vx, 5.6, 7.5), 1.7, brass, b=.12); torus((vx, 5.6, 1.4), 1.85, .14, brass)
    for i in range(26): a = R.uniform(pi, 2*pi); ball((vx+1.58*cos(a), 5.6+1.58*sin(a), R.uniform(1.8, 5.2)), R.uniform(.07, .24), gg, n=16)
    cable([(vx, 5.6, 7.5), (vx, 5.6, 8.6), (vx-2, 5, 8.6), (6.0, 5, 8.4)], .28, cop); cable([(-11.5, 1.2, 2.35), (11.5, 1.2, 2.35)], .24, cop); [cable([(q*6.9, 5, 1.6), (q*6.9, 1.2, 1.6), (q*6.9, 1.2, 2.35)], .2, cop) for q in (-1, 1)]
    LV = [.25, .5, .9, .1, .7, .85, .35, .6] if not n2 else [.25, .5, 1.0, .1, .7, 1.0, .35, .6]; bz = -1.0; H_ = 1.75
    for i, x in enumerate(XS):
        hit = n2 and i in (2, 5); cyl((x, 0, -1.3), (x, 0, bz), .98, en2, b=.07); torus((x, 0, bz), .93, .07, brass); lathe([(.88, 0), (.88, H_), (.93, H_+.03), (.84, H_+.03), (.82, 0)], gl, loc=(x, 0, bz)); torus((x, 0, bz+H_), .88, .035, mat("#e8fff4", .1, coat=1))
        cyl((x, 1.2, 2.35), (x, .1, 2.35), .15, cop); cyl((x, .1, 2.45), (x, .1, 1.98+.12), .2, brass, .3); picture(i, (x, 0, bz+1.02), 1.5, 1.0)
        h = LV[i]*H_*.86
        if not hit:
            lathe([(0, 0), (.8, 0), (.8, h), (0, h)], mat("#74e02a", .12, coat=1, emit=.35, alpha=.42), loc=(x, -.0, bz+.02)); [ball((x+R.uniform(-.6, .6), -.62, bz+h*R.random()), R.uniform(.04, .1), gg, n=12) for _ in range(6)]
        else:
            lathe([(0, 0), (.8, 0), (.8, H_), (0, H_)], mat("#74e02a", .12, coat=1, emit=.35, alpha=.7), loc=(x, 0, bz+.02)); cyl((x, .1, 2.1), (x, .1, 1.2), .26, goo, .36)
            q = random.Random(i); B = [((x+.95*cos(a), -.75+.25*sin(3*a), bz+H_+.02), .34) for a in seg(pi, 2*pi, 9)]+[((x+dxx, -.86, bz+H_-k*.17), .3-.03*k) for dxx, L in ((-.7, 5), (-.28, 3), (.15, 6), (.55, 4), (.85, 3)) for k in range(L)]; blob(B, goo, .06); blob([((x+q.uniform(-.55, .55), -.2+q.uniform(-.2, .2), 1.0+q.uniform(0, .5)), .42) for _ in range(9)], goo, .06); blob([((x+q.uniform(-1.1, 1.1), -1.1+q.uniform(-.4, .2), -1.28), .38) for _ in range(9)], goo, .07)
        P[f"p{i}"] = (x, -1, -1.3)
    P["pr"] = (0, 2.6, .2)
    light("AREA", (0, -10, 10), (0, 2, 1), 1900, "#fff0d8", 16, 4); light("AREA", (-10, -6, 7), (0, 3, 3), 500, "#7ad8ff", 5); light("AREA", (vx, 2, 4), (4, 0, 0), 260, "#9aff5a", 3); light("AREA", (0, 6, 12), (0, 9, 6), 700, "#ffd8a0", 20, 1); light("AREA", (0, -4, 9), (0, 9, 5), 2600, "#a8e8ff", 24, 2); camera((0, -19, 4.9), (0, 0, 2.55), 32.5)
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
