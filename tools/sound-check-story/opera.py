# The Phantom's Last Act: the real game's pictures. python opera.py <open|dark|shut|phone|candle> <scale%> <samples> <outdir>
# open = every box in use, dark = every box out, shut = every box empty with its curtains drawn. All the same view, so the game
# cuts one box at a time out of dark and shut (pack.py). Candles are unlit here: the game draws the flames.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
W, H = {"phone": (780, 1688), "candle": (200, 420)}.get(name, (2000, 1260)); reset(); P = {}; EXPO = 0; PH = False
cos, sin, pi = math.cos, math.sin, math.pi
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

def swag(x0, x1, y, z0, z1, m, f=2.2, a=.3):
    n = int((x1-x0)*18); k = 14; V = [(x0+(x1-x0)*i/n, y+a*sin(i/18*f*pi)*(.6+.4*(1-j/k)), z0+(z1-z0)*j/k) for j in range(k+1) for i in range(n+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(k) for i in range(n)]); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; link(bpy.data.objects.new("cu", me))
if name in ("open", "dark", "shut"):
    boo = False; sky([(0, "#2a0a14"), (1, "#14040c")], .5); red = mat("#a3122c", .8, noise=.15, nscale=2); cream = mat("#e8cfa0", .5, coat=.3); wall = mat("#5a1420", .75, noise=.2, nscale=1.5); flame = mat("#ffc25a", emit=26); wax = mat("#fff0d0", .5, emit=.3); blk = mat("#12060a", .9)
    # stage
    box(-6, 6, 7, 16, -1.6, -.5, mat("#6b3a1c", .3, coat=.7, noise=.3, nscale=2), .06); swag(-5.6, 5.6, 9.5, -.5, 9.6, red); box(-5.7, 5.7, 6.7, 7.1, -1.7, -.42, gold, .1)
    for i in range(11): x = -5+i; ball((x, 6.75, -.25), .2, mat("#ffd890", emit=9), (1, .8, 1), 16); lathe([(.26, 0), (.3, .22), (.2, .22), (.2, 0)], gold, 24, loc=(x, 6.65, -.45))
    for d in (-1, 1):
        cyl((d*5.7, 7.4, -1.6), (d*5.7, 7.4, 8.4), .42, gold); [torus((d*5.7, 7.4, z), .46, .12, gold) for z in (-.2, 1.2, 7.4, 8.3)]
    for k in range(5): swag(-5.8+k*2.32, -5.8+(k+1)*2.32, 7.6, 8.0-.5*(k % 2 == 0), 10.5, red, 3.2, .16)
    box(-6.4, 5.9, 7.0, 7.6, 8.4, 8.9, gold, .1)
    # stalls: rows of empty red seats
    sm = mat("#8e1226", .7)
    for r in range(5):
        for i in range(-8, 9): x = i*1.05+(r % 2)*.5; y = 4.6-r*2.1; box(x-.42, x+.42, y, y+.3, -2.4, -1.35, sm, .16); box(x-.46, x+.46, y-.02, y+.32, -1.42, -1.33, gold, .04)
    box(-30, 30, -20, 16, -2.9, -2.6, mat("#2a0a12", .9), 0)
    # beyond the edges of a 16:9 screen: long side curtains, the wall above and more seats
    for d in (-1, 1): swag(min(d*10.6, d*17), max(d*10.6, d*17), 1.2, -2.8, 13, red, 1.6, .35); box(min(d*4.9, d*18), max(d*4.9, d*18), 7.9, 8.2, -3, 14, wall, 0)
    box(-18, 18, 1.4, 1.9, 9.6, 14, wall, 0); box(-18, 18, 1.2, 1.5, 9.4, 9.75, gold, .1)
    # eight boxes, four a side
    spots = [(-8.5, -1.0, 3.6), (-6.95, 4.2, 4.2), (-8.5, -1.0, -.7), (-6.95, 4.2, -.4)]; spots += [(-x, y, z) for x, y, z in spots]; out_ = {5, 6, 2} if boo else set()
    lights_on = [3]*8 if name != "dark" else [0]*8; shut = name == "shut"
    for i, (x, y, z) in enumerate(spots):
        gone = lights_on[i] == 0; r = 1.35
        box(x-1.72, x+1.72, y+1.5, y+1.8, z-3, z+(4.6 if z < 2 else 5.4), wall, .02); box(x-1.25, x+1.25, y+1.35, y+1.55, z-.6, z+2.35, blk if gone else mat("#7a2a1a", .9), .3); [cyl((x+d*1.56, y+1.35, z-2.2), (x+d*1.56, y+1.35, z+2.9), .17, gold) for d in (-1, 1)]; box(x-1.74, x+1.74, y+1.0, y+1.6, z+2.75, z+3.05, gold, .08)
        for d in (-1, 1): swag(min(x+d*1.42, x+d*(.0 if shut else .75)), max(x+d*1.42, x+d*(.0 if shut else .75)), y+(.95 if shut else 1.2), z-.5, z+2.6, red if not gone else mat("#3a1420", .9), 4, .1)
        lathe([(0, -1.25), (.35, -1.2), (r*.9, -.7), (r, -.5), (r, .0), (r+.1, .05), (r+.1, .18), (r-.08, .18), (r-.08, -.5), (0, -.5)], cream if not gone else mat("#8a7c80", .7), 72, loc=(x, y+.9, z)); torus((x, y+.9, z+.12), r+.06, .075, gold); torus((x, y+.9, z-.48), r+.03, .06, gold)
        for k in range(7): a = pi+pi*(k+.5)/7; ball((x+(r+.02)*cos(a), y+.9+(r+.02)*sin(a), z-.22), .1, gold, n=14)
        for k in range(0 if shut else 3): # three candles on the rail
            a = -pi/2+(k-1)*.62; cx, cy = x+(r+.02)*cos(a), y+.9+(r+.02)*sin(a); lathe([(.17, 0), (.17, .04), (.07, .06), (0, .06)], gold, 20, loc=(cx, cy, z+.18)); h = .42; cyl((cx, cy, z+.2), (cx, cy, z+.2+h), .062, wax, n=16)
            P[f"c{i}{k}"] = (cx, cy, z+.2+h)
            if 0: ball((cx, cy, z+.2+h+.13), .1, flame, (1, 1, 1.9), 12)
            else: cyl((cx, cy, z+.2+h), (cx, cy, z+.26+h), .012, blk, n=6)
        light("POINT", (x, y-.6, z+1.6), (0, 0, 0), 12+22*lights_on[i] if not gone else 14, "#ffb868" if not gone else "#6fb0ff", .3); P[f"p{i}"] = (x, y+.25, z+.78); P[f"u{i}"] = (x, y+.25, z+1.78); P[f"b{i}"] = (x, y-.5, z-.35); P[f"l{i}"] = (x-1.72, y+1.2, z+3.05); P[f"r{i}"] = (x+1.72, y+1.0, z-1.3)
    # the chandelier
    cz = 8.6; C = mat("#e6f0ff", .02, coat=1, trans=.7); cyl((0, 4, cz+1.2), (0, 4, 14), .05, gold); lathe([(0, 1.5), (.3, 1.3), (.16, .7), (.42, .2), (.2, -.3), (0, -.5)], gold, 48, loc=(0, 4, cz))
    for r, z, n in ((2.7, 0, 16), (1.6, .75, 10)):
        torus((0, 4, cz+z), r, .07, gold)
        for i in range(n): a = 2*pi*i/n; x, y = r*cos(a), 4+r*sin(a); cyl((x, y, cz+z), (x, y, cz+z+.38), .05, wax, n=10); ball((x, y, cz+z+.5), .085, flame, (1, 1, 1.8), 10); [ball((x, y, cz+z-.18-.2*k), .085-.012*k, C, n=10) for k in range(3)]; cable([(x, y, cz+z), (x*.5, 4+(y-4)*.5, cz+z-.35), (0, 4, cz+z+.1)], .035, gold); [ball((x*(1-t*.0), y, cz+z), .001, C, n=4) for t in ()]
    light("POINT", (0, 3.4, cz-.4), (0, 0, 0), 1000 if not boo else 520, "#ffcf8a", .8); light("AREA", (0, -3, 9), (0, 9, 3), 700 if not boo else 420, "#ffd0a0", 6); light("SPOT", (0, -6, 11), (0, 9, 2), 1200 if not boo else 700, "#ffe0c0", .6, spot=38, blend=.6); light("AREA", (0, -14, 7), (0, 2, 2), 1100 if not boo else 800, "#ffc8a8" if not boo else "#9a9aff", 14, 5); P["ph"] = (0, 6.5, -.4)
    if 0: [smoke((x, 5, -1.0), (4.6, 3, 1.1), .7, "#a8c0ff", 1.2, i) for i, x in enumerate((-5, 0, 5))]
    camera((0, -19, 4.6), (0, 0, 2.95), 32*1600/2000)


if name == "phone": # one box's rail, with the stage curtain behind it
    red = mat("#8e1028", .8, noise=.15, nscale=2); cream = mat("#e8cfa0", .5, coat=.3); sky([(0, "#2a0a14"), (1, "#14040c")], .5); swag(-6, 6, 4, -8, 14, red, 1.8, .4)
    for k in range(5): swag(-5+k*2, -3+k*2, 2.6, 9.4-.5*(k % 2 == 0), 13, red, 2.6, .2)
    box(-6, 6, 2.2, 2.7, 9.9, 10.3, gold, .1); lathe([(4.6, -8), (4.6, -1.5), (4.75, -1.4), (4.75, -1.1), (4.5, -1.1), (4.5, -8)], cream, 128, loc=(0, 1.8, 0)); torus((0, 1.8, -1.2), 4.72, .13, gold); torus((0, 1.8, -2.3), 4.66, .08, gold)
    for k in range(13): a = pi+pi*(k+.5)/13; ball((4.62*cos(a), 1.8+4.62*sin(a), -1.78), .17, gold, n=20)
    light("AREA", (0, -10, 9), (0, 2, 3), 900, "#ffd0a0", 6); light("POINT", (0, -5, 1), (0, 0, 0), 260, "#ffb868", .6); camera((0, -17, 4.4), (0, 0, 3.7), 38)
if name == "candle":
    sky([(0, "#4a2a1a"), (1, "#c8a070")], .6); lathe([(0, .0), (.62, .0), (.72, .14), (.66, .16), (.55, .08), (0, .08)], gold, 64); lathe([(.3, .06), (.27, .3), (.33, .34), (.33, .42), (0, .42)], gold, 48)
    lathe([(.24, .4), (.24, 2.3), (.2, 2.36), (0, 2.3)], mat("#fff0d0", .5, emit=.12), 48); cable([(0, 0, 2.3), (.01, 0, 2.42), (.03, 0, 2.5)], .025, dark)
    for a, l in ((-1.9, .9), (-1.2, .5), (-2.5, .4)): cyl((.23*cos(a), .23*sin(a), 2.28), (.24*cos(a), .24*sin(a), 2.28-l), .045, mat("#fff0d0", .5, emit=.12), .06); ball((.24*cos(a), .24*sin(a), 2.28-l), .06, mat("#fff0d0", .5, emit=.12))
    light("AREA", (-3, -5, 4), (0, 0, 1), 260, "#ffe0b0", 2); light("AREA", (3, -3, 2), (0, 0, 1), 90, "#ffb070", 2); camera((0, -12, 2.4), (0, 0, 1.32), 100); bpy.context.scene.render.film_transparent = True
render(f"{out}/{name}.png", W, H, scale, spp, EXPO, pts=P)
