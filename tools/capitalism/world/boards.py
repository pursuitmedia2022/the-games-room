# Four boards for Capitalism: python boards.py <coin|mountain|island|room|city|sunset> <out.png> <scale%> <samples>
from models import *
mode, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
reset(); PTS = {}
S = bpy.context.scene; TAU = 2*math.pi
def look(loc, to, lens, sx=0, sy=0): return camera(loc, to, lens, (sx, sy))
def die(p, s, rot, top=5):
    c = M("#f4ead2", .22, coat=.8); k = M("#17120f", .4); Q = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)], 5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}
    def f():
        b = box(-1, 1, -1, 1, -1, 1, c, .24); b.modifiers[0].segments = 6; b.data.polygons.foreach_set("use_smooth", [True]*6)
        for n, ax, sg in ((top, 2, 1), (1 if top != 1 else 3, 1, -1), (4 if top != 4 else 2, 0, 1), (3, 0, -1)):
            for u, v in Q[n]: q = [0, 0, 0]; q[ax] = sg; q[(ax+1) % 3] = u*.48; q[(ax+2) % 3] = v*.48; z = [.17]*3; z[ax] = .03; ball(q, 1, k, z, 18)
    e = group(new(f), p, rot); e.scale = (s, s, s); return e
def wedge(r0, r1, a0, a1, z0, z1, m, b=.03, k=5):
    v = []; f = []
    for i in range(k+1): a = a0+(a1-a0)*i/k; c, s = math.cos(a), math.sin(a); v += [(r0*c, r0*s, z0), (r1*c, r1*s, z0), (r1*c, r1*s, z1), (r0*c, r0*s, z1)]
    for i in range(k): q = i*4; f += [(q+j, q+4+j, q+4+(j+1) % 4, q+(j+1) % 4) for j in range(4)]
    f += [(0, 1, 2, 3), (k*4+3, k*4+2, k*4+1, k*4)]; me = bpy.data.meshes.new("w"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("w", me)); import bmesh; q = bmesh.new(); q.from_mesh(me); bmesh.ops.recalc_face_normals(q, faces=q.faces); q.to_mesh(me); q.free(); return bev(o, b)
def price(i, p, s=.2, c=None): 
    if PRICE[i]: txt(f"${PRICE[i]}K", p, s*1.12, c or M("#fff8e6" if COLS[i] not in (DC["cool"], DC["bill"]) else "#1a1208", .5), rot=(0, 0, 0), ex=.004)
def welcome(p, s, m, posts=True, rot=(math.pi/2-.25, 0, 0), ex=.035): return txt("Welcome to Greedwich", p, s, m, "MrDafoe", rot, ex, bev=.008)
def who(id, p, s, turn=0): e = person(id, p, s, turn); PTS["who-"+id] = (p[0], p[1], p[2]); return e
def tower(x, y, w, h, m, z=0): box(x-w/2, x+w/2, y-w*.4, y+w*.4, z, z+h, m, 0, uv=3)
def wintex(seed, warm=True, base=(.012, .016, .03)):
    q = np.random.default_rng(seed); a = np.zeros((192, 96, 3), np.float32); a[:] = base; C = np.array([lin("#ffc466"), lin("#ffe2a8"), lin("#9fd8ff"), lin("#ff9a50")])
    for j in range(24):
        for i in range(8):
            if q.random() < .42: a[j*8+2:j*8+6, i*12+3:i*12+9] = C[q.choice(4, p=[.5, .3, .1, .1])]*q.uniform(.4, 1)
    return texmat(a, .3, 2.2)
def city(y0, y1, n, h0, h1, spread, seed=4, z=0):
    q = random.Random(seed); T = [wintex(i) for i in range(6)]
    for i in range(n): y = q.uniform(y0, y1); x = q.uniform(-spread, spread); h = q.uniform(h0, h1)*(1.25-.5*abs(x)/spread); w = q.uniform(1.5, 3); tower(x, y, w, h, T[i % 6], z); (q.random() < .4) and cyl((x, y, z+h), (x, y, z+h*1.18), .06, M("#333", .5), .01, 8); (q.random() < .25) and ball((x, y, z+h*1.18), .13, M("#ff3040", .5, emit=6), n=8)

if mode == "city":
    LOOK = "AgX - Medium High Contrast"; sky([(0, "#4a2f6e"), (.12, "#2a2258"), (.4, "#0d1230"), (1, "#060814")], .8); city(24, 60, 90, 5, 19, 46); box(-90, 90, 10, 90, -.2, 0, M("#0b1020", .08, metal=.3), 0); ball((16, 150, 52), 7, M("#fff1cf", .9, emit=1.7), n=40)
    look((0, -8, 7), (0, 40, 11), 30); S.camera.data.dof.use_dof = True; S.camera.data.dof.focus_distance = 9; S.camera.data.dof.aperture_fstop = .9; render(out, 1920, 1080, scale, spp, .3); sys.exit()
if mode == "coin":
    g = G(); dk = M("#0b1a14", .18, coat=1); S.render.film_transparent = True; LIT[0] = 2.4
    cyl((0, 0, -.95), (0, 0, -.02), 5.12, M("#f0b83c", .25, metal=1), n=160)
    for i in range(170): a = i*TAU/170; o = box(-.045, .045, -.05, .05, -.84, -.13, g, .015); o.location = (5.13*math.cos(a), 5.13*math.sin(a), -.485); o.rotation_euler = (0, 0, a+math.pi/2)
    for z in (-.95, -.05): torus((0, 0, z), 5.14, .07, g)
    cyl((0, 0, -.1), (0, 0, 0), 5.05, dk, n=160); torus((0, 0, .0), 3.62, .05, g); st = TAU/32
    for i in range(32):
        a = -math.pi/2-i*st; cr = i in (0, 9, 16, 25); c = M(COLS[i], .22, coat=.9)
        if cr: wedge(3.68, 5.02, a-st*.5+.012, a+st*.5-.012, 0, .17, g, .02)
        wedge(3.78 if not cr else 3.75, 4.92 if not cr else 4.95, a-st*.5+.022, a+st*.5-.022, .0, .2 if not cr else .26, c)
        z = .2 if not cr else .26; x, y = 4.36*math.cos(a), 4.36*math.sin(a); f = .5+.5*math.sin(a); cell(i, (x, y+.14, z), .8 if not cr else .92); price(i, (x, y-.36, z+.012), .17); PTS[str(i)] = (x, y, z)
    for i in range(96): a = i*TAU/96; ball((3.52*math.cos(a), 3.52*math.sin(a), .05), .035, M("#ffd890", .5, emit=7), n=10)
    cyl((0, 0, 0), (0, 0, .06), 3.42, M("#0e4a34", .25, coat=.8), n=120); torus((0, 0, .06), 3.2, .02, g)
    q = random.Random(5); T = [wintex(i+20) for i in range(5)]
    for i, (x, y, h, w) in enumerate([(-1.7, 1.3, 1.1, .5), (-1.2, 1.75, 1.45, .5), (-.65, 1.45, 1.7, .55), (0, 1.8, 1.95, .6), (.65, 1.45, 1.6, .52), (1.2, 1.75, 1.35, .5), (1.75, 1.3, 1.0, .5), (-2.2, .8, .7, .45), (2.2, .8, .75, .45), (-1.05, .95, .8, .42), (1.05, .95, .9, .42)]): box(x-w/2, x+w/2, y-w/2, y+w/2, .06, h, T[i % 5], .01, uv=1.5); box(x-w/2-.02, x+w/2+.02, y-w/2-.02, y+w/2+.02, h, h+.05, g, .008); lathe([(.1, 0), (.03, .16), (0, .4)], g, (x, y, h+.05), 14)
    welcome((0, .05, .72), .92, M("#ffcf70", .4, emit=2.6)); [cyl((x, .1, .06), (x, .1, .6), .025, g, n=10) for x in (-2.0, -.9, .2, 1.4, 2.2)]
    die((-.55, -1.65, .43), .37, (0, 0, .5), 5); die((.62, -1.85, .43), .37, (0, 0, -.35), 6); [coins(1.9+.2*math.cos(i), -.95+.2*math.sin(i*2), .06, 5+i*2, .1, i) for i in range(5)]; [bar(-1.95+i*.26, -.9, .06, 1.1) for i in range(3)]; [bar(-1.82+i*.26, -.9, .137, 1.1) for i in range(2)]; bar(-1.69, -.9, .214, 1.1)
    for id, i in (("tiffany", 14), ("rex", 27), ("judy", 4), ("harry", 20)): x, y, z = PTS[str(i)]; who(id, (x, y-.42, z), .42)
    light("AREA", (-6, -7, 10), (0, 0, 0), 1500, "#ffdcae", 4); light("AREA", (7, 5, 7), (0, 0, 0), 800, "#7aa2ff", 4); light("SPOT", (2, -3, 13), (0, 0, 0), 2600, "#fff0d0", .6, spot=50, blend=.7); light("AREA", (-3, -13, 1.5), (0, -4, -.4), 1000, "#fff0d0", 6, 3); light("AREA", (6, -11, 2), (0, 0, 0), 400, "#ff9ad0", 4); sky([(0, "#2a2850"), (1, "#3a4a7a")], .55)
    el = math.radians(44); look((0, -30*math.cos(el), 30*math.sin(el)-.2), (0, -.05, .1), 61, -.17, -.012); render(out, 1920, 1080, scale, spp, .2, pts=PTS); sys.exit()
if mode == "sunset":
    sky([(0, "#ffb45a"), (.06, "#ff8a5a"), (.2, "#d9568a"), (.5, "#5a3a9a"), (1, "#1d1c58")], 1); q = random.Random(6); m = M("#ffd9c4", 1); m2 = M("#e88aa8", 1)
    for i in range(34):
        x, y, z = q.uniform(-50, 50), q.uniform(40, 80), q.uniform(-3, 9)
        for k in range(9): ball((x+q.uniform(-5, 5), y+q.uniform(-1, 1), z+q.uniform(-.4, 1.2)), q.uniform(1.2, 2.6), m if k % 2 else m2, (1.4, 1, .75), 18)
    ball((-14, 150, 12), 9, M("#ffe9a8", .9, emit=3), n=40); light("SUN", (-20, 60, 12), (0, 20, 0), 3, "#ffb070", 3); light("AREA", (0, -10, 20), (0, 50, 4), 26000, "#c07aff", 30); look((0, -8, 4), (0, 40, 9), 32); S.camera.data.dof.use_dof = True; S.camera.data.dof.focus_distance = 12; S.camera.data.dof.aperture_fstop = 1.2; render(out, 1920, 1080, scale, spp, .1); sys.exit()
if mode == "mountain":
    g = G(); S.render.film_transparent = True; LIT[0] = 1.3; A = -math.radians(128); th = A; P = []; r = 5.05; pitch = 1.34
    for i in range(32): P.append((th, r, .12+3.1*(i/31)**1.05)); d = .99/r; th -= d; r -= pitch*d/TAU
    gm = M("#ffcb48", .3, metal=1); q = random.Random(3); wd = .58
    def stack(x, y, z0, z1, rad, m):
        pr = [(0, z0)]; z = z0
        while z < z1-.01: w = rad*q.uniform(.95, 1.03); pr += [(w, z), (w, z+.075), (w-.025, z+.085), (rad*.84, z+.088), (rad*.84, z+.1)]; z += .1
        lathe(pr+[(0, z)], m, (x, y, 0), 18)
    for i, (a, R, z) in enumerate(P):
        d = .99/R*.5; cr = i in (0, 9, 16, 25); i > 9 and wedge(2.0, R-wd-.05, a-d-.01, a+d+.01, -.7, min(z-.14, 2.05), M("#0e4a34", .3, coat=.7), 0); wedge(R-wd-.12, R+wd-.1, a-d-.004, a+d+.004, -.7, z-.1, M("#8a5a1e", .5, metal=.6), 0)
        for k in range(3): b = a-d+(k+.5)*2*d/3; stack((R+wd-.08)*math.cos(b)+q.uniform(-.02, .02), (R+wd-.08)*math.sin(b), -.7, z-.1-q.random()*.05, .175, gm if (k+i) % 3 else g)
        z1 = z+.06 if cr else z; cr and wedge(R-wd-.02, R+wd+.1, a-d+.006, a+d-.006, z-.12, z-.0, g, .02); wedge(R-wd+.04, R+wd+.05, a-d+.022, a+d-.022, z-.1, z1, M(COLS[i], .22, coat=.9)); x, y = R*math.cos(a), R*math.sin(a); cell(i, (x, y+.12, z1), .86 if not cr else .96); price(i, (x, y-.42, z1+.012), .185); PTS[str(i)] = (x, y, z1)
    for i in range(330): a = q.uniform(0, TAU); R = 5.75+abs(q.gauss(0, .38)); c = cyl((0, 0, 0), (0, 0, .03), .115, gm if i % 2 else g, n=20); c.location = (R*math.cos(a), R*math.sin(a), -.68+max(0, 6.3-R)*.22*q.random()); c.rotation_euler = (q.uniform(-.5, .5), q.uniform(-.5, .5), 0)
    for i in range(14): a = q.uniform(math.pi, TAU); bar(6.0*math.cos(a), 6.0*math.sin(a), -.68, 1.5, q.uniform(0, 3))
    cyl((0, 0, -.7), (0, 0, 2.2), 2.75, gm, n=60); cyl((0, 0, 2.1), (0, 0, 2.26), 2.3, M("#0e4a34", .3, coat=.7), n=80); torus((0, 0, 2.26), 2.28, .05, g); welcome((-.35, .95, 3.12), .66, M("#ffd98a", .4, emit=2.4)); [cyl((x, 1.0, 2.26), (x, 1.0, 3.05), .022, g, n=10) for x in (-1.6, -.7, .2, .9)]
    for i in range(26): a = q.uniform(0, TAU); R = 1.0*math.sqrt(q.random()); wad(-1.0+R*.65*math.cos(a), -.55+R*.5*math.sin(a), 2.27+max(0, .5-R*.5)*q.random(), 1.5, q.uniform(0, 3))
    who("banker", (1.45, -.35, 2.27), .52); 
    # the golden slide from Ego Spire back down to Payday
    a, R, z = P[31]; p0 = Vector((R*math.cos(a)+.55, R*math.sin(a)-.35, z+.05)); a, R, z = P[0]; p3 = Vector((R*math.cos(a)+.62, R*math.sin(a)+.12, z+.28)); p1 = Vector((1.6, -.6, 3.7)); p2 = Vector((.9, -8.0, 3.6)); N = 60; v = []; f = []; prev = None
    for k in range(N+1):
        t = k/N; p = p0*(1-t)**3+p1*3*t*(1-t)**2+p2*3*t*t*(1-t)+p3*t**3; dv = (p1-p0)*(1-t)**2+(p2-p1)*2*t*(1-t)+(p3-p2)*t*t; n = Vector((dv.y, -dv.x, 0)).normalized()
        for j in range(9): b = math.pi*(1+j/8); v.append(p+n*math.cos(b)*.27+Vector((0, 0, (math.sin(b)+1)*.2)))
        k < N and f.extend((k*9+j, k*9+j+1, k*9+j+10, k*9+j+9) for j in range(8))
    me = bpy.data.meshes.new("sl"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*len(f)); me.materials.append(M("#e0182e", .15, coat=1)); o = link(bpy.data.objects.new("sl", me)); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = .03; [tube([v[k*9+j] for k in range(N+1)], .035, g) for j in (0, 8)]
    for id, i in (("max", 24), ("rhett", 2), ("duchess", 30), ("chip", 12)): x, y, z = PTS[str(i)]; who(id, (x, y-.46, z), .44)
    die((4.3, -5.3, -.25), .42, (0, 0, .4), 6); die((5.45, -4.6, -.25), .42, (0, 0, -.5), 3)
    light("SUN", (-8, 3, 5), (0, 0, 0), 2.6, "#ffb070", 4); light("AREA", (-5, -9, 10), (0, 0, 1), 1500, "#fff0dc", 5); light("AREA", (1, -14, 2.5), (0, -3, .4), 1500, "#fff4d8", 7, 3); light("AREA", (8, 2, 7), (0, 0, 1), 900, "#c08aff", 5); sky([(0, "#e0a090"), (.4, "#8a78c0"), (1, "#5a6ab8")], .75)
    el = math.radians(41); look((0, -31*math.cos(el), 31*math.sin(el)+.5), (0, -.25, .95), 58, -.15, -.01); render(out, 1920, 1080, scale, spp, .1, pts=PTS); sys.exit()
if mode == "island":
    LIT[0] = .55; g = G(); W, D = 1.13, 1.05; hw, hd = 4.5*W, 3.5*D; pos = []
    for i in range(32): pos.append((-hw+i*W, hd) if i <= 9 else (hw, hd-(i-9)*D) if i <= 16 else (hw-(i-16)*W, -hd) if i <= 25 else (-hw, -hd+(i-25)*D))
    pos[9] = (hw+.75, hd+.55); pos[21] = (pos[21][0], -hd-.75)
    sea = M("#0f8fbe", .08, bump=.22, nscale=3.2, c2="#1298c4", coat=.5); box(-60, 60, -30, 60, -.5, -.32, sea, 0)
    def slab(x0, x1, y0, y1, r, z0, z1, m, wob=0, seed=1):
        q = random.Random(seed); v = []; n = 64
        for z in (z0, z1):
            q.seed(seed)
            for i in range(n): a = i*TAU/n; c, s = math.cos(a), math.sin(a); e = .28; w = 1+wob*(math.sin(a*5+1)*.5+math.sin(a*9)*.3); v.append(((x0+x1)/2+(x1-x0)/2*math.copysign(abs(c)**e, c)*w, (y0+y1)/2+(y1-y0)/2*math.copysign(abs(s)**e, s)*w, z))
        me = bpy.data.meshes.new("i"); me.from_pydata(v, [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); me.materials.append(m); return link(bpy.data.objects.new("i", me))
    slab(-hw-1.55, hw+1.55, -hd-1.45, hd+1.45, 0, -.4, -.3, M("#8fe6ea", .15, coat=.5), .02); slab(-hw-1.28, hw+1.28, -hd-1.2, hd+1.2, 0, -.4, -.285, M("#f4feff", .6), .022, 2); slab(-hw-1.15, hw+1.15, -hd-1.08, hd+1.08, 0, -.4, -.12, M("#f2d79c", .9, noise=.12, nscale=9), .018, 3); slab(-hw-.72, hw+.72, -hd-.68, hd+.68, 0, -.2, -.04, M("#5fb04c", .9, noise=.2, nscale=6))
    for (x, y), r in ((pos[9], .95), ): cyl((x, y, -.4), (x, y, -.29), r+.3, M("#8fe6ea", .15), n=56); cyl((x, y, -.4), (x, y, -.28), r+.1, M("#f4feff", .6), n=56); cyl((x, y, -.4), (x, y, -.1), r, M("#f2d79c", .9, noise=.12, nscale=9), r*.9, 56)
    wd = M("#a8743e", .8); [box(hw+.02+k*.11, hw+.11+k*.11, hd+.0+k*.075, hd+.3+k*.075, -.06, -.02, wd, .005) for k in range(3)]; [box(pos[21][0]-.22, pos[21][0]+.22, -hd-.1-k*.12, -hd-.0-k*.12, -.06, -.02, wd, .004) for k in range(4)]; [cyl((pos[21][0]+a*.4, -hd-.75+b*.4, -.4), (pos[21][0]+a*.4, -hd-.75+b*.4, 0), .05, M("#444a52", .4, metal=.6), n=12) for a in (-1, 1) for b in (-1, 1)]
    for i, (x, y) in enumerate(pos):
        cr = i in (0, 9, 16, 25); a, b = W*.5-.04, D*.5-.04
        if i != 9: cr and box(x-a-.06, x+a+.06, y-b-.06, y+b+.06, -.06, .05, g, .03); box(x-a, x+a, y-b, y+b, -.08, .1, M(COLS[i], .4, coat=.4), .05)
        z = .1 if i != 9 else -.1; cell(i, (x, y+.13, z), 1.5 if i == 9 else .92 if abs(y) > hd-.1 else .78); price(i, (x, y-.37, z+.012), .2); PTS[str(i)] = (x, y, z)
    # the ring road, park, lake and the hill with the sign
    ix, iy = hw-.62, hd-.6; rd = M("#3a3d46", .85); wl = M("#f4efe2", .7)
    for y in (iy-.26, -iy+.26): box(-ix, ix, y-.24, y+.24, -.05, -.015, rd, 0); [box(-ix+.3+k*.5, -ix+.52+k*.5, y-.015, y+.015, -.015, -.01, wl, 0) for k in range(int(2*ix/.5))]
    for x in (ix-.26, -ix+.26): box(x-.24, x+.24, -iy, iy, -.05, -.014, rd, 0); [box(x-.015, x+.015, -iy+.6+k*.5, -iy+.82+k*.5, -.014, -.01, wl, 0) for k in range(int(2*iy/.5)-2)]
    def car(x, y, c, r=0):
        def f(): m = M(c, .15, coat=1); box(-.17, .17, -.075, .075, .03, .1, m, .025); box(-.09, .08, -.065, .065, .1, .155, M("#1a2430", .08, coat=1), .025); [cyl((a, b-.012, .035), (a, b+.012, .035), .035, M("#111", .6), n=14) for a in (-.1, .1) for b in (-.07, .07)]
        group(new(f), (x, y, -.012), (0, 0, r))
    for x, y, c, r in ((-2.5, iy-.36, "#e0182e", 0), (1.2, iy-.16, "#f0b93a", 0), (3.0, -iy+.16, "#fbfaf6", 0), (-1.2, -iy+.36, "#17171c", 0), (-3.1, -iy+.18, "#ff5fa8", 0), (ix-.36, .6, "#2488dc", 1.571), (-ix+.36, -1.0, "#1fae78", 1.571), (.2, -iy+.18, "#f0b93a", 0)): car(x, y, c, r)
    gr = M("#4fa845", .9, noise=.22, nscale=5); [ball((x, y, -.25), 1, gr, (a, b, h), 40) for x, y, a, b, h in ((-.2, .75, 2.9, 1.1, .95), (-1.7, .5, 1.5, .8, .6), (1.7, .45, 1.6, .8, .7))]; lk = M("#1a9ac0", .04, coat=1); slab(-3.2, -1.2, -1.75, -.75, 0, -.06, -.02, M("#f2d79c", .9), .05); slab(-3.1, -1.3, -1.68, -.82, 0, -.06, -.008, lk, .05)
    sg = welcome((0, .1, 1.12), .92, M("#fff8e8", .45), rot=(math.pi/2-.3, 0, 0), ex=.05); [cyl((x, .2, .3), (x, .18, 1.0), .03, M("#8a5a30", .8), n=8) for x in (-2, -1, 0, 1, 2)]
    q = random.Random(9); tr = [M(c, .85) for c in ("#2f8a3a", "#3f9f45", "#57b04e")]
    for i in range(46): x, y = q.uniform(-ix+.6, ix-.6), q.choice([q.uniform(.9, iy-.6), q.uniform(-iy+.65, -iy+.95)]); z = -.03; r = q.uniform(.1, .17); zz = max(0, .7*(1-((x+.2)/2.9)**2-((y-.75)/1.1)**2))**.5*.9-.25 if abs(x+.2) < 2.9 else 0; zz = max(zz, -.03); cyl((x, y, zz), (x, y, zz+.12), .025, M("#6b4322", .9), n=8); ball((x, y, zz+.12+r), r, tr[i % 3], (1, 1, 1.25), 14)
    gc = slab(1.4, 3.2, -1.7, -.75, 0, -.05, -.015, M("#7fd05a", .9), .06); cyl((2.7, -1.15, -.02), (2.7, -1.15, .5), .012, wl, n=8); extr([(0, 0), (.22, -.07), (0, -.14)], -.004, .004, M("#e0182e", .7), 0, at=(2.7, -1.15, .5)); ball((1.9, -1.4, .01), .035, wl, n=12)
    for x, y, h, s in ((-hw-.95, -1.6, .7, .75), (-hw-.95, 1.2, .8, .8), (hw+.95, -.9, .75, .8), (hw+.95, -2.4, .65, .7), (-2.1, -hd-.88, .55, .65), (-hw+.3, hd+.85, .7, .75), (1.5, hd+.85, .7, .75)): palm(x, y, -.15, h, s, int(x*7) % 9+1, .15)
    yacht(-7.6, 1.2, -.36, 1.6); yacht(7.9, -2.6, -.36, 1.3).rotation_euler = (0, 0, 2.6); yacht(3.0, 6.7, -.36, 1.2)
    for x, y in ((-7.0, -3.2), (6.8, 2.2)): extr([(0, 0), (.3, 0), (0, .62)], -.01, .01, wl, 0, at=(x+.02, y, -.2)); extr([(-.25, 0), (.35, 0), (.25, -.12), (-.2, -.12)], -.08, .08, M("#e0182e", .3), .01, at=(x, y, -.2))
    w = M("#f6f2e8", .3, coat=.6); group(new(lambda: (ball((0, 0, 0), .5, w, (1.9, 1, 1), 40), [torus((x, 0, 0), .5*math.sqrt(1-(x/.95)**2)+.004, .02, g, (0, math.pi/2, 0)) for x in (-.6, -.3, .3, .6)], box(-.22, .22, -.1, .1, -.64, -.48, M("#17171c", .2, coat=1), .05), extr([(-1.15, .32), (-.8, .1), (-.8, -.1), (-1.15, -.32)], -.02, .02, M("#e0182e", .3), .01), extr([(-1.15, .32), (-.8, .1), (-.8, -.1), (-1.15, -.32)], -.02, .02, M("#e0182e", .3), .01).__setattr__("rotation_euler", (math.pi/2, 0, 0)), txt("$", (0, -.5, 0), .55, M("#1f9a5a", .4), ex=.03))), (-6.6, 3.2, 2.0), (0, -.08, -.12))
    for x, y, z, s in ((-9, 8.5, 1.2, 1), (3, 10, 1.5, 1.2), (10.5, 8, 1.2, 1)): [ball((x+k*.6*s-1, y, z+.2*math.sin(k*2)), .55*s*(1-.12*abs(k-2)), M("#ffffff", 1), (1.2, .8, .7), 20) for k in range(5)]
    for id, i in (("chip", 11), ("tiffany", 20), ("harry", 6), ("judy", 29)): x, y, z = PTS[str(i)]; who(id, (x, y-.44, z), .38)
    die((-.45, -1.1, .36), .38, (0, 0, .4), 5); die((.62, -1.3, .36), .38, (0, 0, -.35), 6)
    light("SUN", (-6, -5, 11), (0, 0, 0), 4.2, "#fff0d0", 2); light("AREA", (8, -8, 9), (0, 0, 0), 500, "#cfe6ff", 6); sky([(0, "#d8f2ff"), (.3, "#8fd0ff"), (1, "#4aa0f0")], .95)
    el = math.radians(45); look((0, -31*math.cos(el), 31*math.sin(el)), (0, .1, .1), 52, -.15, .0); render(out, 1920, 1080, scale, spp, -.25, pts=PTS); sys.exit()
if mode == "room":
    LIT[0] = 1.8; g = G(); A, B = 5.7, 3.35; wn = M("#3a1a0e", .22, coat=1, noise=.35, nscale=2.2)
    def ell(a, b, z0, z1, m, n=128, bv=.05): v = [(a*math.cos(i*TAU/n), b*math.sin(i*TAU/n), z) for z in (z0, z1) for i in range(n)]; me = bpy.data.meshes.new("e"); me.from_pydata(v, [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); me.materials.append(m); o = link(bpy.data.objects.new("e", me)); return bev(o, bv)
    ell(A+1.0, B+.95, -.32, -.02, wn, bv=.09); ell(A+.86, B+.82, -.1, -.01, g, bv=.0); ell(A+.8, B+.76, -.1, .0, M("#17100d", .2, coat=1), bv=0); ell(A-.75, B-.72, -.05, .03, g, bv=0); ell(A-.8, B-.77, -.05, .04, M("#0e5a3c", .9), bv=0); cyl((0, 0, -3), (0, 0, -.3), 1.6, wn, n=48)
    a, L = [], 0; N = 4000; seg = [0]
    for k in range(N): t0, t1 = k*TAU/N, (k+1)*TAU/N; seg.append(seg[-1]+math.hypot(A*(math.cos(t1)-math.cos(t0)), B*(math.sin(t1)-math.sin(t0))))
    def at_(u): u = (u % 1)*seg[-1]; k = next(i for i, s in enumerate(seg) if s >= u); return k*TAU/N
    for i in range(32):
        cr = i in (0, 9, 16, 25); t0, t1, tm = [at_(.75-(i+d)/32) for d in (-.46, .46, 0)]; 
        if abs(t0-t1) > 3: t1 += TAU*(1 if t1 < t0 else -1)
        v = []; f = []; K = 6; w0, w1, h = (.62, .66, .16) if cr else (.56, .58, .12)
        for k in range(K+1):
            t = t0+(t1-t0)*k/K; c, s = math.cos(t), math.sin(t); n = Vector((c/A, s/B, 0)).normalized(); p = Vector((A*c, B*s, 0)); v += [p-n*w0, p+n*w1, p+n*w1+Vector((0, 0, h)), p-n*w0+Vector((0, 0, h))]
        for k in range(K): q = k*4; f += [(q+j, q+4+j, q+4+(j+1) % 4, q+(j+1) % 4) for j in range(4)]
        f += [(0, 1, 2, 3), (K*4+3, K*4+2, K*4+1, K*4)]; me = bpy.data.meshes.new("t"); me.from_pydata(v, [], f); me.materials.append(M(COLS[i], .22, coat=.9) if not cr else g); o = link(bpy.data.objects.new("t", me)); import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); bev(o, .025)
        x, y = A*math.cos(tm), B*math.sin(tm); cell(i, (x, y+.12, h), .84 if not cr else .95); price(i, (x, y-.38, h+.012), .185); PTS[str(i)] = (x, y, h)
    welcome((0, .9, .07), .78, M("#f0c050", .3, metal=1), rot=(0, 0, 0), ex=.012); die((-1.0, -.7, .42), .36, (0, 0, .5), 4); die((.1, -1.0, .42), .36, (0, 0, -.3), 5); q = random.Random(2)
    for i in range(34): R = .75*math.sqrt(q.random()); a = q.uniform(0, TAU); wad(2.4+R*1.2*math.cos(a), -.35+R*.75*math.sin(a), .05+max(0, .75-R)*.55*q.random(), 1.5, q.uniform(0, 3))
    [coins(-2.6+.24*math.cos(i*1.3)*(.4+i*.13), -.2+.24*math.sin(i*1.3)*(.4+i*.13), .04, 4+(i*3) % 7, .12, i) for i in range(8)]
    # high-backed chairs with the tycoons, the Banker at the head
    lea = M("#7a1420", .4, coat=.4)
    def chair(x, y, r, tall=1): group(new(lambda: (extr([(-.95, 0), (.95, 0), (1.0, 2.2*tall), (.8, 2.75*tall), (0, 2.95*tall), (-.8, 2.75*tall), (-1.0, 2.2*tall)], 0, .28, lea if tall == 1 else M("#15151a", .3, coat=.6), .1), [ball((a*.42, -.01, .7+b*.55), .045, g, (1, .5, 1), 12) for a in (-1.2, 0, 1.2) for b in range(3)], tube([(-1.0, 0, 2.2*tall), (-.8, 0, 2.78*tall), (0, 0, 3.0*tall), (.8, 0, 2.78*tall), (1.0, 0, 2.2*tall)], .05, g))), (x, y, -.55), (0, 0, r))
    seats = [("tiffany", -6.75, 2.9, .8), ("rex", -4.45, 4.55, .42), ("harry", -2.15, 5.15, .18), ("banker", 0, 5.4, 0), ("chip", 2.15, 5.15, -.18), ("duchess", 4.45, 4.55, -.42), ("judy", 6.75, 2.9, -.8), ("max", -7.6, .4, 1.1), ("rhett", 7.6, .4, -1.1)]
    for id, x, y, r in seats: bk = id == "banker"; chair(x+math.sin(-r)*-.75*0+(.55*math.sin(-r)*-1 if r else 0)*-1, y+.75, r, 1.12 if bk else 1); who(id, (x, y, -.05 if not bk else .1), .86 if not bk else 1.0, r*.75)
    fl = M("#2a1c18", .5); box(-30, 30, -20, 14, -3.2, -3, fl, 0)
    im = bpy.data.images.load("/tmp/k/bg-city.png"); m = bpy.data.materials.new("bg"); m.use_nodes = True; nt = m.node_tree; b_ = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; nt.links.new(t.outputs[0], b_.inputs["Emission Color"]); b_.inputs["Emission Strength"].default_value = 1.6; b_.inputs["Base Color"].default_value = (0, 0, 0, 1)
    me = bpy.data.meshes.new("bg"); me.from_pydata([(-15, 13, -4), (15, 13, -4), (15, 13, 12.9), (-15, 13, 12.9)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], "uv", c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); link(bpy.data.objects.new("bg", me)); fr = M("#1c120e", .3, coat=.6); [box(x-.16, x+.16, 9.6, 9.95, -3, 9, fr, .03) for x in (-12, -8, -4, 0, 4, 8, 12)]; [box(-15, 15, 9.6, 9.9, z-.12, z+.12, fr, .02) for z in (-1.4, 4.9)]
    [curtain(x0, x1, 9.3, -3, 9, "#5a0f1c") for x0, x1 in ((-13.5, -10.6), (10.6, 13.5))]
    light("SPOT", (0, -2, 11), (0, 0, 0), 2600, "#ffe2b0", .8, spot=75, blend=.8); light("AREA", (-7, -8, 9), (0, 2, 0), 1100, "#ffd8a8", 4); light("AREA", (0, -6, 6), (0, 5, 1), 900, "#ffe6cc", 5); light("AREA", (9, 8, 6), (0, 3, 0), 520, "#8a9aff", 4); light("AREA", (-9, 8, 6), (0, 3, 0), 420, "#ff9ac0", 4); sky([(0, "#3a2a40"), (1, "#2a2848")], .5)
    el = math.radians(33); look((0, -24*math.cos(el), 24*math.sin(el)+1.2), (0, 1.0, .55), 50, 0, -.01); render(out, 1920, 1080, scale, spp, .15, pts=PTS); sys.exit()
