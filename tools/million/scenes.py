# python scenes.py <name> <scale%> <samples> <outdir>    names: chair1 chair2 chairp pot1 pot2 potp roller1 roller2 rollerp throne1 throne2 thronep
# The game itself (The Last Million) uses:  potB (the vault, 2000 x 1260: 200 units past each side of the stage, 180 past top and bottom),
# potT (tank0..tank12.png: the tank at each level, a crop of the same view), potN (note0..note5.png), potp (the phone). See build.sh.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
PH = name.endswith("p"); W, H = (780, 1688) if PH else (2000, 1260) if name in ("potB", "potT") else (1600, 900); reset(); P = {}; EXPO = 0
G, N = name[:-1], name[-1]; cos, sin, pi = math.cos, math.sin, math.pi
gold = mat("#e0a63c", .24, 1); brass = mat("#c98f3a", .32, 1); steel = mat("#aab6bc", .3, 1); dsteel = mat("#5d6a72", .38, 1)
def beam(p, q, r0, r1, c, e=.05):
    """a shaft of light: only adds light, never hides what is behind it"""
    m = bpy.data.materials.new("beam"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); t, em, ad, o = (nt.nodes.new(k) for k in ("ShaderNodeBsdfTransparent", "ShaderNodeEmission", "ShaderNodeAddShader", "ShaderNodeOutputMaterial"))
    em.inputs[0].default_value = (*lin(c), 1); em.inputs[1].default_value = e; nt.links.new(t.outputs[0], ad.inputs[0]); nt.links.new(em.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], o.inputs[0]); cyl(p, q, r0, m, r1, 48).visible_shadow = False
def lathe(prof, m, n=96, loc=(0, 0, 0)):
    v = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("l", me)); o.location = loc; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .6
    for p in me.polygons: p.use_smooth = True
    return o
# ---- banknotes: our own plain green design, no real currency
def notetex():
    a = np.zeros((128, 288, 3), np.float32)+np.array(lin("#cfe3c4")); g = np.array(lin("#2f7a4a")); y, x = np.mgrid[0:128, 0:288]
    b = (x < 12) | (x > 275) | (y < 10) | (y > 117); a[b] = g; a[((x-144)**2+(y-64)**2 < 38**2)] = g; a[((x-144)**2+(y-64)**2 < 31**2)] = np.array(lin("#a9cf9c"))
    for cx in (40, 248): a[(abs(x-cx) < 14) & (abs(y-64) < 26)] = g*1.6
    w = (np.sin(x*.35+np.sin(y*.2)*3) > .86) & ~b; a[w] = a[w]*.8; return a
def edgetex():
    r = np.random.RandomState(3); a = np.repeat((.72+.28*r.rand(64, 1, 1)), 64, 1).astype(np.float32)*np.array(lin("#d6e2c8"), np.float32); return a
NOTE = None
def bundle_mesh():
    """a banded brick of notes, 1.5 x .66 x .24"""
    top, side, band = texmat(notetex(), .75), texmat(edgetex(), .85), mat("#f2e3b8", .7); a, d, h = .75, .33, .12
    me = bpy.data.meshes.new("cash"); V, F, M, U = [], [], [], []
    def q(p, m, uv=((0, 0), (1, 0), (1, 1), (0, 1))): k = len(V); V.extend(p); F.append((k, k+1, k+2, k+3)); M.append(m); U.extend(uv)
    for (x0, x1, e, mt, ms) in ((-a, a, 0, 0, 1), (-.13, .13, .006, 2, 2)):
        D, Z = d+e, h+e
        q([(x0, -D, Z), (x1, -D, Z), (x1, D, Z), (x0, D, Z)], mt); q([(x0, D, -Z), (x1, D, -Z), (x1, -D, -Z), (x0, -D, -Z)], mt)
        q([(x0, -D, -Z), (x1, -D, -Z), (x1, -D, Z), (x0, -D, Z)], ms); q([(x1, D, -Z), (x0, D, -Z), (x0, D, Z), (x1, D, Z)], ms)
        q([(x1, -D, -Z), (x1, D, -Z), (x1, D, Z), (x1, -D, Z)], ms); q([(x0, D, -Z), (x0, -D, -Z), (x0, -D, Z), (x0, D, Z)], ms)
    me.from_pydata(V, [], F); [me.materials.append(m) for m in (top, side, band)]; u = me.uv_layers.new()
    for i, m in enumerate(M): me.polygons[i].material_index = m
    for i, uv in enumerate(U): u.data[i].uv = uv
    return me
def cash(p, rz=0, rx=0, ry=0, s=1):
    global NOTE
    if NOTE is None: NOTE = bundle_mesh()
    o = link(bpy.data.objects.new("c", NOTE)); o.location = p; o.rotation_euler = (rx, ry, rz); o.scale = (s, s, s); return o
def pallet(x, y, nx, ny, nz, rz=0, s=1):
    for i in range(nx):
        for j in range(ny):
            for k in range(nz):
                u, v = (i-(nx-1)/2)*1.54*s, (j-(ny-1)/2)*.7*s; cash((x+u*cos(rz)-v*sin(rz)+R.uniform(-.02, .02), y+u*sin(rz)+v*cos(rz), (.125+k*.245)*s), rz+R.uniform(-.03, .03), s=s)
# ---- casino chips
CH = {}
def chipm(c):
    if c not in CH:
        t = np.zeros((64, 512, 3), np.float32)+np.array(lin(c)); x = np.arange(512); t[:, (x % 64) < 24] = np.array(lin("#f6efe0")); t[:4] *= .5; t[-4:] *= .5
        n = 64; me = bpy.data.meshes.new("ch"); r, h = .42, .055; V = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for z in (-h, h) for i in range(n)]+[(r*k*cos(2*pi*i/n), r*k*sin(2*pi*i/n), h+e) for k, e in ((.72, .001), (.72, -.012), (.3, -.012)) for i in range(n)]
        F = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[(n+i, n+(i+1) % n, 2*n+(i+1) % n, 2*n+i) for i in range(n)]+[(2*n+i, 2*n+(i+1) % n, 3*n+(i+1) % n, 3*n+i) for i in range(n)]+[tuple(range(3*n, 4*n))]
        me.from_pydata(V, [], F); me.materials.append(texmat(t, .35)); me.materials.append(mat("#f6efe0", .4)); me.materials.append(mat(c, .35)); u = me.uv_layers.new()
        for p in me.polygons:
            i = p.index; p.material_index = 0 if i < n else (0 if i < 2*n else 1 if i < 3*n else 2)
            if i < 2*n: [setattr(u.data[l], "uv", ((i % n+(k in (1, 2)))/n, .2+.6*(k > 1))) for k, l in enumerate(p.loop_indices)]
        CH[c] = me
    return CH[c]
def chips(x, y, n, c, z=0, s=1):
    for i in range(n): o = link(bpy.data.objects.new("k", chipm(c))); o.location = (x+R.uniform(-.015, .015), y+R.uniform(-.015, .015), z+(.056+i*.113)*s); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.scale = (s, s, s)
def curtain(x0, x1, y, z0, z1, m, f=2.2, d=.35):
    n = int((x1-x0)*14); V = [(x0+(x1-x0)*i/n, y+d*sin(i/14*f*pi)+.12*sin(i*.31), z) for z in (z0, z1) for i in range(n+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(i, i+1, n+2+i, n+1+i) for i in range(n)]); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new("cu", me))

# ============ 1. The Big Chair ============
def bigchair(x, y, z, s=1, rz=0):
    L = mat("#c4602a", .36, coat=.35, noise=.35, nscale=1.6, bump=.12); D = mat("#7c3512", .4, coat=.3)
    def go():
        box(-1.15, 1.15, -1.05, .85, .62, 1.12, L, .2, rot=None); box(-1.05, 1.05, -1.1, .7, 1.02, 1.42, L, .13)
        box(-1.2, 1.2, .55, 1.15, .7, 4.1, L, .2, rot=(-.12, 0, 0)); box(-.85, .85, .3, .72, 1.5, 3.7, L, .13, rot=(-.12, 0, 0))
        for q in (-1, 1): box(q*1.38-.29, q*1.38+.29, -1.15, 1.0, .62, 2.0, L, .24); box(q*1.24-.17, q*1.24+.17, .1, 1.1, 1.9, 3.75, L, .12, rot=(-.1, 0, 0)); cyl((q*1.38, -1.17, 1.72), (q*1.38, -1.1, 1.72), .2, brass)
        for i in range(3):
            for j in range(3): ball((-.52+i*.52+(.0), .33+(j*.62)*.12-.02, 2.05+j*.62), .06, brass)
        cyl((0, 0, .1), (0, 0, .64), .2, brass); cyl((0, 0, .0), (0, 0, .12), .95, brass, n=64, b=.04)
    group(new(go), (x, y, z), (0, 0, rz)).scale = (s, s, s)
if G == "chair":
    sky([(0, "#04191d"), (1, "#02090b")], .5); fl = mat("#06282c", .16, coat=1, noise=.25, nscale=.6); box(-60, 60, -50, 60, -.5, -.3, fl, 0)
    cx, cy = (4.7, 0) if N == "1" else (3.9, 0) if N == "2" else (0, 0)
    lathe([(0, 0), (5.2, 0), (5.2, -.3)], mat("#0a363b", .14, coat=1), loc=(cx, cy, 0)); glow = mat("#ffb95a", emit=7)
    for r, z in ((5.22, -.04), (3.6, .0), (7.4, -.29), (10.4, -.29), (13.8, -.29)): torus((cx, cy, z), r, .035 if r != 5.22 else .06, glow)
    lathe([(0, .16), (2.35, .16), (2.45, .1), (2.45, 0)], brass, loc=(cx, cy, 0)); lathe([(0, .165), (2.2, .165)], mat("#071f23", .3, coat=1), loc=(cx, cy, 0))
    slat = mat("#0f5259", .5, noise=.3, nscale=1.4, coat=.2)
    for i in range(-46, 47): a = pi/2+i*.034; r = 21; x, y = cx*.4+r*cos(a)*1.1, r*sin(a)-2; box(x-.2, x+.2, y-.3, y+.3, -.3, 17, slat, .04, rot=(0, 0, a-pi/2)); 
    for i in range(-44, 47, 8): a = pi/2+i*.034+.017; x, y = cx*.4+21.3*cos(a)*1.1, 21.3*sin(a)-2; box(x-.06, x+.06, y, y+.1, -.3, 17, mat("#ffb35a", emit=5), 0)
    dk = mat("#0b1214", .5); torus((cx, 1, 11.5), 6.5, .22, dk); torus((cx, 1, 12.4), 6.5, .12, dk)
    for i in range(14): a = i*2*pi/14+.2; p = (cx+6.5*cos(a), 1+6.5*sin(a), 11.2); q = (cx+1.2*cos(a), sin(a), 1.2); d = (Vector(q)-Vector(p)).normalized(); cyl(p, Vector(p)+d*1.1, .3, dk, .42); e = Vector(p)+d*1.12; cyl(e, e+d*.03, .36, mat("#fff0cc", emit=16)); beam(e, q, .36, 1.5, "#ffe0a8", .008)
    bigchair(cx, .1, .16, 1.12, {"1": -.28, "2": -.2}.get(N, 0))
    light("SPOT", (cx-3, -7, 11), (cx, 0, 2), 3800, "#ffe6bf", .6, spot=34); light("SPOT", (cx+6, 5, 11), (cx, 0, 2.4), 3800, "#ffb060", .5, spot=36); light("AREA", (-12, -10, 9), (cx, 0, 2), 900, "#49d6d0", 8); light("AREA", (cx, 13, 1), (cx, 20, 9), 2600, "#3fd0c8", 30, 3); light("AREA", (cx, -12, 6), (cx, 0, 2), 500, "#ffe9cc", 6)
    if N == "2":
        lathe([(0, 1.75), (.95, 1.75), (1, 1.7), (.95, 1.65), (.12, 1.6), (.1, .1), (.6, .03), (.6, 0)], brass, loc=(cx-3.9, -.6, 0))
        case = mat("#15191c", .45, coat=.3); X, Y = cx-3.9, -.6
        def c_(): box(-1.5, 1.5, -.95, .95, 0, .42, case, .06); box(-1.4, 1.4, -.85, .85, .36, .43, mat("#5a1420", .9), 0); box(-1.5, 1.5, .85, 1.15, .4, 2.3, case, .06, rot=(-.2, 0, 0)); [cash((-.76+i*1.52, -.6+j*.6, .5+k*.22), s=.86) for i in range(2) for j in range(3) for k in range(1)]
        group(new(c_), (X, Y, 1.76), (0, 0, .16)).scale = (.95, .95, .95); P["case"] = (X, Y, 2.3); light("SPOT", (X-2, -7, 8), (X, Y, 2), 1500, "#fff0d0", .4, spot=30)
    P.update(seat=(cx, -.9, 1.75), foot=(cx, -2.6, 0), helps=(cx, -5, -.3))
    if PH: camera((0, -15, 3.4), (0, 0, 4.0), 40)
    elif N == "1": camera((0, -17.5, 4.2), (0, 0, 3.5), 34)
    else: camera((0, -14.5, 3.9), (0, 0, 3.3), 34)

# ============ 2. The Last Million: a bank vault with the pot in a glass tank ============
if G == "pot":
    sky([(0, "#c9d8d4"), (1, "#8fa8a4")], .45); wall = mat("#7f959a", .42, .75); fl = mat("#9fb0ae", .2, coat=1, noise=.15, nscale=.5)
    box(-60, 60, -40, 14, -.4, 0, fl, 0); box(-60, 60, 10, 11, 0, 30, mat("#6b8387", .5, .3), 0)
    for i in range(-9, 10):
        for k in range(6):
            if abs(i*2.3) < 6.4 and k*1.75 < 11.5: continue
            box(i*2.3-1.08, i*2.3+1.08, 9.5, 10.1, .4+k*1.75, 2.0+k*1.75, wall, .06); box(i*2.3-.55, i*2.3+.55, 9.42, 9.6, 1.3+k*1.75, 1.6+k*1.75, dsteel, .03); cyl((i*2.3+.7, 9.52, .85+k*1.75), (i*2.3+.7, 9.4, .85+k*1.75), .13, brass)
    # the round door
    def ring(r0, r1, y0, y1, m): o = lathe([(r0, y0), (r1, y0), (r1, y1), (r0, y1), (r0, y0)], m); o.rotation_euler = (pi/2, 0, 0); o.location = (0, 9, 5.7); return o
    ring(4.9, 6.1, 0, 1.2, steel); ring(0, 4.7, .1, .9, mat("#93a4aa", .33, .95)); ring(3.5, 3.7, .85, 1.1, brass); ring(0, 1.0, .85, 1.35, brass)
    for i in range(24): a = i*pi/12; ball((5.5*cos(a), 7.75, 5.7+5.5*sin(a)), .2, dsteel)
    for i in range(12): a = i*pi/6+.13; cyl((4.1*cos(a), 8.1, 5.7+4.1*sin(a)), (4.1*cos(a), 7.7, 5.7+4.1*sin(a)), .27, brass)
    for i in range(5): a = i*2*pi/5+.3; cyl((0, 7.5, 5.7), (2.6*cos(a), 7.5, 5.7+2.6*sin(a)), .13, brass); ball((2.75*cos(a), 7.5, 5.7+2.75*sin(a)), .28, brass)
    tx = {"1": 4.9, "2": 4.9, "B": 5.55, "T": 5.55}.get(N, 0); ty = 0; TR, TH = 2.5, 5.3; h = {"1": 1.7, "2": 3.9, "p": 3.0}.get(N, 0)
    lathe([(0, .55), (2.9, .55), (3.0, .45), (3.0, .1), (3.2, 0)], brass, loc=(tx, ty, 0)); lathe([(2.35, 0), (2.8, 0), (2.8, .35), (2.35, .35)], brass, loc=(tx, ty, TH+.5))
    gl = mat("#e8fff8", .02, alpha=.13, coat=1); lathe([(TR, .55), (TR, TH+.5)], gl, loc=(tx, ty, 0))
    r = random.Random(5); lay = int(h/.25); PILE = []
    if N == "T":
        for k in range(17):
            for i in range(9):
                a = i*pi/3+k*.7+r.uniform(-.3, .3) if i < 6 else r.uniform(0, 2*pi); q = 1.72 if i < 6 else r.uniform(0, .9); z = .72+k*.245
                PILE.append((z+.42*q+r.uniform(-.12, .12), cash((tx+q*cos(a), ty+q*sin(a), z), a+pi/2+r.uniform(-.4, .4), r.uniform(-.12, .12), r.uniform(-.12, .12), .86)))
        PILE = [o for _, o in sorted(PILE, key=lambda t: t[0])]
    for k in range(lay+3 if N in "12p" else 0):
        for i in range(9 if k < lay else 6-(k-lay)*2): a = r.uniform(0, 2*pi) if i > 5 else i*pi/3+k*.7+r.uniform(-.3, .3); q = (1.72 if i < 6 else r.uniform(0, .9))*(1 if k < lay else .7); cash((tx+q*cos(a), ty+q*sin(a), .72+k*.245), a+pi/2+r.uniform(-.4, .4), r.uniform(-.14, .14), r.uniform(-.14, .14), .86)
    for i in range({"2": 12, "B": 0, "T": 0}.get(N, 26)): a, q = r.uniform(0, 2*pi), r.uniform(0, 1.9); note = cash((tx+q*cos(a), ty+q*sin(a), r.uniform(h+1.2, TH)), r.uniform(0, 6), r.uniform(-1.2, 1.2), r.uniform(-1.2, 1.2), .62); note.scale = (.62, .62, .03)
    if not PH: pallet(-13.2, 6.5, 2, 3, 9, .1); pallet(-10.0, 7.6, 2, 2, 6, -.05); pallet(12.6, 6.4, 2, 3, 10, -.1); pallet(15.8, 5, 2, 3, 6, .1)
    lamp = mat("#fffbe8", emit=5)
    for x in (-12, -4, 4, 12): box(x-1.6, x+1.6, 3, 3.5, 13.4, 13.6, lamp, 0)
    light("AREA", (0, -4, 14), (0, 2, 0), 2300, "#fff3dc", 22, 6); light("AREA", (-14, -12, 8), (tx, 0, 3), 900, "#d8fff0", 8); light("POINT", (tx, 0, TH+.2), (tx, 0, 0), 500, "#fff0c0", .5).visible_camera = False; light("SPOT", (tx-2, -9, 11), (tx, 0, 3), 2200, "#fff0cc", .5, spot=36); light("AREA", (0, 2, 12), (0, 9, 6), 900, "#ffe2b0", 14, 2)
    P = {f"p{i}": (x, -2.6, 0) for i, x in enumerate((-6.6, -3.9, -1.2, 1.5))}; P.update(top=(tx, -2.5, h+.8), base=(tx, -3, .3), cap=(tx, 0, TH+.9), x=(0, -3.4, 0))
    if PH: camera((0, -17, 4.4), (0, 0, 4.3), 40)
    else: camera((0, -19, 4.9), (0, 0, 2.95), 34 if N in "12" else 27.2)
    EXPO = -.35

# ============ 3. High Roller: a private table against the house ============
if G == "roller":
    sky([(0, "#160d14"), (1, "#070407")], .6); wood = mat("#4a1d12", .28, noise=.5, nscale=1.3, coat=.8); felt = mat("#17337a", .95, noise=.14, nscale=6, bump=.1); lea = mat("#2a0d12", .4, coat=.4, bump=.1, nscale=4)
    box(-60, 60, -30, 30, -6, -5.8, mat("#2a1016", .8), 0); box(-60, 60, 15, 16, -6, 24, mat("#4a1322", .85, noise=.2), 0)
    for i in range(-7, 8): box(i*3.4-1.3, i*3.4+1.3, 14.7, 15.1, -3, 15, mat("#5c182a", .7), .1); box(i*3.4-1.68, i*3.4-1.62+.06, 14.6, 15.1, -6, 15, brass, .02)
    def oval(rx, ry, prof, m, z=0): o = lathe(prof, m, 160); o.scale = (rx, ry, 1); o.location = (0, 0, z); return o
    oval(11, 5.6, [(0, 0), (.93, 0)], felt); oval(11, 5.6, [(.925, 0), (.93, .22), (.955, .36), (.99, .36), (1.02, .22), (1.025, -.1), (1.0, -.5)], lea); oval(11, 5.6, [(1.0, -.4), (1.0, -1.4), (.9, -1.6)], wood); oval(11, 5.6, [(.86, .012), (.866, .012)], mat("#e8c77a", .5)); oval(11, 5.6, [(.5, .012), (.507, .012)], mat("#e8c77a", .5))
    for x in ((-8.3, 8.3) if not PH else (0,)):
        z = 5.3 if not PH else 8.2; lathe([(.25, 1.1), (1.2, .5), (1.75, -.1), (1.72, -.12), (1.15, .45), (.2, 1.02)], mat("#0f4a3a", .25, coat=1), loc=(x, 2.4, z)); ball((x, 2.4, z+.1), .42, mat("#ffe2a8", emit=14)); cyl((x, 2.4, z+1), (x, 2.4, 24), .05, brass); torus((x, 2.4, z-.1), 1.74, .05, brass); light("SPOT", (x, 2.4, z-.3), (x*.5, .2, 0), 3200, "#ffd796", .5, spot=110, blend=.8)
    light("AREA", (0, -12, 9), (0, 0, 0), 1500, "#ffe9c8", 12, 3); light("AREA", (0, 10, 2), (0, 15, 8), 900, "#ff8a5a", 24, 3)
    cs = ["#1f6fe5", "#e0262f", "#8a3fd1", "#e98a15"]; xs = (-7.0, -3.1, .9, 4.9); ys = (-1.1, -1.9, -1.9, -1.1); hs = [9, 9, 9, 9]
    if PH: xs, ys, hs = (0,), (-2.4,), [9]
    for i, (x, y) in enumerate(zip(xs, ys)):
        P[f"p{i}"] = (x, y-.9, 0); P[f"s{i}"] = (x+1.0, y+.5, 1.1)
        if N == "2" and i == 1: continue
        k = 1 if N != "2" else 1.5
        for (dx, dy, c, m) in ((.72, .5, "#111418", 1), (1.62, .5, "#c79a2e", .8), (1.17, 1.2, "#b3202c", .62)): chips(x+dx-(1.17 if PH else 0), y+dy, int(hs[i]*m*k), c)
    # the house's stack and its rake
    for i, (dx, n) in enumerate(((-3.3, 11), (-2.4, 14), (2.4, 14), (3.3, 10), (4.2, 7), (-4.2, 6))): chips(dx, 3.5, n, ["#111418", "#c79a2e", "#b3202c"][i % 3])
    P["house"] = (0, 3.7, 0)
    # the question's cards lie face down in a fan; three help cards in front of a player
    back = texmat(np.where((((np.mgrid[0:128, 0:96][0]+np.mgrid[0:128, 0:96][1]) // 6) % 2 == 0)[..., None], np.array(lin("#c79a2e")), np.array(lin("#8c1524"))).astype(np.float32), .5); wh = mat("#fff8ea", .5)
    if N == "2":
        sw = [(-2.0, -1.5), (-1.3, -.9), (-1.9, -.5), (-.9, -1.6), (-.7, -.7), (-1.3, .0), (-.4, -.1), (-2.6, -.9)]
        for i, (x, y) in enumerate(sw): chips(x, y+.4, 1+i % 3, ["#111418", "#c79a2e", "#b3202c"][i % 3])
        def rk(): box(-1.5, 1.5, -.09, .09, 0, .42, wood, .05); cyl((0, 0, .25), (1.6, 7.0, 1.6), .09, mat("#b9783c", .35, coat=.5))
        group(new(rk), (-1.5, .85, .02), (0, 0, .12)); P["rake"] = (-1.5, .8, .2)
    if PH: camera((0, -13.5, 7.4), (0, .2, 1.2), 40)
    else: camera((0, -16, 8.6), (0, .4, 1.0), 34)

if G == "roller": EXPO = .55

# ============ 4. The Throne: marble, gold and crimson ============
if G == "throne":
    sky([(0, "#ffe9d8"), (1, "#e8c8b8")], .5); mb = mat("#efe6dc", .16, coat=1, noise=.22, nscale=.9, c2="#fffaf2"); mb2 = mat("#d9cabb", .2, coat=.8, noise=.25, nscale=1.4); red = mat("#a80f22", .75); red2 = mat("#8c0c1c", .8)
    box(-60, 60, -40, 14, -.4, 0, mat("#cdb9a6", .12, coat=1, noise=.3, nscale=.7), 0); box(-60, 60, 9, 10, 0, 30, mat("#d8bfae", .7), 0)
    tx = {"1": 4.9, "2": 0}.get(N, 0)
    for k, w in enumerate((6.6, 5.2, 3.8)): box(tx-w, tx+w, -3.6+k*1.5, 8, k*.75, (k+1)*.75, mb, .06); box(tx-w+.05, tx+w-.05, -3.63+k*1.5, -3.5+k*1.5, (k+1)*.75-.16, (k+1)*.75-.06, gold, .01)
    box(tx-1.5, tx+1.5, -12, -3.55, .0, .04, red, .01)
    for k in range(3): box(tx-1.5, tx+1.5, -3.66+k*1.5, -2.1+k*1.5, (k+1)*.75, (k+1)*.75+.04, red, .01); box(tx-1.5, tx+1.5, -3.68+k*1.5, -3.6+k*1.5, k*.75, (k+1)*.75+.04, red, .01)
    z0 = 2.25
    def th():
        v = mat("#b01226", .7, bump=.15, nscale=5)
        box(-1.35, 1.35, -1.0, 1.0, .0, .9, gold, .1); box(-1.15, 1.15, -1.0, .8, .85, 1.2, v, .16); box(-1.35, 1.35, .75, 1.1, .8, 4.9, gold, .12); box(-1.05, 1.05, .6, .9, 1.4, 4.5, v, .14)
        for q in (-1, 1): box(q*1.35-.2, q*1.35+.2, -1.05, .9, 1.7, 2.0, gold, .1); cyl((q*1.35, -.9, .2), (q*1.35, -.9, 1.8), .16, gold); ball((q*1.35, -1.0, 1.95), .27, gold); cyl((q*1.35, .92, 0), (q*1.35, .92, 5.3), .19, gold); ball((q*1.35, .92, 5.5), .3, gold)
        lathe([(0, 1.5), (.9, 1.2), (1.35, 0)], gold).scale = (1, .22, .62)
        for i in range(5): a = pi*(i+.5)/5; ball((1.18*cos(a), .92, 4.95+.78*sin(a)+.1), .17, gold)
        ball((0, .72, 5.3), .24, mat("#d01030", .05, coat=1)); 
    g_ = group(new(th), (tx, 2.6, z0)); g_.scale = (1.2, 1.2, 1.2)
    for o in g_.children:
        if o.scale[2] == .62 or abs(o.scale[1]-.22) < .001: o.location = (0, .92, 4.85)
    for q in ([-15.5, -9.6, -2.6, 12.4] if N == "1" else [-14.5, -8.2, 8.2, 14.5] if N == "2" else [-6.5, 6.5]): lathe([(1.25, 0), (1.25, .5), (1.0, .7), (.86, 1), (.78, 15), (1.0, 15.4), (1.3, 16), (1.3, 17)], mb2, loc=(q, 6.8, 0)); [lathe([(rr, zz), (rr+.08, zz+.08), (rr, zz+.16)], gold, loc=(q, 6.8, 0)) for rr, zz in ((1.0, .72), (.84, 1.1))]
    curtain(tx-6.8, tx+6.8, 8.3, 0, 17, red)
    if N == "1": curtain(-14.5, -10.5, 8.5, 0, 17, red2)
    light("AREA", (-9, -10, 13), (tx, 2, 2), 1500, "#fff0dc", 9); light("SPOT", (tx+2, -9, 14), (tx, 2, 4), 4200, "#ffe2b0", .6, spot=34); light("AREA", (12, -6, 9), (tx, 2, 2), 500, "#ffd0c0", 8); light("AREA", (0, 0, 16), (0, 6, 2), 800, "#fff0dc", 26, 6)
    P = dict(seat=(tx, 1.2, z0+1.52), front=(tx, -5, 0)); st = [(-7.7, -2.2), (-5.2, -2.2), (-2.7, -2.2)] if N == "1" else [(-6.6, -5.2), (-7.7, -2.2), (7.8, -2.2)]; P.update({f"c{i}": (x, y, 0) for i, (x, y) in enumerate(st)}); P["tum"] = (3.4, -1.3, 1.5)
    if PH: camera((0, -16, 4.2), (0, 0, 8.0), 36)
    else: camera((0, -18.5, 5.2), (0, 0, 3.0), 31)
    EXPO = -.55
if name == "potT": # one crop per level: the same view, only the money changes
    from bpy_extras.object_utils import world_to_camera_view as wc
    S = bpy.context.scene; bpy.context.view_layer.update(); S.render.use_border = S.render.use_crop_to_border = True; S.render.use_persistent_data = True
    X0, X1, Y0, Y1 = 1170, 1730, 340, 960; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = X0/W, X1/W, 1-Y1/H, 1-Y0/H
    for L in range(13):
        for i, o in enumerate(PILE): o.hide_render = i >= round(len(PILE)*(L/12)**.92)
        render(f"{out}/tank{L}.png", W, H, scale, spp, EXPO)
    sys.exit()
if name == "potL": # the logo's pile of money, on nothing
    reset(); NOTE = None; bpy.context.scene.render.film_transparent = True; sky([(0, "#ffffff"), (1, "#ffffff")], .55); light("AREA", (-4, -7, 8), (0, 0, 1), 1300, "#fff0cc", 5); q = random.Random(4)
    for k, (cnt, y) in enumerate(((7, 0), (6, .1), (4, .15))):
        for i in range(cnt):
            for d in (0, .8): cash(((i-(cnt-1)/2)*1.42+q.uniform(-.06, .06), y+d, .13+k*.25), q.uniform(-.22, .22), 0, q.uniform(-.03, .03))
    camera((0, -14, 3.2), (0, 0, .35), 50); render(f"{out}/pile.png", 1240, 300, 100, 64, 0); sys.exit()
if name == "potN":
    reset(); NOTE = None; S = bpy.context.scene; S.render.film_transparent = True; sky([(0, "#ffffff"), (1, "#ffffff")], .9); light("AREA", (-3, -5, 6), (0, 0, 0), 500, "#fff3dc", 4); camera((0, -5, 0), (0, 0, 0), 60)
    for i, e in enumerate(((1.2, .2, .3), (.7, -.5, .9), (1.5, .4, -.7), (.3, .3, .2), (2.0, -.3, 1.4), (1.0, .8, -.2))): o = cash((0, 0, 0), e[2], e[0], e[1]); o.scale = (1, 1, .02); render(f"{out}/note{i}.png", 200, 160, 100, 48, 0); bpy.data.objects.remove(o)
    sys.exit()
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
