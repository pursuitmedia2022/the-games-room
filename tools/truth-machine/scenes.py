# The Truth Machine's pictures (Lie Detector). python scenes.py <name> <scale%> <samples> <outdir>
#   room, phone: the laboratory. tub, glass, goo, top, nozzle, cap, puddle: one tank's see-through parts, all in the same frame
#   (3 units wide, 4 high, its middle at height 0), so the game can lay them over each other. Then pack.py.
# For the music video: disco = the dance floor, dial = the dial close up, drip = a wall of gunge coming down, splat = one big splash.
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../trivia-stories"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
reset(); P = {}; cos, sin, pi = math.cos, math.sin, math.pi
def lathe(prof, m, n=96, loc=(0, 0, 0)):
    v = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("l", me)); o.location = loc; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .6
    for p in me.polygons: p.use_smooth = True
    return o
def cable(pts, r, m):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(q, "co", (*p, 1)) for q, p in zip(s.points, pts)]; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def tex(fn, w=256, h=256): y, x = np.mgrid[0:h, 0:w]; return fn(x/w, y/h).astype(np.float32)
col = lambda c: np.array(lin(c), np.float32)
def words(t, loc, size, m, rot=(pi/2, 0, 0), ex=.01):
    c = bpy.data.curves.new("t", "FONT"); c.body = t; c.size = size; c.extrude = ex; c.align_x = c.align_y = "CENTER"; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = loc; o.rotation_euler = rot; return o
def blob(balls, m, res=.06):
    mb = bpy.data.metaballs.new("mb"); mb.resolution = mb.render_resolution = res; mb.threshold = .3
    for (x, y, z), r in balls: e = mb.elements.new(); e.co = (x, y, z); e.radius = r
    mb.materials.append(m); return link(bpy.data.objects.new("mb%d" % R.randrange(10**6), mb))
steel = mat("#aab6bc", .3, 1); brass = mat("#c98f3a", .3, 1); cop = mat("#d07a42", .25, 1); dark = mat("#15161c", .45); en2 = mat("#d8473a", .28, coat=1)
goo = mat("#5fcf1e", .14, coat=1, emit=.32); gg = mat("#a4f45a", .1, coat=1, emit=.6); gl = mat("#d8fff0", .03, alpha=.10, coat=1)
BZ, TOP = -1.0, .75      # where a tank's glass starts and ends

if name in ("room", "phone"):
    ph = name == "phone"; sky([(0, "#2a5a6a"), (1, "#17384a")], .6)
    box(-60, 60, -30, 12, -1.6, -1.3, texmat(tex(lambda u, v: np.where((((u*2).astype(int)+(v*2).astype(int)) % 2)[..., None] > 0, col("#efe8d2"), col("#2b7480"))), .3), 0, uv=2.4)
    wl = texmat(tex(lambda u, v: np.where((((u*4) % 1 < .035) | ((v*4) % 1 < .035))[..., None], col("#174d59"), col("#2c8390"))), .7); box(-60, 60, 9, 9.4, -1.3, 24, wl, 0, uv=3)
    box(-60, 60, 8.7, 9, -1.3, 1.1, mat("#1d5c68", .4, coat=.5), .05); box(-60, 60, 8.6, 9, 1.05, 1.25, mat("#efe8d2", .4), .04)
    if not ph:
        en = mat("#f0a024", .28, coat=1, noise=.08); blk = mat("#12201c", .3)
        box(-7.7, 7.7, 4.4, 8, -1.3, 8.7, en, .5); box(-7.15, 7.15, 4.1, 4.6, 2.75, 8.25, blk, .4); box(-6.9, 6.9, 4.0, 4.2, 3.0, 8.0, mat("#0f3a2a", .3, coat=.6, emit=.55), .35); P.update(s0=(-6.9, 4, 8.0), s1=(6.9, 4, 3.0))
        for i in range(23): P[f"b{i}"] = (-6.93+i*.63, 4.2, 8.5); ball((-6.93+i*.63, 4.2, 8.5), .12, mat("#fff0c8", .3, coat=1, emit=.5), n=14)
        for x in (-5.4, -4.2, 4.2, 5.4): cyl((x, 4.45, 1.0), (x, 4.25, 1.0), .32, brass, b=.04); cyl((x, 4.26, 1.0), (x, 4.15, 1.0), .2, dark)
        for i in range(9): box(-1.9+i*.45, -1.65+i*.45, 4.3, 4.5, .2, 1.6, dark, .05)
        # the dial: truth on one side, lie on the other (the game draws the needle)
        dx, dz, dr = -9.75, 6.1, 1.55; k_ = dr/1.95
        def dial():
            lathe([(0, 0), (dr+.18, 0), (dr+.18, .16), (0, .18)], en2, loc=(0, 0, -.2)); lathe([(0, 0), (dr, 0), (dr, .16), (0, .17)], mat("#fff3da", .5), loc=(0, 0, .02)); torus((0, 0, .16), dr+.05, .12, brass)
            for a0, a1, c in ((.12, 1.45, "#e0303a"), (1.69, 3.02, "#1fa45a")):
                V = []; k = 30
                for i in range(k+1): a = a0+(a1-a0)*i/k; V += [(1.05*k_*cos(a), 1.05*k_*sin(a), .23), (1.68*k_*cos(a), 1.68*k_*sin(a), .23)]
                me = bpy.data.meshes.new("a"); me.from_pydata(V, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(k)]); me.materials.append(mat(c, .4)); link(bpy.data.objects.new("a", me))
            words("TRUTH", (-.68, -.5, .22), .36, mat("#147a40"), (0, 0, 0)); words("LIE", (.7, -.5, .22), .36, mat("#c8202c"), (0, 0, 0))
        group(new(dial), (dx, 5.0, dz), (pi/2, 0, 0)); cyl((dx, 5.6, -1.3), (dx, 5.6, dz-1.3), .36, en2); cyl((dx, 5.6, -1.3), (dx, 5.6, -1.0), .9, en2, b=.08); P["dial"] = (dx, 4.66, dz); P["dialtop"] = (dx, 4.66, dz+dr)
        # the vat of gunge
        vx, vy = 9.75, 5.6; lathe([(1.42, 0), (1.42, 4.6), (1.22, 5.1)], gl, loc=(vx, vy, 1.4)); cyl((vx, vy, 1.45), (vx, vy, 5.1), 1.31, goo); cyl((vx, vy, -1.3), (vx, vy, 1.4), 1.58, en2, b=.12); cyl((vx, vy, 6.4), (vx, vy, 6.95), 1.38, brass, b=.12); torus((vx, vy, 1.4), 1.5, .13, brass)
        for i in range(24): a = R.uniform(pi, 2*pi); ball((vx+1.29*cos(a), vy+1.29*sin(a), R.uniform(1.8, 4.9)), R.uniform(.06, .19), gg, n=16)
        cable([(vx, vy, 6.9), (vx, vy, 7.7), (vx-.4, vy, 8.0), (7.0, vy, 8.0)], .24, cop); cable([(-12.2, 1.2, 2.45), (12.2, 1.2, 2.45)], .2, cop); [ball((q*12.2, 1.2, 2.45), .3, brass) for q in (-1, 1)]; [cable([(q*7.0, 5, 1.6), (q*7.0, 1.2, 1.6), (q*7.0, 1.2, 2.45)], .17, cop) for q in (-1, 1)]
        light("AREA", (vx, 1, 4), (4, 0, 0), 260, "#9aff5a", 3)
    light("AREA", (0, -14, 13), (0, 3, 2), 3600, "#fff0d8", 22, 5); light("AREA", (-16, -8, 9), (0, 4, 4), 1100, "#a8e8ff", 7); light("AREA", (0, -6, 16), (0, 9, 6), 5200, "#d8f4ff", 60, 12)
    # stage x = 800 + 58x, near enough, and a tank's foot is at y 712 (css/truthmachine.css)
    if ph: camera((0, -43, 8.6), (0, 0, 3.3), 45)
    else:
        camera((0, -43.0, 8.7), (0, 0, 3.2), 45); P["floor"] = (0, 0, -1.3); P["rail"] = (0, 1.2, 2.45)
        P = {k: v for k, v in P.items()}
    render(f"{out}/{name}.png", *((900, 1700) if ph else (2000, 1260)), scale, spp, .1, pts=P)
elif name == "disco":
    sky([(0, "#2a5a6a"), (1, "#17384a")], .5); wl = texmat(tex(lambda u, v: np.where((((u*4) % 1 < .035) | ((v*4) % 1 < .035))[..., None], col("#1f6472"), col("#3796a6"))), .7)
    box(-60, 60, -30, 12, -1.6, -1.3, mat("#1f6a78", .3, coat=.6), 0); box(-60, 60, 9, 9.4, -1.3, 30, wl, 0, uv=3); box(-60, 60, 8.7, 9, -1.3, .6, mat("#1d5c68", .4, coat=.5), .05)
    box(-12.4, 12.4, -9.4, 5.4, -1.3, -.72, en2, .12); box(-12, 12, -9, 5, -.74, -.6, mat("#124654", .2, coat=1), .04)    # the dance floor (the film lights its squares)
    P.update({f"c{i}": q for i, q in enumerate([(-12, 5, -.6), (12, 5, -.6), (12, -9, -.6), (-12, -9, -.6)])})
    for i in range(25): x = -12+i; ball((x, -9.42, -1.0), .16, mat("#fff0c8", .3, coat=1, emit=.9), n=14); P[f"b{i}"] = (x, -9.42, -1.0)
    for q in (-1, 1):                                                                                                     # two vats, and a pipe between them
        vx, vy = q*14.6, 6; lathe([(2.2, 0), (2.2, 8.2), (1.9, 8.9)], gl, loc=(vx, vy, .6)); cyl((vx, vy, .65), (vx, vy, 7.4), 2.06, goo); cyl((vx, vy, -1.3), (vx, vy, .6), 2.45, en2, b=.14); cyl((vx, vy, 9.4), (vx, vy, 10.1), 2.15, brass, b=.14); torus((vx, vy, .6), 2.35, .16, brass)
        for i in range(34): a = R.uniform(pi, 2*pi); ball((vx+2.03*cos(a), vy+2.03*sin(a), R.uniform(1.0, 7.2)), R.uniform(.08, .27), gg, n=16)
        cable([(vx, vy, 10), (vx, vy, 11.2), (vx-q*.6, vy, 11.7), (0, vy, 11.7)], .34, cop); light("AREA", (vx, 1, 4), (q*6, -2, 0), 420, "#9aff5a", 4)
    for i in range(8): x = -9.8+i*2.8; cyl((x, 6, 11.7), (x, 6, 10.9), .22, brass); cyl((x, 6, 10.95), (x, 6, 10.4), .24, brass, .42); torus((x, 6, 11.6), .36, .08, brass); P[f"n{i}"] = (x, 6, 10.4)
    light("AREA", (0, -14, 14), (0, 3, 2), 2600, "#fff0d8", 22, 5); light("AREA", (-16, -8, 9), (0, 4, 4), 800, "#a8e8ff", 7); light("AREA", (0, -6, 18), (0, 9, 8), 9000, "#d8f4ff", 60, 12)
    light("AREA", (0, -4, 9), (0, 9, 7), 1500, "#9fe8ff", 20, 8); camera((0, -40, 11.5), (0, 0, 4.3), 45); render(f"{out}/{name}.png", 1920, 1080, scale, spp, .1, pts=P)
elif name == "dial":
    sky([(0, "#8ab4c0"), (1, "#dfeaf0")], .75)
    lathe([(0, 0), (2.15, 0), (2.2, .1), (2.15, .3), (0, .3)], en2, loc=(0, 0, -.32)); lathe([(0, 0), (1.95, 0), (1.95, .1), (0, .11)], mat("#fff3da", .5)); torus((0, 0, .1), 2.02, .15, brass)
    for a0, a1, c in ((.12, 1.45, "#e0303a"), (1.69, 3.02, "#1fa45a")):
        k = 40; V = [(r*cos(a), r*sin(a), .13) for i in range(k+1) for a in (a0+(a1-a0)*i/k,) for r in (1.05, 1.7)]
        me = bpy.data.meshes.new("a"); me.from_pydata(V, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(k)]); me.materials.append(mat(c, .4)); link(bpy.data.objects.new("a", me))
    for i in range(25): a = .12+2.9*i/24; cyl((1.74*cos(a), 1.74*sin(a), .13), (1.84*cos(a), 1.84*sin(a), .13), .014, dark, n=8)
    light("AREA", (-4, 4, 8), (0, 0, 0), 520, "#fff0d8", 5); light("AREA", (5, -3, 5), (0, 0, 0), 160, "#bff0ff", 4)
    camera((0, 0, 20), (0, 0, 0), 50); c = bpy.context.scene.camera; c.rotation_euler = (0, 0, 0); c.data.type = "ORTHO"; c.data.ortho_scale = 4.8; bpy.context.scene.render.film_transparent = True; render(f"{out}/{name}.png", 900, 900, scale, spp, .1)
elif name in ("drip", "splat"):
    sky([(0, "#8ab4c0"), (1, "#dfeaf0")], .75); q = random.Random(11); B = []
    if name == "drip":
        for i in range(66): x = -8.4+i*.26; B += [((x, q.uniform(-.1, .1), z), .62) for z in (2.6, 2.1, 1.7)]
        x = -8.1
        while x < 8.2:
            L, r = q.uniform(.5, 3.6), q.uniform(.24, .42); n = int(L/.14)+1
            B += [((x+.03*math.sin(k*.5), -.12, 1.6-k*.14), r*(1-.28*k/n)) for k in range(n)]+[((x, -.16, 1.6-L-.08), r*1.18)]; x += q.uniform(.55, .95)
    else:
        for i in range(60): a, r = q.uniform(0, 2*pi), q.uniform(0, 1)**.6; B.append(((2.3*r*cos(a), 0, 1.25*r*sin(a)), .8))
        for i in range(19):
            a = 2*pi*i/19+q.uniform(-.1, .1); L = q.uniform(.7, 1.75); n = 9
            B += [(((2.3+L*k/n)*cos(a), -.05, (1.25+L*.8*k/n)*sin(a)), .4-.2*k/n) for k in range(n+1)]+[(((2.35+L)*cos(a), -.1, (1.3+L*.8)*sin(a)), .36)]
            if i % 2: B.append((((2.95+L)*cos(a), -.1, (1.75+L*.8)*sin(a)), q.uniform(.18, .3)))
    blob(B, goo, .04); light("AREA", (-4, -8, 8), (0, 0, 0), 900, "#fff0d8", 6); light("AREA", (6, -6, 2), (0, 0, 0), 240, "#bff0ff", 5); light("AREA", (0, 5, 6), (0, 0, 0), 420, "#d8ffe8", 5)
    camera((0, -20, 0), (0, 0, 0), 50); c = bpy.context.scene.camera.data; c.type = "ORTHO"; c.ortho_scale = 16 if name == "drip" else 9; bpy.context.scene.render.film_transparent = True
    render(f"{out}/{name}.png", *((1600, 600) if name == "drip" else (1080, 760)), scale, spp, .1)
else:
    sky([(0, "#8ab4c0"), (1, "#dfeaf0")], .75)
    if name in ("tub", "glass"):
        lathe([(.88, 0), (.88, 1.75), (.93, 1.78), (.84, 1.78), (.82, 0)], gl, loc=(0, 0, BZ)); torus((0, 0, TOP), .88, .03, mat("#e8fff4", .1, coat=1, alpha=.75))
        if name == "tub": cyl((0, 0, -1.3), (0, 0, BZ), .98, en2, b=.07); torus((0, 0, BZ), .93, .06, brass)
    if name == "goo":
        cyl((0, 0, BZ+.02), (0, 0, TOP), .8, goo); q = random.Random(5)
        for i in range(34): a = q.uniform(pi, 2*pi); ball((.79*cos(a), .79*sin(a), q.uniform(BZ+.1, TOP-.1)), q.uniform(.03, .085), gg, n=14)
    if name == "top":
        lathe([(0, .02), (.6, .015), (.74, .03), (.8, 0), (.8, -.01)], mat("#8aec44", .1, coat=1, emit=.45), loc=(0, 0, 0)); q = random.Random(2); [ball((r*cos(a), r*sin(a), .02), s, gg, (1, 1, .6), 16) for r, a, s in [(q.uniform(0, .62), q.uniform(0, 6.3), q.uniform(.05, .12)) for _ in range(9)]]
    if name == "nozzle": cyl((0, 0, 1.95), (0, 0, 1.62), .15, brass); cyl((0, 0, 1.66), (0, 0, 1.36), .17, brass, .27); torus((0, 0, 1.66), .17, .045, brass); torus((0, 0, 1.36), .26, .035, brass)
    if name == "cap":
        S = lambda n: [pi+pi*i/n for i in range(n+1)]
        B = [((.93*cos(a), .72*sin(a)-.12, TOP+.02+.03*sin(5*a)), .34) for a in S(11)]+[((x, -.93+.12*abs(x), TOP-k*.09), .28-.011*k) for x, L in ((-.74, 10), (-.42, 5), (-.08, 12), (.3, 6), (.62, 14), (.86, 5)) for k in range(L)]
        q = random.Random(8); B += [((q.uniform(-.55, .55), q.uniform(-.35, .3), TOP+.1+q.uniform(0, .42)), .44) for _ in range(16)]+[((.12*cos(k), -.1+.1*sin(k), TOP+.5+k*.13), .3-.03*k) for k in range(5)]; blob(B, goo, .035)
    if name == "puddle":
        q = random.Random(6); blob([((q.uniform(-1.05, 1.05), -1.05+q.uniform(-.18, .1), -1.32), q.uniform(.2, .36)) for _ in range(17)]+[((x, -1.0, -1.32), .3) for x in (-1.1, -.6, 0, .6, 1.1)], goo, .035)
    light("AREA", (-3, -8, 7), (0, 0, 0), 620, "#fff0d8", 5); light("AREA", (5, -5, 2), (0, 0, 0), 180, "#bff0ff", 4); light("AREA", (0, 5, 6), (0, 0, 0), 420, "#d8ffe8", 4)
    a = math.radians(7); camera((0, -20*cos(a), 20*sin(a)), (0, 0, 0), 50); c = bpy.context.scene.camera.data; c.type = "ORTHO"; c.ortho_scale = 4
    bpy.context.scene.render.film_transparent = True; render(f"{out}/{name}.png", 540, 720, scale, spp, .1)
