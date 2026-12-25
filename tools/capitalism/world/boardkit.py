# What the board pictures share: camera, dice, sign, island, cars and chairs.
from models import *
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
def slab(x0, x1, y0, y1, r, z0, z1, m, wob=0, seed=1):
    q = random.Random(seed); v = []; n = 64
    for z in (z0, z1):
        q.seed(seed)
        for i in range(n): a = i*TAU/n; c, s = math.cos(a), math.sin(a); e = .28; w = 1+wob*(math.sin(a*5+1)*.5+math.sin(a*9)*.3); v.append(((x0+x1)/2+(x1-x0)/2*math.copysign(abs(c)**e, c)*w, (y0+y1)/2+(y1-y0)/2*math.copysign(abs(s)**e, s)*w, z))
    me = bpy.data.meshes.new("i"); me.from_pydata(v, [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); me.materials.append(m); return link(bpy.data.objects.new("i", me))
def car(x, y, c, r=0, z=-.012):
    def f(): m = M(c, .15, coat=1); box(-.17, .17, -.075, .075, .03, .1, m, .025); box(-.09, .08, -.065, .065, .1, .155, M("#1a2430", .08, coat=1), .025); [cyl((a, b-.012, .035), (a, b+.012, .035), .035, M("#111", .6), n=14) for a in (-.1, .1) for b in (-.07, .07)]
    group(new(f), (x, y, z), (0, 0, r))
def chair(x, y, r, tall=1, tilt=0):
    lea = M("#7a1420", .4, coat=.4); g = G()
    group(new(lambda: (extr([(-.95, 0), (.95, 0), (1.0, 2.2*tall), (.8, 2.75*tall), (0, 2.95*tall), (-.8, 2.75*tall), (-1.0, 2.2*tall)], 0, .28, lea if tall == 1 else M("#15151a", .3, coat=.6), .1), [ball((a*.42, -.01, .7+b*.55), .045, g, (1, .5, 1), 12) for a in (-1.2, 0, 1.2) for b in range(3)], tube([(-1.0, 0, 2.2*tall), (-.8, 0, 2.78*tall), (0, 0, 3.0*tall), (.8, 0, 2.78*tall), (1.0, 0, 2.2*tall)], .05, g))), (x, y, -.55), (tilt, 0, r))
def rrect(x, y, r, z0, z1, m, b=0):
    v = []; k = 12
    for z in (z0, z1):
        for cx, cy, a0 in ((x-r, y-r, 0), (-x+r, y-r, 1), (-x+r, -y+r, 2), (x-r, -y+r, 3)):
            for j in range(k+1): a = (a0+j/k)*math.pi/2; v.append((cx+r*math.cos(a), cy+r*math.sin(a), z))
    n = 4*(k+1); me = bpy.data.meshes.new("r"); me.from_pydata(v, [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); me.materials.append(m); o = link(bpy.data.objects.new("r", me)); return bev(o, b) if b else o
