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

# ============ Timeline: the time-travelling couch ============
def couch(loc, s=1, rz=0, ry=0):
    v = mat("#d1452b", .75, noise=.25, nscale=3, bump=.05); v2 = mat("#e2583a", .75, noise=.2, nscale=3, bump=.05); wood = mat("#4a2413", .35, coat=.6); L = 17.2
    def go():
        box(-L/2, L/2, -1.0, 1.4, -.75, -.2, v, .16); box(-L/2, L/2, .8, 1.7, -.6, 2.3, v, .3)
        for i in range(8): box(XS[i]-1.03, XS[i]+1.03, -1.1, .9, -.28, .18, v2, .17); box(XS[i]-1.02, XS[i]+1.02, .5, 1.1, .1, 2.15, v2, .24); ball((XS[i], .5, 1.25), .08, brass, n=12)
        cyl((-L/2, 1.25, 2.3), (L/2, 1.25, 2.3), .34, v)
        for q in (-1, 1):
            x = q*(L/2+.35); box(x-.4, x+.4, -1.15, 1.6, -.75, 1.0, v, .2); cyl((x, -1.2, 1.05), (x, 1.6, 1.05), .5, v); lathe([(0, 0), (.36, 0), (.36, .05), (0, .06)], brass).matrix_world = __import__("mathutils").Matrix.Translation((x, -1.2, 1.05)) @ __import__("mathutils").Matrix.Rotation(pi/2, 4, "X")
            cyl((x, -.9, -1.15), (x, -.9, -.7), .14, wood, .2); 
        # the engine: brass boilers and pipes strapped underneath, and jets
        for x in (-6, -2, 2, 6): cyl((x-1.3, .1, -1.05), (x+1.3, .1, -1.05), .3, brass, b=.05); cyl((x-1.5, .1, -1.05), (x-1.3, .1, -1.05), .12, steel); cyl((x+1.3, .1, -1.05), (x+2.7, .1, -1.05), .09, steel); lathe([(.2, 0), (.42, -.45), (.38, -.45), (.17, 0)], brass, loc=(x, .1, -1.3)); cyl((x, .1, -1.62), (x, .1, -3.0), .34, mat("#8fe6ff", emit=9), .02)
        # a standard lamp and the big lever
        x = L/2+.4; cyl((x, 1.5, .5), (x, 1.5, 4.0), .06, brass); lathe([(.35, .75), (.85, 0), (.82, 0), (.33, .75)], mat("#ffd58a", .8, emit=1.6), loc=(x, 1.5, 3.8))
        x = -L/2-.4; lathe([(0, 0), (.5, 0), (.42, .2), (0, .24)], brass, loc=(x, -.3, 1.5)); cyl((x, -.3, 1.6), (x-.5, -.3, 3.0), .07, steel); ball((x-.52, -.3, 3.1), .24, mat("#ffcf3a", .2, coat=1))
    group(new(go), loc, (0, ry, rz)).scale = (s, s, s)
    f = lambda x, y, z: (loc[0]+s*(x*cos(ry)+z*sin(ry)), loc[1]+s*y, loc[2]+s*(z*cos(ry)-x*sin(ry)))
    for i in range(8): P[f"p{i}"] = f(XS[i], -.9, .22)
def vortex(cx=0, cz=3.2):
    cs = ["#3a0f8a", "#5a14a8", "#a01a98", "#e02a6a", "#f0702a", "#ffb84a"]
    for i in range(46): t = i/45; y = 4+t*95; r = 13.5-t*4; k = min(5, int((1-t)*1.2+t*5.6)); torus((cx+sin(t*5)*t*7, y, cz+cos(t*4)*t*3), r*(1-t*.55), .10+.34*(i % 3 == 0)+.1*t, mat(cs[k], emit=.35+t*2.6), rot=(pi/2, 0, 0))
    for i in range(90): a = R.uniform(0, 2*pi); r = R.uniform(8, 12); y = R.uniform(4, 50); cyl((cx+r*cos(a), y, cz+r*sin(a)), (cx+r*.96*cos(a+.12), y+R.uniform(3, 9), cz+r*.96*sin(a+.12)), .035, mat(R.choice(cs[2:]), emit=2.5), n=6)
    ball((cx-6.6, 110, cz-2), 12, mat("#ffe0a0", emit=4))
def clock(p, r, rot, h=(.6, 2.1)):
    def go():
        lathe([(0, 0), (r, 0), (r, .16), (0, .16)], mat("#fff4dc", .5)); torus((0, 0, .14), r, r*.1, brass)
        for i in range(12): a = i*pi/6; k = r*.8; box(-.03*r, .03*r, -.1*r, .1*r, 0, .05, dark, 0).matrix_world = __import__("mathutils").Matrix.Translation((k*sin(a), k*cos(a), .18)) @ __import__("mathutils").Matrix.Rotation(-a, 4, "Z")
        for a, l, w in ((h[0], .5, .05), (h[1], .72, .035)): cyl((0, 0, .22), (l*r*sin(a), l*r*cos(a), .22), w*r, dark)
    group(new(go), p, rot)
if G == "couch":
    if N != "2":
        sky([(0, "#2a0f5a"), (1, "#14062e")], .7); vortex(0, 3.2 if N == "1" else 4.4)
        for p, r, ro in (((-8.6, 5, 7.6), 1.0, (1.2, .2, .3)), ((8.8, 6, 7.2), 1.25, (1.7, -.3, .2)), ((-11, 10, 3.6), .9, (1.9, .5, 0)), ((11.6, 12, 3.0), 1.0, (1.4, .4, .4)), ((3.2, 26, 9.5), 1.2, (1.5, 0, .5))): clock(p, r, ro) if not PH else 0
        if PH: clock((-2.3, 4, 8.6), .8, (1.3, .2, .2)); clock((2.7, 7, 6.8), .9, (1.8, -.3, .3))
        light("AREA", (0, -10, 9), (0, 0, 0), 2300, "#ffe6d0", 12, 4); light("AREA", (0, 9, 3), (0, 0, 1), 900, "#ff9ad0", 14, 6)
        if PH:
            box(-3.4, 3.4, -3, -1.6, -1.9, .5, mat("#4a2413", .35, coat=.7, noise=.3), .2); box(-3.1, 3.1, -3.06, -2.9, -1.7, .3, brass, .08); box(-.2, .2, -3.1, -1.4, .48, .56, dark, .02); cyl((0, -2.4, .3), (0, -2.9, 2.6), .13, steel); ball((0, -2.95, 2.8), .42, mat("#ffcf3a", .2, coat=1)); P["knob"] = (0, -2.95, 2.8)
            [cyl((x, -3.05, -.6), (x, -3.2, -.6), .5, mat("#fff4dc", .5)) and torus((x, -3.2, -.6), .5, .07, brass, (pi/2, 0, 0)) and cyl((x, -3.23, -.6), (x+.25*k, -3.23, -.3), .035, mat("#c8202c")) for x, k in ((-2, 1), (0, -1), (2, .3))]; camera((0, -15, 3.8), (0, 0, 3.4), 40)
        else: couch((0, 0, .55), .92); tvcam(4.9, 2.9)
    else:
        sky([(0, "#ffd9a0"), (.12, "#ffa878"), (.4, "#8f7fd0"), (1, "#4a4fa8")], .75); gr = mat("#4f9a2c", .95, noise=.4, nscale=1.2, c2="#7cc23e", bump=.3)
        ground(lambda x, y: -1.0+.25*sin(x*.35)+.15*sin(y*.5+x*.2)+max(0, y-12)*.12, -60, 60, -16, 70, gr); st = mat("#b9a68c", .9, noise=.35, nscale=1.6, bump=.35); st2 = mat("#a08d74", .9, noise=.3, nscale=1.6, bump=.3)
        X, Y = 4.6, 22
        def tower(x, y, r, h, roof=None):
            lathe([(r, 0), (r, h), (r*1.16, h+.3), (r*1.16, h+1), (0, h+1)], st, 48, loc=(x, y, 0))
            for i in range(10): a = i*pi/5; box(x+r*1.05*cos(a)-.24, x+r*1.05*cos(a)+.24, y+r*1.05*sin(a)-.24, y+r*1.05*sin(a)+.24, h+1, h+1.6, st, .04)
            if roof: lathe([(r*1.1, h+1.2), (0, h+4.4)], mat(roof, .7), 48, loc=(x, y, 0)); cyl((x, y, h+4.2), (x, y, h+5.8), .05, brass); box(x, x+1.3, y-.03, y+.03, h+5.0, h+5.7, mat("#d3202c", .8), 0)
        box(X-7, X+7, Y-.5, Y+.8, 0, 5.4, st2, .05); [box(X-6.6+i*1.1, X-6.0+i*1.1, Y-.6, Y-.2, 5.4, 6.0, st2, .04) for i in range(13)]
        tower(X-7, Y, 1.7, 7.6, "#7a2c3c"); tower(X+7, Y, 1.7, 7.0, "#7a2c3c"); tower(X-2.2, Y-.6, 1.2, 7); tower(X+2.2, Y-.6, 1.2, 7); tower(X+1, Y+5, 2.2, 11.5, "#7a2c3c"); box(X-1.1, X+1.1, Y-.75, Y-.4, 0, 3.4, mat("#3b2112", .8), .3)
        for i in range(26): x = R.uniform(-32, 34); y = R.uniform(16, 40); (abs(x-X) > 10) and [cyl((x, y, 0), (x, y, 1.5), .2, mat("#4a2a18")), ball((x, y, 2.9), 1.7, mat(R.choice(("#3f6e2c", "#56822f", "#c4752c")), .95, noise=.4, nscale=2), (1, 1, 1.15), 16)]
        for i in range(260): x = R.uniform(-14, 14); y = R.uniform(-9, 8); z = -1.0+.25*sin(x*.35)+.15*sin(y*.5+x*.2); cyl((x, y, z), (x+R.uniform(-.12, .12), y, z+R.uniform(.2, .45)), .035, gr, 0, 5)
        # shields and spears dropped by a startled army
        for x, y, a in ((-9.0, -1, .3), (-2.9, -.2, -.35)): cyl((x, y, -1), (x+a, y, 1.9), .045, mat("#6b431f")); cyl((x+a, y, 1.9), (x+a*1.13, y, 2.4), .11, steel, 0)
        o = lathe([(0, .3), (.5, .18), (.85, 0)], mat("#c8202c", .4, coat=.4), loc=(-3.9, -.9, -.85)); o.rotation_euler = (.35, .2, 0); ball((-3.98, -1.02, -.53), .15, brass)
        couch((2.9, 3, 1.55), .73, 0, .1); P["left"] = (-6.0, -2, -1.0)
        light("SUN", (-10, -6, 7), (0, 0, 0), 3.6, "#ffd0a0", 3); light("AREA", (0, -12, 7), (0, 0, 1), 700, "#ffe9d8", 14, 5); tvcam(4.6, 2.9)

# ============ Full House: the last night at the bingo hall ============
if G == "hall":
    pur = mat("#4a1f8a", .9, noise=.2, nscale=2); sky([(0, "#3a4f9a"), (.3, "#16204f"), (1, "#080c26")], .8); fl = mat("#5a2436", .5, noise=.3, nscale=.8, coat=.3); box(-40, 40, -25, 9, -1.4, -1.0, fl, 0)
    big = N == "2"; hx, hz, hr = (4.3, 4.3, 3.9) if big else (7.5, 5.0, 1.35); br = [mat(c, .85, noise=.25, nscale=3) for c in ("#6b3aa8", "#5f3298", "#7845b8", "#6a37a0")]
    b0 = [box(-.5, .5, -.25, .25, -.21, .21, m, .03) for m in br]; [setattr(b, "location", (0, 60, -90)) for b in b0]
    rr = random.Random(4); fallen = []
    for k in range(28 if not PH else 46):
        for i in range(-20, 21):
            x, z = i*1.04+(k % 2)*.52, -.8+k*.45; d = math.hypot(x-hx, (z-hz)*1.05)+rr.uniform(-.35, .35)
            if d < hr: continue
            o = dup(b0[rr.randrange(4)], (x, 9+(-rr.uniform(0, .35) if d < hr+.7 else 0), z)); o.modifiers.new("b", "BEVEL").width = .03
            if d < hr+.8: o.rotation_euler = (0, rr.uniform(-.12, .12), rr.uniform(-.1, .1))
    stars(140, 70); ball((9 if big else 20, 66, 15), 3.4, mat("#fff4d8", emit=3))
    [box(x-w, x+w, 40, 42, -4, h, mat("#141a3a", .9), 0) for x, w, h in ((-2, 3, 6), (6, 2.4, 9), (12, 3, 5), (17, 2, 11), (24, 4, 7))]
    # the stage: gold arch with bulbs, curtains, a sign
    bl = mat("#ffe0a0", emit=9); wood = mat("#7a3f1c", .35, coat=.6, noise=.3)
    def swag(x0, x1, y, z0, z1, m):
        n = int((x1-x0)*14); V = [(x0+(x1-x0)*i/n, y+.3*sin(i/14*2.2*pi), z) for z in (z0, z1) for i in range(n+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(i, i+1, n+2+i, n+1+i) for i in range(n)]); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; link(bpy.data.objects.new("cu", me))
    if not PH:
        swag(-14, -9.0, 7.6, -1, 12, mat("#a3173a", .8)); 
        if not big: swag(9.6, 14, 7.6, -1, 12, mat("#a3173a", .8))
        for i in range(30): x = -11.5+i*.8; (big and abs(x-hx) < 3.6) or ball((x, 7.2, 9.4-.0*i), .13, bl, n=12)
        box(-12, 12, 7.3, 7.9, 9.0, 9.25, gold, .05); box(-12, 12, 7.3, 7.9, 9.55, 9.8, gold, .05)
    # the ball cage
    cx, cy, cz, cr = ((-8.0, 2.0, 3.2, 1.55) if not PH else (0, 0, 7.1, 1.7)); bc = ["#e0262f", "#1f6fe5", "#18a04a", "#f28a16"]; mm = [mat(c, .15, coat=1) for c in bc]; wm = mat("#fffaf0", .3)
    for i in range(12): a = i*pi/12; torus((cx, cy, cz), cr, .028, gold, (pi/2, 0, a))
    for t in (-.6, -.3, 0, .3, .6): o = torus((cx, cy, cz+cr*t), cr*math.sqrt(1-t*t), .028, gold)
    q = random.Random(2)
    for i in range(24): a = q.uniform(0, 2*pi); r = q.uniform(0, 1.05)*cr/1.55; z = cz-cr*.62+(i//9)*.42+r*r*.18; p = (cx+r*cos(a), cy+r*sin(a), z); ball(p, .27, mm[i % 4], n=20); ball((p[0], p[1]-.09, p[2]+.02), .2, wm, n=16)
    for d in (-1, 1): cyl((cx+d*(cr+.25), cy, cz-2.6), (cx+d*(cr+.25), cy, cz+.05), .1, gold); ball((cx+d*(cr+.25), cy, cz), .2, gold)
    cyl((cx+cr+.2, cy, cz), (cx+cr+.75, cy, cz), .06, gold); cyl((cx+cr+.75, cy, cz), (cx+cr+.75, cy-.1, cz-.7), .05, gold); box(cx-2.2, cx+2.2, cy-1, cy+1, cz-2.9, cz-2.5, mat("#8c1230", .4, coat=.6), .08); box(cx-1.9, cx+1.9, cy-.8, cy+.8, -1.2, cz-2.85, wood, .05)
    if not PH:
        box(-9.2, 9.2, -2.6, -.6, -.45, -.25, mat("#2f8f5a", .9), .04); box(-9.3, 9.3, -2.7, -2.5, -1.4, -.22, wood, .05)
        for x in XS: box(x-.62, x+.62, -2.45, -1.55, -.25, -.22, mat("#fffaf0", .6), .01, rot=(0, 0, R.uniform(-.06, .06)))
        P.update({f"p{i}": (x, -1.2, -.1) for i, x in enumerate(XS)})
    if big:
        bx, bz = 3.0, 4.4; ball((bx, 5.6, bz), 1.95, mat("#30343c", .38, .8, bump=.08, noise=.2)); torus((bx, 5.6, bz+2.05), .3, .1, steel, (pi/2, 0, 0)); [torus((bx+.13*k, 5.6+.12*k, bz+2.45+k*.42), .24, .075, steel, (pi/2, 0, pi/2*(k % 2))) for k in range(18)]; P["ball"] = (bx, 3.6, bz)
        for i in range(70): a = q.uniform(0, 2*pi); r = q.uniform(0, 4.5); o = dup(b0[q.randrange(4)], (hx+r*cos(a)*1.1, 4.4+r*sin(a)*.5, -.8+max(0, 1.4-r*.5)*q.random()), (q.uniform(0, 3), q.uniform(0, 3), q.uniform(0, 3)))
        for i in range(26): a = q.uniform(0, 2*pi); r = q.uniform(1.8, 4.2); dup(b0[q.randrange(4)], (hx+r*cos(a), q.uniform(1, 6), hz+r*sin(a)), (q.uniform(0, 3), q.uniform(0, 3), q.uniform(0, 3)), q.uniform(.4, 1))
        light("AREA", (hx+2, 14, 9), (0, 0, 0), 3800, "#9fb8ff", 7); light("SPOT", (hx-3, -9, 9), (bx, 5, bz), 1600, "#ffe0b0", .5, spot=40)
    light("AREA", (0, -8, 11), (0, 2, 0), 2600, "#ffe0b8", 18, 5); light("AREA", (-9, -5, 8), (cx, cy, cz), 700, "#ffd0f0", 5); light("AREA", (0, 5, 9), (0, 9, 3), 900, "#ffc890", 20, 1.5)
    if PH: camera((0, -15, 4.4), (0, 0, 4.3), 40)
    else: tvcam()

# ============ Take Your Pick: top of the poster ============
if G == "fest":
    storm = N == "2"
    sky([(0, "#ff8a3a"), (.1, "#ff4a6a"), (.3, "#a01aa8"), (1, "#2f0f8a")] if not storm else [(0, "#6a5f8a"), (.12, "#3c3568"), (.5, "#1c1840"), (1, "#0c0a22")], .85 if not storm else .7)
    gr = mat("#5a3f6a" if not storm else "#2a2644", .95, noise=.35, nscale=1); ground(lambda x, y: -2.2+max(0, y-14)*.07+1.6*sin(x*.09+y*.05)*(y > 14), -80, 80, -16, 90, gr)
    tr = mat("#c9ced8", .3, .9); deck = mat("#4a2f6a", .6, noise=.25)
    def truss(p, q, w=.42, n=12):
        p, q = Vector(p), Vector(q); d = (q-p).normalized(); u = d.cross(Vector((0, 1, 0))).normalized()*w/2; v = Vector((0, 1, 0))*w/2; C = [u+v, u-v, -u+v, -u-v]
        for c in C: cyl(p+c, q+c, .045, tr, n=10)
        for i in range(n): a, b = p.lerp(q, i/n), p.lerp(q, (i+1)/n); [cyl(a+C[s], b+C[t], .025, tr, n=6) for s, t in (((0, 2), (1, 3)) if i % 2 else ((2, 0), (3, 1)))]
    if not PH:
        box(-10.2, 10.2, -2.2, 6, -1.3, -.4, deck, .08); box(-10.2, 10.2, -2.3, -2.15, -.62, -.42, mat("#ff9ad8", emit=5) if not storm else mat("#7a9aff", emit=5), .02)
        for d in (-1, 1): truss((d*9.7, 1, -.4), (d*9.7, 1, 9.4), n=16); [box(d*11.6-1.0, d*11.6+1.0, -.2, 1.6, -1.6+k*1.55, -.12+k*1.55, mat("#17151f", .5), .08) for k in range(5)]; [cyl((d*11.6+e, -.24, -.86+k*1.55), (d*11.6+e, -.2, -.86+k*1.55), .42, mat("#3a3648", .4)) for k in range(5) for e in (-.47, .47)]
        truss((-10, 1, 9.0), (10, 1, 9.0), .5, 26); box(-7.4, 7.4, 3.2, 3.6, 1.5, 7.9, mat("#120c22", .7), .08); box(-7.5, 7.5, 3.3, 3.7, 1.4, 8.0, tr, .05)
        cl = ["#ff5ab0", "#ffb04a", "#5ad0ff", "#a86aff"]
        for i in range(9): x = -8+i*2; cyl((x, .9, 8.75), (x, .6, 8.2), .2, dark, .28); 
        for i in range(8): x = -7+i*2; m = mat(cl[i % 4], emit=5); ball((x, .5, 8.25), .16, m, n=12)
        P.update({f"p{i}": (x, -1.4, -.4) for i, x in enumerate(XS)}); P.update(sl=(-7.3, 3.2, 7.8), sr=(7.3, 3.2, 1.6))
    fl = ["#e0262f", "#1f6fe5", "#7a35c8", "#f28a16", "#18a04a"]
    for i in range(18):
        x = -30+i*3.6+R.uniform(-.8, .8); y = R.uniform(14, 28)
        if abs(x) < 9.5 and not PH: continue
        cyl((x, y, -2), (x, y, 7), .07, tr); me = [(x, y, 6.9), (x+1.7, y-.2, 6.5), (x+2.6, y+.2, 6.0), (x, y, 5.4)]; m = bpy.data.meshes.new("f"); m.from_pydata(me, [], [(0, 1, 2, 3)]); m.materials.append(mat(fl[i % 5], .8)); link(bpy.data.objects.new("f", m))
    for i in range(24): x = R.uniform(-36, 36); y = R.uniform(18, 42); lathe([(1.5, 0), (1.35, 1.0), (0, 2.6)], mat(R.choice(("#ffe2b0", "#ff9a7a", "#8fd0ff", "#ffd05a", "#e08ae0")), .8, emit=.25), 8, loc=(x, y, -2.0+max(0, y-14)*.07))
    hm = [mat(c, .9) for c in (("#2c1440", "#381a4e", "#231036") if not storm else ("#141030", "#1c173c", "#0e0b24"))]
    for i in range(170): x = R.uniform(-13, 13); y = R.uniform(-9.5, -5.2); ball((x, y, -2.6+R.uniform(-.15, .2)+(y+9)*-.02), .42, hm[i % 3], n=14)
    if storm:
        ltn = mat("#e8f0ff", emit=40); q = random.Random(11)
        for x0, y0 in ((-14.5, 40), (17.5, 46)):
            p = Vector((x0, y0, 26)); L = [p]
            while p.z > 1: p = p+Vector((q.uniform(-1.6, 1.6), 0, -q.uniform(1, 2.2))); L.append(p)
            cable(L, .14, ltn); k = L[5]; cable([k, k+Vector((2, 0, -1.6)), k+Vector((2.8, 0, -3.6)), k+Vector((4.4, 0, -5))], .07, ltn)
        for i in range(16): o = smoke((-34+i*4.6, 44+(i % 3)*4, 15+(i % 4)*1.5), (6, 3, 2.6), 1.4, "#8a86b8", 1.4, i)
    light("AREA", (0, -11, 9), (0, 0, 0), 1500 if not storm else 1100, "#ffe0d0" if not storm else "#b8c8ff", 14, 4); light("AREA", (0, 5, 9), (0, 0, 0), 900, "#ff7ac0" if not storm else "#7a8aff", 14, 2); light("SUN", (6, 30, 8), (0, 0, 0), 1.4 if not storm else .5, "#ff9a6a" if not storm else "#8a9aff", 6)
    if PH: camera((0, -15, 3.4), (0, 0, 4.6), 40)
    else: tvcam()

# ============ Sound Check: practising in the garage, and the neighbours can hear ============
def amp(x, y, z, w=1.75, h=1.45, d=1.0, c="#1a1a20", grille="#4a4640"):
    b = mat(c, .55, bump=.1, nscale=12); box(x-w/2, x+w/2, y-d/2, y+d/2, z, z+h, b, .07); g = texmat(tex(lambda u, v: (col(grille)*(1+.35*np.sign(np.sin(u*180)*np.sin(v*180)))[..., None])), .9); box(x-w/2+.09, x+w/2-.09, y-d/2-.03, y-d/2+.05, z+.09, z+h-.42, g, .02); box(x-w/2+.09, x+w/2-.09, y-d/2-.04, y-d/2+.05, z+h-.36, z+h-.08, brass, .02)
    for i in range(5): k = x-w/2+.32+i*(w-.64)/4; cyl((k, y-d/2-.03, z+h-.22), (k, y-d/2-.12, z+h-.22), .075, dark, n=16)
    ball((x+w/2-.16, y-d/2-.05, z+h-.3), .035, mat("#ff3a2a", emit=20), n=8)
if G == "street":
    if PH:
        sky([(0, "#1a1030"), (1, "#0a0618")], .6); b = mat("#1a1a20", .6, bump=.15, nscale=10); box(-6, 6, 0, 2, -6, 14, b, .1); box(-4.2, 4.2, -.1, .1, -.6, 6.3, brass, .06); g = texmat(tex(lambda u, v: (col("#5a4c3c")*(1+.4*np.sign(np.sin(u*300)*np.sin(v*300)))[..., None])), .9); box(-4.2, 4.2, -.1, .1, -7, -.8, g, .05); box(-4.2, 4.2, -.1, .1, 6.6, 13, g, .05)
        cz = 2.8; lathe([(1.75, 0), (1.72, .5), (1.5, .75), (0, .75)], mat("#16161b", .3, coat=1)).matrix_world = __import__("mathutils").Matrix.Translation((0, -.1, cz)) @ __import__("mathutils").Matrix.Rotation(pi/2, 4, "X")
        for i in range(36): a = i*pi/18; cyl((1.74*cos(a), -.1, cz+1.74*sin(a)), (1.68*cos(a), -.62, cz+1.68*sin(a)), .07, dark, n=8)
        a = pi/2-(7-5.5)*.5; cyl((.7*cos(a), -.88, cz+.7*sin(a)), (1.4*cos(a), -.88, cz+1.4*sin(a)), .07, mat("#fff", emit=1.5)); P["c"] = (0, -.1, cz); P["e"] = (1.75, -.1, cz)
        light("AREA", (-5, -9, 9), (0, 0, 3), 1100, "#ffe2b8", 5); light("AREA", (6, -7, 0), (0, 0, 2), 500, "#ff7ad0", 5); camera((0, -15, 3.6), (0, 0, 3.6), 40)
    else:
        loud = N == "2"; sky([(0, "#5a4a9a"), (.15, "#2c2a6a"), (.5, "#14143c"), (1, "#0a0a24")], .9); stars(160, 80, zmin=10); ball((-16, 70, 23), 3, mat("#fff4d8", emit=3))
        lawn = mat("#2f5a34", .95, noise=.4, nscale=2, bump=.2); box(-60, 60, -30, 50, -1.6, -1.2, lawn, 0); box(-10, 10, -30, 7, -1.5, -1.12, mat("#8a8794", .8, noise=.2, nscale=1.5), 0)
        win = mat("#ffcf7a", emit=5); off = mat("#1a2146", .15, coat=1)
        def house(x, y, w, h, c, roof, lits, d=5):
            box(x-w/2, x+w/2, y, y+d, -1.3, h, mat(c, .85, noise=.1), .05); sd = texmat(tex(lambda u, v: (col(c)*(1-.35*((v*14) % 1 < .12))[..., None])), .85); box(x-w/2-.02, x+w/2+.02, y-.05, y, -1.3, h, sd, 0, uv=h+1.3)
            rm = mat(roof, .85, noise=.3, nscale=3); me = bpy.data.meshes.new("r"); k = w/2+.5; me.from_pydata([(x-k, y-.5, h), (x+k, y-.5, h), (x, y-.5, h+w*.34), (x-k, y+d, h), (x+k, y+d, h), (x, y+d, h+w*.34)], [], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)]); me.materials.append(rm); link(bpy.data.objects.new("r", me))
            for i, l in enumerate(lits):
                wx = x+(-1 if i % 2 == 0 else 1)*w*.23; wz = h-1.55-(i//2)*2.75; box(wx-.8, wx+.8, y-.14, y-.04, wz-.8, wz+.8, mat("#f4efe6", .6), .04); box(wx-.68, wx+.68, y-.2, y-.1, wz-.68, wz+.68, win if l else off, .01); box(wx-.03, wx+.03, y-.24, y-.12, wz-.68, wz+.68, mat("#f4efe6", .6), 0); box(wx-.68, wx+.68, y-.24, y-.12, wz-.03, wz+.03, mat("#f4efe6", .6), 0)
                if l: light("AREA", (wx, y-.4, wz), (wx, y-6, wz-2), 60, "#ffcf7a", 1.2)
        L = (1, 1, 1, 1) if loud else (0, 0, 0, 1)
        house(-12.6, 9, 6.6, 7.2, "#7a8fc0", "#3a2c4a", L); house(12.6, 9, 6.6, 7.2, "#c08a8a", "#4a2c3a", L if loud else (0, 0, 1, 0)); house(-21, 12, 7, 7.0, "#8fae8a", "#33405a", L if loud else (0, 0, 0, 0)); house(21, 12, 7, 7.0, "#c8b078", "#4a3a3a", L if loud else (0, 1, 0, 0))
        # the garage, with its big roll-up door for a screen
        box(-8.4, 8.4, 7, 14, -1.3, 8.2, mat("#e8dcc8", .85), .06); dr = mat("#f8f4ea", .5, coat=.2)
        for k in range(5): box(-7.3, 7.3, 6.8, 7.0, 1.0+k*1.36, 2.3+k*1.36, dr, .04)
        box(-7.6, 7.6, 6.7, 7.1, 7.75, 8.0, mat("#7a5a3a", .6), .04); me = bpy.data.meshes.new("r"); me.from_pydata([(-9, 6.4, 8.2), (9, 6.4, 8.2), (0, 6.4, 11.4), (-9, 14, 8.2), (9, 14, 8.2), (0, 14, 11.4)], [], [(0, 1, 2), (0, 2, 5, 3), (1, 4, 5, 2)]); me.materials.append(mat("#5a3440", .85, noise=.3)); link(bpy.data.objects.new("r", me))
        box(-7.3, 7.3, 7.05, 7.2, -1.2, 1.0, mat("#2a1a12", .8, emit=0), 0); light("AREA", (0, 6, .6), (0, -2, -1), 500, "#ff9a4a", 13, .8)
        cc = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]
        for i, x in enumerate(XS): amp(x, 0, -1.2, c="#1a1a20"); P[f"p{i}"] = (x, -.2, .25); P[f"a{i}"] = (x, -.55, -.62)
        for i in range(7): cable([(XS[i]+.8, -.2, -1.15), (XS[i]+1.05, -.9+.3*(i % 2), -1.12), (XS[i+1]-.8, -.2, -1.15)], .035, dark)
        for x in (-10.2, 10.2): [ball((x+R.uniform(-.8, .8)*k*.3, 5.5+R.uniform(-1, 1), -.8+R.uniform(0, .9)), .75, lawn, n=14) for k in range(7)]
        bulbs((-8.6, 6.2, 8.6), (0, 6.2, 9.0), 16, .7); bulbs((0, 6.2, 9.0), (8.6, 6.2, 8.6), 16, .7)
        P.update(dl=(-7.3, 6.8, 7.7), dr=(7.3, 6.8, 1.0), w0=(-14.12, 8.8, 5.65), w1=(-11.08, 8.8, 5.65))
        if loud: light("AREA", (13, -8, 5), (4, 3, 1), 1700, "#ff2a3a", 3); light("AREA", (-13, -8, 5), (-4, 3, 1), 1700, "#2a5aff", 3)
        light("AREA", (0, -9, 9), (0, 5, 2), 1250, "#ffe6c8", 16, 4); light("AREA", (-10, -6, 12), (0, 6, 3), 500, "#8a9aff", 10); tvcam()

# ============ Odd One Out: a wolf in the flock ============
if G == "farm":
    night = N != "1"
    sky([(0, "#ffd890"), (.12, "#ffb27a"), (.4, "#7fb0e0"), (1, "#3f78c8")] if not night else [(0, "#4a5aa0"), (.15, "#26306e"), (1, "#0a0e2c")], .85)
    gr = mat("#6fa03a" if not night else "#3a6a48", .95, noise=.4, nscale=1.1, c2="#9fc452" if not night else "#4a7e50", bump=.3); hf = lambda x, y: -1.3+.35*sin(x*.25+1)+(max(0, y-3)*.16+1.6*sin(x*.08+.6)*min(1, max(0, y-8)/12)); ground(hf, -70, 70, -16, 90, gr, 160, 120)
    wh = mat("#fff6e8", .7); wd = mat("#8a5a34", .85, noise=.3, nscale=3)
    fy = 5.0
    if not PH:
        for i in range(-16, 17): x = i*1.5; z = hf(x, fy); box(x-.12, x+.12, fy-.1, fy+.1, z-.2, z+1.5, wh, .03); [cable([(x, fy-.12, z+h), (x+1.5, fy-.12, hf(x+1.5, fy)+h)], .075, wh) for h in (.55, 1.15)]
    bx, by = (-11.5, 24) if not PH else (3.5, 24); bz = hf(bx, by)-.5; rd = texmat(tex(lambda u, v: (col("#b3262a")*(1-.4*((u*9) % 1 < .1))[..., None])), .85)
    box(bx-4, bx+4, by, by+7, bz, bz+5.5, rd, .03, uv=8); me = bpy.data.meshes.new("r"); me.from_pydata([(bx-4.5, by-.4, bz+5.3), (bx+4.5, by-.4, bz+5.3), (bx+2.9, by-.4, bz+8), (bx, by-.4, bz+9.3), (bx-2.9, by-.4, bz+8), (bx-4.5, by+7, bz+5.3), (bx+4.5, by+7, bz+5.3), (bx+2.9, by+7, bz+8), (bx, by+7, bz+9.3), (bx-2.9, by+7, bz+8)], [], [(0, 1, 2, 3, 4), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)]); me.materials.append(mat("#8a1a22", .85)); link(bpy.data.objects.new("r", me))
    box(bx-1.5, bx+1.5, by-.15, by, bz, bz+3.6, wh, .02); box(bx-1.3, bx+1.3, by-.25, by-.1, bz+.2, bz+3.4, rd, 0); [cable([(bx-1.3*s, by-.3, bz+.2), (bx+1.3*s, by-.3, bz+3.4)], .09, wh) for s in (-1, 1)]; box(bx-.7, bx+.7, by-.5, by-.3, bz+6, bz+7.3, mat("#ffcf7a", emit=5 if night else 1), .02)
    for i in range(40):
        x = R.uniform(-45, 45); y = R.uniform(20, 60)
        if abs(x-bx) < 6 and y < 36: continue
        z = hf(x, y); cyl((x, y, z-.3), (x, y, z+1.3), .22, wd, n=10); ball((x, y, z+2.7), 1.7, mat(R.choice(("#4f8a34", "#3f7430", "#6a9a3a") if not night else ("#264a3c", "#1e3c34", "#2f5644")), .95, noise=.4, nscale=2), (1, 1, 1.1), 16)
    for x, y in (((10.5, 9), (13.3, 10), (12, 12.4)) if not PH else ()): o = cyl((x-.9, y, hf(x, y)+1.0), (x+.9, y+.2, hf(x, y)+1.0), 1.15, mat("#e8c05a" if not night else "#a08a4a", .95, noise=.35, nscale=5, bump=.4), n=40)
    q = random.Random(3); gb = [mat(c, .9) for c in (("#7fb04a", "#6a9c3a", "#93c052") if not night else ("#3f7050", "#335f46", "#4a8058"))]
    bl = [cyl((0, 0, 0), (0, 0, .4), .035, m, 0, 5) for m in gb]; [setattr(b, "location", (0, 0, -80)) for b in bl]
    for i in range(1500): x = q.uniform(-13, 13); y = q.uniform(-10, 6); dup(bl[i % 3], (x, y, hf(x, y)+.14), (q.uniform(-.4, .4), q.uniform(-.4, .4), 0), q.uniform(.5, 1.1))
    for i in range(70): x = q.uniform(-13, 13); y = q.uniform(-8, 4.5); ball((x, y, hf(x, y)+.3), .07, mat(q.choice(("#fff", "#ffd23f", "#ff8ab0")), .8, emit=.2), n=8)
    if night: stars(170, 85, zmin=9); mx = 0 if not PH else -4; ball((mx if not PH else -7, 75, 20 if not PH else 30), 7 if not PH else 5, mat("#fff6dc", emit=1.7, noise=.25, nscale=.25))
    if night: light("AREA", (0, 30, 16), (0, 0, 0), 5200, "#a8c0ff", 14); light("AREA", (-3, -12, 9), (0, 0, 0), 1000, "#c8d4ff", 12, 5)
    else: light("SUN", (-9, -7, 8), (0, 0, 0), 3.4, "#ffe0b0", 2); light("AREA", (4, -12, 7), (0, 0, 0), 500, "#d8ecff", 12)
    P.update({f"s{i}": (x, 1.2, hf(x, 1.2)+.05) for i, x in enumerate((-6.4, -2.15, 2.15, 6.4))}); P.update({f"p{i}": (x, -3.4, hf(x, -3.4)) for i, x in enumerate(XS)}); P["m"] = (0, 1, hf(0, 1))
    if PH: camera((0, -15, 3.4), (0, 0, 4.2), 40)
    else: tvcam()

# ============ Lie Detector: Honest Al's used-car yard ============
def car(c, dead=False):
    b = mat(c, .22, coat=1); ch = mat("#e8ecf2", .15, 1); tyre = mat("#17171b", .8); lea = mat("#f2e4c8", .6); hl = mat("#fff4d0", emit=0 if dead else 5)
    box(-.98, .98, -1.1, 1.5, .34, .86, b, .2); box(-.86, .86, -1.35, -.6, .4, .9, b, .2); box(-.8, .8, .1, 1.1, .7, 1.05, lea, .12)
    for d in (-1, 1): ball((d*.66, -1.28, .68), .19, ch, (1, .5, 1), 24); ball((d*.66, -1.35, .68), .145, hl, (1, .5, 1), 24); box(d*.97-.2, d*.97+.2, -.98, -.28, .32, .68, b, .14)
    box(-.36, .36, -1.42, -1.3, .5, .74, dark, .04); [box(-.32+k*.16, -.26+k*.16, -1.45, -1.36, .51, .73, ch, .01) for k in range(5)]
    if not dead: box(-1.0, 1.0, -1.55, -1.38, .28, .42, ch, .05)
    else: box(-1.1, .8, -1.75, -1.6, .02, .16, ch, .05, rot=(0, .13, .15))
    for d in (-1, 1):
        if dead and d == 1: continue
        cyl((d*1.08, -.65, .3), (d*.78, -.65, .3), .33, tyre, b=.05); cyl((d*1.1, -.65, .3), (d*1.05, -.65, .3), .17, ch)
    if dead: cyl((1.25, -1.5, .1), (1.3, -1.5, .3), .33, tyre, b=.05); cyl((1.3, -1.5, .3), (1.31, -1.5, .32), .17, ch)
if name.startswith("car"): # car<0-7> or car<0-7>x: the players' cars, see-through round the edges, chips drop in behind the bonnet
    i = int(name[3]); CUT = True; W = H = 420; g_ = group(new(car, ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"][i], name.endswith("x")))
    if name.endswith("x"): g_.rotation_euler = (0, .13, 0)
    sky([(0, "#ffe0c0"), (1, "#8a9aff")], .7); light("AREA", (-3, -7, 6), (0, 0, .5), 420, "#ffe6c0", 4); light("AREA", (4, -3, 3), (0, 0, .5), 160, "#ff9ad0", 3); camera((0, -11, 2.6), (0, 0, .75), 108); P["seat"] = (0, .5, 1.0)
if name == "lander":
    CUT = True; W, H = 420, 420; foil = mat("#e8b04a", .3, 1, bump=.6, nscale=7, noise=.3); wt = mat("#eef0f4", .4, coat=.4)
    lathe([(0, .62), (.72, .62), (.8, .5), (.8, .18), (.62, 0), (0, 0)], foil, 8, loc=(0, 0, .75)); lathe([(0, .1), (.95, .1), (1.0, .05), (.95, 0), (0, 0)], wt, 48, loc=(0, 0, 1.35)); lathe([(.16, .4), (.4, 0), (.37, 0), (.13, .4)], steel, loc=(0, 0, .38))
    for i in range(4): a = pi/4+i*pi/2; c, s = cos(a), sin(a); cyl((.6*c, .6*s, 1.0), (1.35*c, 1.35*s, .08), .05, foil); cyl((.6*c, .6*s, .75), (1.1*c, 1.1*s, .4), .035, steel); lathe([(0, .1), (.24, .05), (.26, 0), (0, 0)], steel, loc=(1.35*c, 1.35*s, 0))
    sky([(0, "#c0d0ff"), (1, "#5a6aa8")], .5); light("AREA", (-3, -7, 6), (0, 0, .7), 520, "#fff4e0", 3); light("AREA", (5, 3, 3), (0, 0, .7), 260, "#7ab0ff", 3); camera((0, -11, 2.4), (0, 0, .72), 125); P["seat"] = (0, 0, 1.45)
if G == "yard":
    sky([(0, "#ff9a6a"), (.1, "#e8609a"), (.35, "#5a3a9a"), (1, "#1a1a4a")], .8); box(-60, 60, -30, 50, -1.6, -1.2, mat("#3a3848", .55, noise=.35, nscale=1, coat=.25), 0); wh = mat("#f8f0e0", .6)
    if not PH:
        for x in [v+1.05 for v in XS]+[XS[0]-1.05]: box(x-.05, x+.05, -4.5, 1.6, -1.2, -1.185, wh, 0)
        # the big sign on poles, for the claim
        for d in (-1, 1): box(d*6.2-.2, d*6.2+.2, 4.4, 4.8, -1.2, 9, mat("#c23a2a", .5), .05)
        box(-7.2, 7.2, 4.0, 4.4, 3.2, 8.4, mat("#c23a2a", .4, coat=.6), .25); box(-6.85, 6.85, 3.9, 4.1, 3.5, 8.1, mat("#fff4dc", .6, emit=.35), .15); bm = mat("#ffdf9a", emit=12)
        for i in range(29): x = -6.95+i*.4965; [ball((x, 3.95, z), .1, bm, n=10) for z in (3.36, 8.25)]
        for k in range(9): [ball((x, 3.95, 3.85+k*.49), .1, bm, n=10) for x in (-7.02, 7.02)]
        P.update(sl=(-6.85, 3.9, 8.1), sr=(6.85, 3.9, 3.5))
        # office shack
        box(-15.5, -9.2, 8, 13, -1.2, 3.6, mat("#3fa098", .8), .05); box(-15.9, -8.8, 7.4, 13.4, 3.6, 3.95, wh, .06); box(-13.4, -10.2, 7.9, 8.1, .6, 2.9, mat("#ffd58a", emit=3), .02); words("HONEST AL", (-11.0, 7.5, 4.6), .86, mat("#ff5a8a", emit=7))
        # stock at the back
        for i, (x, y, c) in enumerate(((10.4, 7, "#c8b23a"), (13.4, 7.6, "#7a8fc0"), (16.4, 7, "#b06a4a"), (-18, 6, "#8fae8a"))): e = group(new(car, c, i == 1), (x, y, -1.2), (0, 0, .4)); e.scale = (1.25, 1.25, 1.25)
        # Al's soapbox
        cr = mat("#a8743c", .8, noise=.4, nscale=3); cr2 = mat("#b98246", .8, noise=.4, nscale=4)
        for q, (cw, dx, dz) in enumerate(((1.05, 0, 0), (.95, .08, 1.35), (.85, -.05, 2.7))): box(9.2+dx-cw, 9.2+dx+cw, 1.2, 2.8, -1.2+dz, .13+dz, cr, .05); [box(9.15+dx-cw, 9.25+dx+cw, 1.1, 1.2, -1.1+k*.42+dz, -.76+k*.42+dz, cr2, .02) for k in range(3)]
        P["al"] = (9.15, 1.1, 2.86)
        P.update({f"p{i}": (x, -1.6, -1.2) for i, x in enumerate(XS)})
    pc = [mat(c, .7) for c in ("#e0262f", "#ffd23f", "#2fb6a0", "#fff6e2", "#ec3c96")]
    for (a, b, s) in (((-18, 3, 9.6), (-6.2, 4.4, 9), 1.2), ((-6.2, 4.4, 9), (6.2, 4.4, 9), .35), ((6.2, 4.4, 9), (18, 3, 9.6), 1.2), ((-20, 14, 10), (0, 16, 10.5), 1.5), ((0, 16, 10.5), (20, 14, 10), 1.5)) if not PH else (((-6, 2, 10.6), (6, 2, 9.4), 1.0), ((-6, 5, 8.2), (6, 5, 9), .8)):
        p, q = Vector(a), Vector(b); n = 22; L = [p.lerp(q, i/n)-Vector((0, 0, s*4*(i/n)*(1-i/n))) for i in range(n+1)]; cable(L, .025, dark)
        for i, (u, v) in enumerate(zip(L, L[1:])): me = bpy.data.meshes.new("f"); w = u.lerp(v, .5); me.from_pydata([u, v, w+Vector((0, -.05, -.6))], [], [(0, 1, 2)]); me.materials.append(pc[i % 5]); link(bpy.data.objects.new("f", me))
    [box(x-w, x+w, 45, 47, -2, h, mat("#3a2456", .9), 0) for x, w, h in ((-30, 4, 8), (-21, 3, 5), (-12, 4, 9), (-3, 3, 6), (5, 4, 10), (14, 3, 6), (23, 5, 8), (32, 3, 11))]
    if PH: e = group(new(car, "#e0262f"), (0, 0, 0), (0, 0, 0)); e.scale = (2.6, 2.6, 2.6); e.location = (0, 0, -1.2); P["seat"] = (0, -1, 1.45); light("AREA", (-4, -9, 9), (0, 0, 1), 900, "#ffe2b8", 6); camera((0, -15, 3.8), (0, 0, 4.0), 40)
    else: light("AREA", (0, -9, 10), (0, 1, 0), 1400, "#ffe2c0", 18, 4); light("SPOT", (6, -8, 9), (9.15, 1.6, 3.6), 1100, "#fff0d0", .4, spot=24); light("AREA", (0, 9, 8), (0, 0, 0), 900, "#ff8ab0", 16, 3); tvcam()

# ============ Double Bill: two rope bridges and a crocodile river ============
if G == "bridge":
    sky([(0, "#ffc870"), (.07, "#ffa65a"), (.2, "#4fb8c0"), (1, "#1f7fa8")], .9); rk = mat("#a8683c", .9, noise=.45, nscale=.7, c2="#c98a54", bump=.5); jg = [mat(c, .9, noise=.4, nscale=2) for c in ("#2f7a3a", "#3f9444", "#24642f", "#5aa84a")]
    box(-60, 60, -20, 60, -9.4, -9, mat("#1f8a80", .08, coat=1, bump=.5, nscale=.7), 0)
    for i in range(26): # canyon walls and the far cliff
        d = -1 if i % 2 else 1; y = -6+i*1.3; rock((d*(12.2+R.uniform(0, 2)), y, R.uniform(-5, -1)), (3.4, 3, 6.5), rk, sub=4, k=.7)
    for i in range(13): rock((-15+i*2.5, 23+R.uniform(-1, 1), -4.6), (2.6, 3, 5.4), rk, sub=4, k=.6)
    st = mat("#d8bf8a", .9, noise=.4, nscale=1.5, bump=.4); Y = 27
    for k, (w, h) in enumerate(((7.6, 1.0), (6.2, 1.0), (4.9, 1.0), (3.7, 1.0))): box(-w, w, Y+k*1.2, Y+14, .2+k*.95, .2+k*.95+h, st, .12)
    box(-2.6, 2.6, Y+5, Y+10, 4.0, 6.0, st, .1); box(-3.1, 3.1, Y+4.6, Y+10, 6.0, 6.5, st, .1); box(-1.0, 1.0, Y+4.8, Y+5.1, 4.0, 5.7, mat("#ffcf5a", emit=5), .02); box(-1.4, 1.4, Y-.4, Y+5, .3, 6.5, st, .02, rot=(.0, 0, 0)) if 0 else None
    for k in range(18): box(-1.5, 1.5, Y-.5+k*.32, Y+k*.32, .2, .3+k*.215, st, .02)
    # the prize: a golden bucket of popcorn on top
    lathe([(.75, 0), (1.05, 1.7), (0, 1.7)], gold, loc=(0, Y+6, 6.5)); [ball((R.uniform(-.9, .9), Y+6+R.uniform(-.8, .4), 8.2+R.uniform(0, .5)), .36, mat("#ffe9a8", .4, .3, emit=.5), n=12) for _ in range(26)]; P["pop"] = (0, Y+5, 8)
    for i in range(90):
        d = -1 if i % 2 else 1; y = R.uniform(-5, 34); x = d*R.uniform(11.2, 19) if y < 22 else d*R.uniform(8.5, 22); z = R.uniform(2.8, 5.4) if y < 22 else R.uniform(.5, 5); ball((x, y, z), R.uniform(.9, 1.9), jg[i % 4], (1, 1, .8), 14)
    for i in range(7): # palms
        d = -1 if i % 2 else 1; x, y = d*(10.6+R.uniform(0, 2.5)), 3+i*3.2; h = 6.5+R.uniform(0, 1.5); cable([(x, y, 1), (x-d*.3, y, h*.6), (x-d*.9, y, h)], .16, mat("#8a6238", .9))
        for k in range(9): a = k*2*pi/9; L = [(x-d*.9+cos(a)*t*2.2, y+sin(a)*t*2.2, h+.7*t-1.5*t*t) for t in (0, .25, .5, .75, 1)]; [cable([L[j], L[j+1]], .16*(1-j*.2), jg[k % 4]) for j in range(4)]
    wd = [mat(c, .85, noise=.4, nscale=4) for c in ("#a8743c", "#966430", "#b98448")]; rp = mat("#d8b878", .9)
    def bridge(x, broke):
        y0, y1 = -7.5, 21; n = 44; zf = lambda t: .1-1.5*4*t*(1-t)*.8; w = 2.0
        for i in range(n):
            t = i/(n-1); y = y0+(y1-y0)*t
            if broke and .20 < t < .72:
                continue
            box(x-w, x+w, y-.24, y+.24, zf(t)-.06, zf(t)+.06, wd[i % 3], .03, rot=(0, R.uniform(-.03, .03), R.uniform(-.04, .04)))
        for d in (-1, 1):
            L = [(x+d*w, y0+(y1-y0)*i/40, zf(i/40)+(1.25)) for i in range(41)]
            for h in (0, 1.2):
                M = [(a, b, c-1.25+h) for a, b, c in L]
                if broke: cable(M[:9]+[(x+d*(w-.3), M[9][1]+.2, M[9][2]-1.8), (x+d*(w-.6), M[9][1]+.1, M[9][2]-4)], .055, rp); cable([(x+d*w, M[29][1]-.2, M[29][2]-4), (x+d*w, M[29][1], M[29][2]-1.5)]+M[29:], .055, rp)
                else: cable(M, .055, rp)
            for i in range(0, 41, 2):
                if not broke or not .2 < i/40 < .72: cable([(x+d*w, L[i][1], L[i][2]-1.25), L[i]], .035, rp)
            box(x+d*(w+.25)-.2, x+d*(w+.25)+.2, y0-.2, y0+.2, -1.5, 2.3, wd[0], .06); box(x+d*(w+.1)-.15, x+d*(w+.1)+.15, y1-.2, y1+.2, -1, 2.2, wd[0], .05)
        if broke:
            for i in range(22): box(x+R.uniform(-2.2, 2.2)-w*.7, x+R.uniform(-2, 2)+w*.7, 2, 2.45, 0, .12, wd[i % 3], .03, rot=(R.uniform(0, 3), R.uniform(-1, 1), R.uniform(0, 3))).location = (x+R.uniform(-2.4, 2.4), R.uniform(0, 12), R.uniform(-7, -1.2))
    bw = 4.6 if not PH else 2.55
    bridge(-bw, False); bridge(bw, N == "2"); zf = lambda t: .1-4.8*t*(1-t)
    rows = [(-2.6, 0), (.6, 0), (3.8, 0)]
    for s, x in (("l", -bw), ("r", bw)):
        k = 0
        for y in (-.6, 4, 8.6):
            for d in (-.95, .95): P[f"{s}{k}"] = (x+d, y, zf((y+7.5)/28.5)+.05); k += 1
    P.update({f"w{i}": (bw+dx, y, -8.9) for i, (dx, y) in enumerate(((-2.0, 9), (1.6, 7), (0.2, 13)))}); P.update(sgl=(-bw, -7.5, 2.4), sgr=(bw, -7.5, 2.4))
    light("SUN", (-7, -8, 11), (0, 0, 0), 3.6, "#ffe2b0", 2); light("AREA", (0, -14, 9), (0, 5, 0), 900, "#fff0dc", 16)
    if PH: camera((0, -17, 6.4), (0, 0, 2.2), 36)
    else: camera((0, -18, 8.2), (0, 3, 1.9), 28)

# ============ Close Call: eight ships, one landing pad ============
if G == "moon":
    sky([(0, "#1a2454"), (.12, "#0e1438"), (1, "#040614")], .7); stars(320, 90, zmin=1); m = mat("#b8bccc", .95, noise=.35, nscale=1.3, c2="#d8dae4", bump=.5); rc = random.Random(9 if not PH else 4)
    cr = [(rc.uniform(-28, 28), rc.uniform(5, 40), rc.uniform(1.2, 4)) for _ in range(26)]+([(8.6, 1.2, 1.9), (-6.6, -5.6, 1.1), (3.4, -6.2, .9)] if not PH else [(-2, -3.5, 1.0), (2.2, 2, 1.2)])
    def hf(x, y):
        z = -1.35+.12*sin(x*.6+y*.3)+.1*sin(y*.9)+max(0, y-14)*.05
        for a, b, r in cr:
            d = math.hypot(x-a, y-b)/r
            if d < 1.5: z += r*(.22*math.exp(-((d-1)/.17)**2)-(.34*(1-d*d) if d < 1 else 0))
        return z
    ground(hf, -45, 45, -14, 70, m, 420, 300)
    for i in range(16): rock((-44+i*6, 60+R.uniform(-4, 4), -1), (5, 4, R.uniform(3, 8)), m, sub=4, k=.7)
    for i in range(60): x, y = rc.uniform(-13, 13), rc.uniform(-8, 12); s = rc.uniform(.06, .25); rock((x, y, hf(x, y)), (s, s, s*.8), m, sub=2, k=.1)
    e = tex(lambda u, v: np.where((np.sin(u*13+np.sin(v*9)*2)+np.sin(v*17+np.sin(u*21))*1.1+np.sin(u*37+v*23)*.35 > .55)[..., None], col("#4fa85a"), col("#2a7fd8"))*(1), 1024, 512); cl = tex(lambda u, v: np.clip((np.sin(u*30+np.sin(v*25)*2.4)*np.sin(v*22+np.sin(u*15)*2)-.35)*2.2, 0, 1)[..., None]*np.ones(3), 1024, 512); em = texmat(e*(1-cl)+cl, .6, emit=.25)
    ex, ez, er = (13.5, 15.5, 4.2) if not PH else (3.6, 21, 3.4); o = ball((ex*2.2, 58, ez), er*1.6, em, n=64, rot=(.4, 0, 2)); 
    pad = {"1": None, "2": -.09, "p": 0}[N]
    if pad is not None:
        py = .5; pz = hf(pad, py)+.22; lathe([(0, .2), (1.35, .2), (1.45, .1), (1.45, -.5)], mat("#2c3040", .5), 8, loc=(pad, py, pz)); torus((pad, py, pz+.21), 1.05, .07, mat("#ffd23f", emit=6)); [ball((pad+1.38*cos(a), py+1.38*sin(a), pz+.24), .09, mat("#ff4a3a", emit=16), n=10) for a in [i*pi/4 for i in range(8)]]
        words("X", (pad, py, pz+.215), 1.1, mat("#fff", emit=2), (0, 0, 0), .005); P["pad"] = (pad, py, pz+.2)
    if not PH: # the runway of numbers
        for i in range(41): x = -8.6+i*.43; y = -1.9; k = i % 10 == 0; z = max(hf(x, y), -1.5)+.03; box(x-.03-.03*k, x+.03+.03*k, y-(.6 if k else .3), y+.1, z, z+.05, mat("#ffd23f" if k else "#8ad0ff", emit=6), 0)
        P.update({f"t{i}": (-8.6+i*4.3, -2.6, -1.3) for i in range(5)})
        for i, x in enumerate(XS): P[f"p{i}"] = (x, -1.2, 1.6+[.5, -.35, .7, .1, -.3, .6, -.1, .45][i])
        ln = [-4.07, -.09, 2.26, -1.95, -5.88, None, 7.7, 4.6]
        for i, x in enumerate(ln):
            if x is not None: P[f"l{i}"] = (x, .4 if i != 6 else 1.2, hf(x, .4 if i != 6 else 1.2)+(.44 if i == 1 else 0))
    light("SUN", (-10, -5, 6), (0, 0, 0), 4.2, "#fff4e0", 1); light("AREA", (6, -13, 6), (0, 0, 0), 500, "#9fc0ff", 10); EXPO = -.2
    if PH: camera((0, -15, 3.6), (0, 0, 3.7), 40)
    else: tvcam()
if CUT: bpy.context.scene.render.film_transparent = True
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
