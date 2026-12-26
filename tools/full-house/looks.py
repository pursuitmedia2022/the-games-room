# python looks.py <studio|revue|jukebox> <scale%> <samples> <outdir> [whole]   (whole = before the wrecking ball)
# Three 1960s versions of Full House's hall, to match its theme song "One Number Away" (Kevin 2026-12-25). Same stage, table and hole in the wall as hall.py.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../trivia-stories"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
reset(); sin, cos, pi = math.sin, math.cos, math.pi; whole = "whole" in sys.argv; HX, HZ, HR = 7.1, 5.0, -9 if whole else 2.0
gold = mat("#e0a63c", .24, 1); chrome = mat("#dfe6ee", .12, 1); bulb = mat("#ffe6b0", emit=9)
L = dict(
  studio=dict(sky="#2a1030", pal=["#ff6a1a", "#fff1dc", "#ff2f7d", "#ffc21a"], floor=("#fff3e2", .22), table=("#ff5a14", "#fff1dc"), rubble="#ff6a1a", mortar="#7a2a20"),
  revue=dict(sky="#04242c", pal=["#0f7f86", "#0c6d76", "#13909a", "#0f7880"], floor=("#3a0f3c", .18), table=("#17121f", "#e0a63c"), rubble="#0f7f86", mortar="#04343a"),
  jukebox=dict(sky="#1b2a5a", pal=["#ff6f9f", "#ff82ad", "#f9608f", "#ff78a6"], floor=("#ffffff", .15), table=("#19b8b4", "#dfe6ee"), rubble="#ff6f9f", mortar="#a02a58"))[name]
br = [mat(c, .7, noise=.12, nscale=3) for c in L["pal"]]
def dup(o, loc, rot=(0, 0, 0), s=1, bevel=True):
    k = link(bpy.data.objects.new("d", o.data)); k.location = loc; k.rotation_euler = rot; k.scale = (s, s, s)
    if bevel: k.modifiers.new("b", "BEVEL").width = .03
    return k
b0 = [box(-.5, .5, -.25, .25, -.21, .21, m, .03) for m in br]; [setattr(b, "location", (0, 60, -90)) for b in b0]
mortar = box(-.53, .53, -.05, .05, -.235, .235, mat(L["mortar"], .95), 0); mortar.location = (0, 60, -90)
sky([(0, "#3a4f9a"), (.3, "#16204f"), (1, "#080c26")], .8)
gone = lambda x, z, pad=0: math.hypot(x-HX, z-HZ) < HR+pad
# the wall, with whatever is painted on it
def paint(x, z):
    if name == "studio": return int(math.hypot(x+.75, (z-4.6))/1.75) % 4
    return random.Random(int(x*31+z*977)).randrange(4)
for k in range(34):
    for i in range(-24, 25):
        rr = random.Random(k*100+i); j, dy, a, b = rr.uniform(-.35, .35), rr.uniform(0, .35), rr.uniform(-.12, .12), rr.uniform(-.1, .1); x, z = i*1.04+(k % 2)*.52, -.8+k*.45
        d = math.hypot(x-HX, (z-HZ)*1.05)+j-HR; near = d < .8
        if d < 0: continue
        if not near: dup(mortar, (x, 9.2, z), bevel=False)
        dup(b0[paint(x, z)], (x, 9-(dy if near else 0), z), (0, a, b) if near else (0, 0, 0))
# the night outside
ball((11, 66, 15.5), 3.4, mat("#fff4d8", emit=3)); [box(x-w, x+w, 40, 42, -4, h, mat("#141a3a", .9), 0) for x, w, h in ((6, 2.4, 9), (12, 3, 5), (17, 2, 11), (24, 4, 7))]
for x, w, h in ((6, 2.4, 9), (17, 2, 11)): [box(x-w+.4+(q % 3)*w*.62, x-w+.8+(q % 3)*w*.62, 39.8, 39.95, h-1.3-(q//3)*1.5, h-.7-(q//3)*1.5, mat("#ffd58a", emit=2.2), 0) for q in (0, 1, 3, 5, 6)]
q = random.Random(8)
for i in range(0 if whole else 38): a = q.uniform(0, 2*pi); r = q.uniform(0, 2.8); dup(b0[q.randrange(4)], (6.8+r*cos(a)*1.15, 6.2+r*sin(a)*.45, -.8+max(0, .78-r*.35)*q.random()), (q.uniform(0, 3), q.uniform(0, 3), q.uniform(0, 3)))
def bulbs(pts, r=.12, dead=.12):
    lit, off = ball((0, 0, -500), r, bulb, n=12), ball((0, 0, -500), r, mat("#6a5a60", .3), n=12)
    for p in pts: dup(off if q.random() < dead else lit, p, bevel=False)
def podium(x, y, r, side, top, h=.55, z=-1.0):
    cyl((x, y, z), (x, y, z+h), r, side, n=96, b=.05); cyl((x, y, z+h), (x, y, z+h+.06), r*.96, top, n=96, b=.02); n = int(r*9); bulbs([(x+r*1.01*cos(t*2*pi/n), y+r*1.01*sin(t*2*pi/n), z+h*.5) for t in range(n) if sin(t*2*pi/n) < .2], .09)
def tube(pts, r, m, res=10):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(a, "co", (*p, 1)) for a, p in zip(s.points, pts)]; s.use_smooth = True; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def folds(x0, x1, y, z0, z1, m, n=14, d=.3):
    k = int((x1-x0)*n); V = [(x0+(x1-x0)*i/k, y+d*sin(i/14*2.2*pi), z) for z in (z0, z1) for i in range(k+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(i, i+1, k+2+i, k+1+i) for i in range(k)]); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; return link(bpy.data.objects.new("cu", me))
def record(x, y, z, r, label, rot):
    cyl((0, 0, 0), (0, 0, .08), .1, chrome).location.z = -400
    g = new(lambda: [cyl((0, 0, -.05), (0, 0, .05), r, mat("#15131a", .22, coat=1), n=96, b=.02), cyl((0, 0, -.07), (0, 0, .07), r*.36, mat(label, .4, coat=.5), n=64, b=.01), cyl((0, 0, -.09), (0, 0, .09), r*.05, chrome, n=24)] + [torus((0, 0, .05), r*f, .012, mat("#3a3644", .25), ) for f in (.5, .62, .74, .86, .95)]); return group(g, (x, y, z), rot)

box(-40, 40, -25, 9, -1.4, -1.0, mat(L["floor"][0], L["floor"][1], coat=.8), 0)
if name == "studio":
    # a pop show set: rings on the wall, spots on the floor, discs on wires, studio lamps and a camera
    for i, (x, y, r, c) in enumerate(((-11, 3.5, 2.6, "#ff2f7d"), (-3.4, 6.2, 2.2, "#ffc21a"), (3.2, 2.2, 2.0, "#ff6a1a"), (11.5, 3.0, 2.6, "#ff2f7d"), (-6.4, 0, 1.4, "#ff6a1a"), (7.4, .6, 1.3, "#ffc21a"))): cyl((x, y, -1.02), (x, y, -.985), r, mat(c, .2, coat=.8), n=96); cyl((x, y, -1.02), (x, y, -.975), r*.55, mat("#fff3e2", .2, coat=.8), n=96)
    podium(-9.8, 4.4, 2.7, mat("#ff2f7d", .25, coat=.8), mat("#fff3e2", .3, coat=.6), 1.15)
    for x, z, r, c in ((-13.6, 8.2, 1.25, "#ffc21a"), (-10.6, 6.0, 1.0, "#ff2f7d"), (-10.8, 9.4, .7, "#fff1dc"), (12.6, 8.0, 1.25, "#ff6a1a"), (13.8, 4.6, 1.0, "#ff2f7d"), (11.4, 5.6, .7, "#fff1dc")): cyl((x, 7.3, z), (x, 7.0, z), r, mat(c, .25, coat=.8), n=96, b=.05); cyl((x, 7.02, z), (x, 6.94, z), r*.5, mat("#fff1dc" if c != "#fff1dc" else "#ff6a1a", .25, coat=.8), n=64, b=.02); cyl((x, 7.15, z+r), (x, 7.15, 16), .02, chrome)
    for z in (10.55, 11.2): cyl((-20, 5, z), (20, 5, z), .08, chrome)
    for i in range(40): cyl((-20+i, 5, 10.55), (-19.5+i, 5, 11.2), .04, chrome); cyl((-19.5+i, 5, 11.2), (-19+i, 5, 10.55), .04, chrome)
    ink = mat("#26222e", .4, coat=.5)
    for x in (-12, -7.4, -2.6, 2.6, 7.4, 12): cyl((x, 5, 10.3), (x*.94, 4.3, 9.5), .42, ink, .5, b=.04); ball((x*.937, 4.28, 9.47), .4, mat("#fff0cc", emit=12), s=(1, 1, .5))
    g = new(lambda: (box(-.75, .75, -.5, .9, 0, 1.15, mat("#dfe3ea", .35, coat=.6), .12), box(-.76, .76, -.3, .7, .38, .62, mat("#ff5a14", .35), .02), cyl((0, .8, .6), (0, 1.5, .6), .3, ink, n=48, b=.03), cyl((0, 1.5, .6), (0, 1.62, .6), .38, ink, n=48, b=.03), cyl((-.34, .1, 1.55), (.34, .1, 1.55), .5, ink, n=48, b=.05), cyl((0, 0, 0), (0, 0, -2.6), .1, chrome), ball((.45, -.46, .9), .1, mat("#ff2020", emit=10), n=16))); group(g, (12.6, 1.6, 2.2), (0, 0, 1.05))
elif name == "revue":
    # the soul revue: gold tinsel, an arch of bulbs, a stepped stage and bandstands with stars
    tin = mat("#f2b63a", .22, 1); folds(-20, -8.6, 7.7, -1, 16, tin, 40, .22); folds(10.2, 20, 7.7, -1, 16, tin, 40, .22)
    vel = mat("#8c1048", .8); folds(-20, -12.6, 7.0, -1, 16, vel); folds(13.2, 20, 7.0, -1, 16, vel)
    for r in (7.9, 6.9):
        P = [(-.55-r, z*.3-.9) for z in range(12)]+[(-.55-r*cos(pi*t/140), 2.7+r*.86*sin(pi*t/140)) for t in range(141)]+[(-.55+r, 2.6-z*.3) for z in range(12)]; run = []
        for p in P+[None]:
            if p and not gone(*p, .15): run.append((p[0], 8.2, p[1]))
            elif len(run) > 1: tube(run, .16, gold); bulbs([(a, 7.98, b) for a, _, b in run[::4]], .13); run = []
            else: run = []
    for i, (r, h) in enumerate(((7.2, .35), (5.6, .7), (4.0, 1.05))): cyl((-.75, 8.4, -1), (-.75, 8.4, -1+h), r, mat(("#d61f6e", "#f2b63a", "#d61f6e")[i], .22, coat=.8), n=128, b=.04); n = int(r*7); bulbs([(-.75+r*1.01*cos(t*2*pi/n), 8.4+r*1.01*sin(t*2*pi/n), -1+h-.17) for t in range(n) if sin(t*2*pi/n) < 0], .08, .05)
    podium(-10.2, 3.6, 2.6, mat("#d61f6e", .22, coat=.8), mat("#17121f", .2, coat=.8), 1.15)
    def star(x, y, z, r, m):
        V = [(r*(1 if t % 2 == 0 else .42)*sin(t*pi/5), dy, r*(1 if t % 2 == 0 else .42)*cos(t*pi/5)) for dy in (0, .12) for t in range(10)]; me = bpy.data.meshes.new("s"); me.from_pydata(V, [], [tuple(range(10)), tuple(range(19, 9, -1))]+[(i, 10+i, 10+(i+1) % 10, (i+1) % 10) for i in range(10)]); me.materials.append(m); o = link(bpy.data.objects.new("s", me)); o.location = (x, y, z)
    for x in (10.6, 13.0): box(x-1.0, x+1.0, 3.6, 4.1, -1, 1.5, mat("#fff1dc", .3, coat=.6), .12); box(x-.86, x+.86, 3.5, 3.7, -.8, 1.3, mat("#0f7f86", .3, coat=.6), .08); star(x, 3.38, .3, .72, gold)
    m = mat("#e8eef6", .05, 1); o = ball((-12.6, 4.4, 8.6), 1.35, m, n=40); [o.data.materials.append(k) for k in (mat("#ffffff", .1, .6, emit=.9), mat("#ff9ac8", .1, .8, emit=.35), mat("#7ec4d0", .1, .9, emit=.2))]; o.data.polygons.foreach_set("material_index", [q.choice((0, 0, 1, 2, 3)) for _ in o.data.polygons]); o.data.polygons.foreach_set("use_smooth", [False]*len(o.data.polygons)); cyl((-12.6, 4.4, 9.9), (-12.6, 4.4, 16), .05, chrome)
else:
    # inside the jukebox: arches of glowing glass, records and a checkered floor
    blk = mat("#17141c", .15, coat=.8); [box(x, x+1.6, y, y+1.6, -1.02, -.985, blk, 0) for i in range(-14, 14) for j in range(-10, 7) for x, y in [(i*1.6, j*1.6-2)] if (i+j) % 2]
    def arch(r, th, m, y):
        run = []; P = [(-.85-r, z*.3-1) for z in range(0, 16)]+[(-.85-r*cos(pi*t/90), 3.6+r*.82*sin(pi*t/90)) for t in range(91)]+[(-.85+r, 3.5-z*.3) for z in range(0, 16)]
        for p in P+[None]:
            if p and not gone(*p, .12): run.append((p[0], y, p[1]))
            else:
                if len(run) > 1: tube(run, th, m)
                run = []
    arch(8.75, .3, chrome, 8.3); arch(8.0, .36, mat("#f0140c", .15, emit=.75, coat=1), 8.2); arch(7.2, .3, chrome, 8.3); arch(6.5, .34, mat("#ff9800", .15, emit=.8, coat=1), 8.2); arch(5.8, .28, chrome, 8.3); arch(5.2, .3, mat("#00b4a8", .15, emit=.55, coat=1), 8.2)
    for x, z, r, c in ((-13.2, 7.6, 1.9, "#ffc21a"), (-11.8, 3.6, 1.35, "#ff2f7d"), (13.0, 8.2, 1.7, "#19b8b4"), (12.6, 4.4, 1.3, "#ffc21a")): record(x, 8.4, z, r, c, (pi/2, 0, 0))
    record(-9.9, 3.8, .12, 2.9, "#ff2f7d", (0, 0, 0)); cyl((-9.9, 3.8, -1), (-9.9, 3.8, .04), 2.5, chrome, n=96, b=.05); record(11.6, 3.4, -.7, 2.3, "#19b8b4", (0, 0, 0)); cyl((11.6, 3.4, -1), (11.6, 3.4, -.76), 2.0, chrome, n=96, b=.05)
# the table
t0, t1 = L["table"]; box(-14, 14, -2.9, -.6, -.45, -.25, mat(t0, .25, coat=.9), .04); box(-14, 14, -3.0, -2.8, -1.4, -.22, mat(t1, .15 if name != "studio" else .3, 1 if name != "studio" else 0, coat=.5), .05)
light("AREA", (HX+2, 14, 9), (0, 0, 0), 2400, "#9fb8ff", 7); light("AREA", (0, -8, 11), (0, 2, 0), 3200 if name != "revue" else 2400, "#fff0dc", 18, 5); light("AREA", (0, 5, 9), (0, 9, 3), 900, "#ffd8a8", 20, 1.5)
light("AREA", (-9, -5, 8), (-8, 2, 3), 800, "#ffd0e8", 5)
if name == "revue": light("SPOT", (-6, -4, 12), (-6, 9, 5), 5000, "#ff4a9a", .4, spot=38); light("SPOT", (8, -4, 12), (3, 9, 6), 4000, "#ffd070", .4, spot=34)
camera((0, -19, 4.9), (0, 0, 2.95), 27.2)
render(f"{out}/{name}{'-whole' if whole else ''}.png", 2000, 1125, scale, spp, 0)
