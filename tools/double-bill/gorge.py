# Double Bill's gorge: python gorge.py <layer> <scale%> <samples> <outdir>   (Blender from `pip install bpy`; build.sh makes them all)
# Layers, all from one camera so they stack: whole (both bridges up), broken (both middles gone, planks in the river), midl / midr (just the
# middle of one bridge, cut out, for the fall), temple (cut out, so the game can bring it closer), phone (the upright view, everything in it).
# Small cut-outs: sign (a hanging board, 760 x 400), bucket and kernel (popcorn, 400 x 400).
# TV layers are 2000 x 1260: the 1600 x 900 stage plus 200 each side and 180 above and below.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../one-take-story"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
PH = name == "phone"; reset(); cos, sin, pi = math.cos, math.sin, math.pi; P = {}
BW, WD = (5.1, 2.35) if not PH else (2.75, 2.2)        # each bridge's middle, and half its width
Y0, Y1, N, GAP = -7.5, 21, 44, (.2, .72)               # near end, far end, planks, and the part that falls
zf = lambda t: .1-4.8*t*(1-t)
def mesh(v, f, ms, idx=None, smooth=False):
    me = bpy.data.meshes.new("m"); me.from_pydata(v, [], f); [me.materials.append(m) for m in ms]
    for i, p in enumerate(me.polygons): p.use_smooth = smooth; p.material_index = idx[i] if idx else 0
    return me
def put(me, loc, rot=(0, 0, 0), s=1): o = link(bpy.data.objects.new("d", me)); o.location = loc; o.rotation_euler = rot; o.scale = s if hasattr(s, "__len__") else (s, s, s); return o
def cable(pts, r, m):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(q, "co", (*p, 1)) for q, p in zip(s.points, pts)]; c.materials.append(m); return link(bpy.data.objects.new("c", c))

# ---------- the jungle ----------
def leafball(q, ms, n=620):
    """a round bush of real leaves, one unit across the radius"""
    v, f, ix = [], [], []
    for _ in range(n):
        d = Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1)+.15)).normalized(); p = d*q.uniform(.78, 1.04); t = d.cross(Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1)))).normalized(); t = (t+d*q.uniform(.1, .6)-Vector((0, 0, .35))).normalized(); s = t.cross(d).normalized(); L, w = q.uniform(.24, .4), q.uniform(.07, .12); k = len(v)
        v += [p, p+t*L*.45+s*w, p+t*L-d*.05, p+t*L*.45-s*w, p+t*L*.5+d*.03]; f += [(k, k+1, k+4), (k+1, k+2, k+4), (k+2, k+3, k+4), (k+3, k, k+4)]; ix += [q.randrange(len(ms))]*4
    return mesh(v, f, ms, ix)
def frond(q, m):
    v, f = [], []; n = 26
    sp = lambda t: Vector((t*2.7, 0, .75*t-1.75*t*t))
    for i in range(1, n):
        t = i/n; a = sp(t); L = 1.0*sin(pi*min(1, t*1.02+.1))**.7+.08
        for d in (-1, 1): k = len(v); e = a+Vector((L*.55, d*L*.8, -.38*L)); w = Vector((.055, 0, 0)); v += [a-w, a+w, e]; f.append((k, k+1, k+2))
    for i in range(n): a, b = sp(i/n), sp((i+1)/n); k = len(v); w = Vector((0, .035*(1-i/n)+.01, 0)); v += [a-w, a+w, b+w, b-w]; f.append((k, k+1, k+2, k+3))
    return mesh(v, f, [m])
def jungle():
    q = random.Random(3); gs = [[mat(c, .55, noise=.25, nscale=3) for c in s] for s in (("#46a04e", "#3a8c42", "#62b85a"), ("#62b85a", "#86c94f", "#46a04e"), ("#338248", "#3f9650", "#54ab56"))]
    B = [leafball(q, gs[i % 3]) for i in range(6)]; core = mesh(*(lambda b: ([tuple(p.co) for p in b.vertices], [tuple(p.vertices) for p in b.polygons]))(ball((0, 0, -300), .82, mat("#173f22", .9), n=16).data), [mat("#173f22", .9)])
    def bush(x, y, z, r): a = q.uniform(0, 6); put(B[q.randrange(6)], (x, y, z), (0, 0, a), (r, r, r*.85)); put(core, (x, y, z), (0, 0, a), (r, r, r*.85))
    for i in range(130):
        d = -1 if i % 2 else 1; y = R.uniform(-5, 34); x = d*R.uniform(11.4, 20) if y < 22 else d*R.uniform(8.5, 23); z = R.uniform(2.8, 5.2) if y < 22 else R.uniform(.5, 4.8); bush(x, y, z, R.uniform(.9, 1.8))
    for i in range(26): d = -1 if i % 2 else 1; bush(d*R.uniform(9.6, 11), R.uniform(2, 21), R.uniform(-2.5, 1.2), R.uniform(.35, .7))     # tufts on the canyon walls
    F = [frond(q, g[0]) for g in gs]; tr = mat("#8a6238", .9, noise=.4, nscale=6, bump=.4)
    for i in range(9):
        d = -1 if i % 2 else 1; x, y = d*(10.8+R.uniform(0, 3)), 3+i*2.7; h = 6.4+R.uniform(0, 1.6); cable([(x-d*.9*t*t, y, 1+(h-1)*t) for t in [k/8 for k in range(9)]], .17, tr); top = (x-d*.9, y, h)
        for k in range(13): put(F[k % 3], top, (R.uniform(-.2, .2), R.uniform(-.35, .3), k*2*pi/13+R.uniform(-.15, .15)), R.uniform(.85, 1.1))
        for k in range(4): ball((top[0]+cos(k*1.6)*.22, y+sin(k*1.6)*.22-.1, h-.2), .17, mat("#5a3a1c", .6), n=12)

# ---------- the canyon and the river ----------
def canyon():
    rk = mat("#a8683c", .9, noise=.45, nscale=.7, c2="#c98a54", bump=.5)
    box(-60, 60, -24, 70, -9.4, -9, mat("#1f8a80", .08, coat=1, bump=.5, nscale=.7), 0)
    for i in range(28): d = -1 if i % 2 else 1; rock((d*(12.6+R.uniform(0, 2)), -9+i*1.35, R.uniform(-5, -1)), (3.4, 3, 6.5), rk, sub=5, k=.7)
    for i in range(17): rock((-20+i*2.5, 23+R.uniform(-1, 1), -4.6), (2.6, 3, 5.4), rk, sub=5, k=.6)
    for i in range(16): d = -1 if i % 2 else 1; s = R.uniform(.3, .8); rock((d*R.uniform(8, 9.6), R.uniform(-2, 19), -9), (s, s, s*.7), rk, sub=4, k=.3)

# ---------- the temple, with the Golden Popcorn on top ----------
def popcorn(loc, n_puffs=85):
    q = random.Random(5); X, Y, Z = loc; red, cream, gold = mat("#d3202c", .35, coat=.6), mat("#fff2d4", .4, coat=.6), mat("#ffbe3a", .28, .75, emit=.12); n = 80; r0, r1, h = .95, 1.4, 2.1
    v = [(X+r*cos(2*pi*i/n), Y+r*sin(2*pi*i/n), z+(.1*abs(sin(10*pi*i/n)) if z > Z else 0)) for r, z in ((r0, Z), (r1, Z+h)) for i in range(n)]; link(bpy.data.objects.new("b", mesh(v, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], [red, cream], [(i//4) % 2 for i in range(n)])))
    for _ in range(n_puffs): a, t = q.uniform(0, 2*pi), math.sqrt(q.random()); puff(q, Vector((X+cos(a)*t*1.32, Y+sin(a)*t*1.32, Z+h-.05+1.0*(1-t*t)+q.uniform(-.1, .1))), gold)
def puff(q, c, m, s=1):
    """one popped corn: a little cloud of four puffs"""
    for _ in range(4): ball(c+Vector((q.uniform(-.15, .15), q.uniform(-.15, .15), q.uniform(-.1, .15)))*s, q.uniform(.12, .19)*s, m, n=10 if s == 1 else 32)
def temple():
    st = mat("#d8bf8a", .9, noise=.4, nscale=1.5, bump=.4); mo = mat("#7f9a4a", .95, noise=.5, nscale=2); Y = 27; q = random.Random(5)
    for k, w in enumerate((7.6, 6.2, 4.9, 3.7)): box(-w, w, Y+k*1.2, Y+14, .2+k*.95, 1.2+k*.95, st, .12); [box(x, x+q.uniform(.5, 1.4), Y+k*1.2-.03, Y+k*1.2+.4, 1.14+k*.95, 1.24+k*.95, mo, .04) for x in (q.uniform(-w, w-1.4) for _ in range(3))]
    box(-2.6, 2.6, Y+5, Y+10, 4.0, 6.0, st, .1); box(-3.1, 3.1, Y+4.6, Y+10, 6.0, 6.5, st, .1); box(-1.0, 1.0, Y+4.8, Y+5.1, 4.0, 5.7, mat("#ffcf5a", emit=5), .02)
    for d in (-1, 1): box(d*1.75-.28, d*1.75+.28, Y+4.6, Y+5.2, 4.0, 6.0, st, .06)
    for k in range(18): box(-1.5, 1.5, Y-.5+k*.32, Y+k*.32, .2, .3+k*.215, st, .02)
    popcorn((0, Y+6, 6.5))
    P["pop"] = (0, Y+5, 8.6); P["door"] = (0, Y+4.8, 4.8)

# ---------- the bridges ----------
wd = [mat(c, .85, noise=.4, nscale=4) for c in ("#a8743c", "#966430", "#b98448")]; rp = mat("#d8b878", .9)
def bridge(x, part):
    """part: whole, broken (the ends, with the middle gone) or mid (only the middle)"""
    q = random.Random(11 if x < 0 else 12); w = WD; g0, g1 = GAP; inside = lambda t: g0 < t < g1
    for i in range(N):
        t = i/(N-1); y = Y0+(Y1-Y0)*t; rot = (0, q.uniform(-.03, .03), q.uniform(-.04, .04)); ex = q.uniform(-.1, .1)
        if part == "whole" or inside(t) == (part == "mid"): box(x-w+ex, x+w+ex, y-.24, y+.24, zf(t)-.06, zf(t)+.06, wd[i % 3], .03, rot=rot)
    a, b = math.ceil(g0*40), math.floor(g1*40)
    for d in (-1, 1):
        for h in (0, 1.2):
            M = [(x+d*w, Y0+(Y1-Y0)*i/40, zf(i/40)+h) for i in range(41)]
            if part == "whole": cable(M, .055, rp)
            elif part == "mid": cable(M[a-1:b+2], .055, rp)
            else: e, u = M[a-1], M[b+1]; cable(M[:a]+[(e[0]-d*.2, e[1]+.25, e[2]-1.7), (e[0]-d*.5, e[1]+.2, e[2]-3.6-h)], .055, rp); cable([(u[0]-d*.1, u[1]-.2, u[2]-4-h), (u[0], u[1]-.1, u[2]-1.5)]+M[b+1:], .055, rp)
        for i in range(0, 41, 2):
            if part == "whole" or inside(i/40) == (part == "mid"): y = Y0+(Y1-Y0)*i/40; cable([(x+d*w, y, zf(i/40)), (x+d*w, y, zf(i/40)+1.2)], .035, rp)
        if part != "mid": box(x+d*(w+.25)-.2, x+d*(w+.25)+.2, Y0-.2, Y0+.2, -1.5, 2.3, wd[0], .06); box(x+d*(w+.1)-.15, x+d*(w+.1)+.15, Y1-.2, Y1+.2, -1, 2.2, wd[0], .05)
    if part == "broken": # planks: some hang on the ropes, most float
        for i in range(13): o = box(0, .4, 0, q.uniform(1.6, 3.6), 0, .12, wd[i % 3], .03, rot=(q.uniform(-.08, .08), q.uniform(-.1, .1), q.uniform(0, 3))); o.location = (x+q.uniform(-3.4, 3.4), q.uniform(-1, 15), -8.93)
        for i in range(4): o = box(0, .4, 0, 3, 0, .12, wd[i % 3], .03, rot=(q.uniform(.6, 1.3), q.uniform(-.6, .6), q.uniform(-.5, .5))); o.location = (x+q.uniform(-1.8, 1.8), q.uniform(13.2, 13.6), q.uniform(-3.4, -2))

if name in ("whole", "broken", "phone"): canyon(); jungle(); [bridge(s*BW, "broken" if name == "broken" else "whole") for s in (-1, 1)]
if name in ("midl", "midr"): bridge(BW*(-1 if name == "midl" else 1), "mid")
if name in ("temple", "phone"): temple()
if name == "bucket": popcorn((0, 0, 0))
if name == "kernel":
    q = random.Random(8); g = mat("#ffbe3a", .28, .6, emit=.15); w = mat("#ffe7a8", .35, .2, emit=.1)
    for i, c in enumerate(((-.5, 0, .1), (.45, .1, .25), (0, -.1, .75), (.05, .1, -.45), (-.1, -.5, .2), (.35, -.4, -.15))): ball(c, .5+q.uniform(-.06, .08), g if i % 3 else w)
if name == "sign":
    for i, (z, dx, tilt) in enumerate(((-.585, .05, -.006), (0, -.04, .005), (.585, .03, -.004))): box(-1.9+dx, 1.9+dx, -.08, .08, z-.29, z+.29, wd[(i+1) % 3], .05, rot=(0, tilt, 0))
    for d in (-1, 1): box(d*1.45-.13, d*1.45+.13, .08, .2, -.95, .95, wd[1], .03); cable([(d*1.45, -.12, .75), (d*1.42, -.1, 1.25), (d*1.3, 0, 1.9)], .055, rp); torus((d*1.45, -.12, .75), .1, .05, rp, (pi/2, 0, 0)); [ball((d*1.45, -.1, z), .05, mat("#3a2a1a", .4, .8), n=12) for z in (-.62, 0)]
for s, x in (("l", -BW), ("r", BW)):
    k = 0
    for y in (-1.6, 2.9, 7.5, 12.0):
        for d in (-1.12, 1.12): z = zf((y-Y0)/(Y1-Y0))+.06; P[f"{s}{k}"] = (x+d, y, z); P[f"{s}{k}u"] = (x+d+1, y, z); k += 1
    P[s+"in"] = (x, -7.4, .1); P[s+"far"] = (x, 20.5, 0)
SMALL = {"bucket": (400, 400, 1.75, 4.4), "kernel": (400, 400, .1, 2.6), "sign": (760, 400, .2, 4.1)}.get(name)
light("SUN", (-7, -8, 11), (0, 0, 0), 3.6, "#ffe2b0", 2); light("AREA", (0, -14, 9), (0, 5, 0), 900, "#fff0dc", 16)
sky([(0, "#ffc870"), (.07, "#ffa65a"), (.2, "#4fb8c0"), (1, "#1f7fa8")], .9)
bpy.context.scene.render.film_transparent = not PH
if SMALL: W, H, z, wide = SMALL; o = camera((0, -20, z+(3 if name == "bucket" else .6)), (0, 0, z), 50); o.data.type = "ORTHO"; o.data.ortho_scale = wide
elif PH: camera((0, -17, 6.4), (0, 0, 2.2), 36); W, H = 780, 1688
else: camera((0, -18, 8.2), (0, 3, 1.9), 22.4); W, H = 2000, 1260
render(f"{out}/{name}.png", W, H, scale, spp, 0, pts=P)
