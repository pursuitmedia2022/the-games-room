# python hall.py <s0..s5|down|phone|ball|brick0..brick3> <scale%> <samples> <outdir>
# Full House's bingo hall for the TV, done up as the inside of a 1960s jukebox to match "One Number Away" (Kevin's pick, 2026-12-25):
# s0 is the hall untouched, s1 to s5 the wall as Sir Reginald's wrecking ball works through it, down is what's left, phone is the tall one.
# ball and brick* are cut-outs the game moves about. The ball cage, players and cards are drawn live (lib/ballcage.js, lib/hall.js). Kit: ../trivia-stories/kit.py. Then hallpack.py.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../trivia-stories"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
reset(); sin, cos, pi = math.sin, math.cos, math.pi; W, H = 2000, 1125   # the middle 1600 x 900 is the game's stage, the rest is spare for screens of another shape
steel = mat("#aab6bc", .3, 1)
PINK = ("#ff6f9f", "#ff82ad", "#f9608f", "#ff78a6"); br = [mat(c, .7, noise=.12, nscale=3) for c in PINK]; chrome = mat("#dfe6ee", .12, 1)
def dup(o, loc, rot=(0, 0, 0), s=1, bevel=True):
    k = link(bpy.data.objects.new("d", o.data)); k.location = loc; k.rotation_euler = rot; k.scale = (s, s, s)
    if bevel: k.modifiers.new("b", "BEVEL").width = .03
    return k
b0 = [box(-.5, .5, -.25, .25, -.21, .21, m, .03) for m in br]; [setattr(b, "location", (0, 60, -90)) for b in b0]
def cutout(): bpy.context.scene.render.film_transparent = True
if name == "ball":
    sky([(0, "#8a80b0"), (1, "#cfd4ff")], .55); W, H = 700, 1400; cutout()
    ball((0, 0, 0), 1.95, mat("#30343c", .38, .8, bump=.08, noise=.2), n=96); torus((0, 0, 2.05), .3, .1, steel, (pi/2, 0, 0)); [torus((0, 0, 2.45+k*.42), .24, .075, steel, (pi/2, 0, pi/2*(k % 2))) for k in range(20)]
    light("AREA", (-5, -8, 6), (0, 0, 0), 1500, "#ffe0b0", 4); light("AREA", (6, 4, 5), (0, 0, 0), 1400, "#9fb8ff", 5); camera((0, -30, 2.4), (0, 0, 2.4), 118)
elif name.startswith("brick"):
    k = int(name[-1]); q = random.Random(k); sky([(0, "#8a80b0"), (1, "#ffffff")], .6); W = H = 220; cutout()
    dup(b0[k], (0, 0, 0), (q.uniform(.2, .8), q.uniform(-.7, .7), q.uniform(-.7, .7))); light("AREA", (-3, -5, 5), (0, 0, 0), 320, "#ffe0b8", 3); camera((0, -8, 0), (0, 0, 0), 180)
else:
    down, phone = name == "down", name == "phone"; n = 9 if down else 0 if phone else int(name[1])
    HOLES = [[], [(7.2, 5.0, 1.15)], [(7.1, 5.0, 2.0)], [(6.9, 4.7, 2.9)], [(6.6, 4.6, 3.7), (-3.4, 8.4, 1.3)], [(6.2, 4.5, 4.7), (-3.2, 7.9, 2.5)]]
    holes = [] if down else HOLES[n]; ra = random.Random(3); stub = lambda x: .1+1.3*abs(sin(x*.8))+max(0, abs(x)-7.5)*1.1
    gone = lambda x, z, pad=0: z > stub(x)*.8 if down else any(math.hypot(x-hx, z-hz) < hr+pad for hx, hz, hr in holes)
    sky([(0, "#3a4f9a"), (.3, "#16204f"), (1, "#080c26")], .8 if not down else 1.1); box(-40, 40, -25, 9, -1.4, -1.0, mat("#ffffff", .15, coat=.8), 0)
    if down: box(-60, 60, 9, 60, -1.5, -1.02, mat("#23263f", .9, noise=.3), 0)
    blk = mat("#17141c", .15, coat=.8); [box(x, x+1.6, y, y+1.6, -1.02, -.985, blk, 0) for i in range(-14, 14) for j in range(-10, 7) for x, y in [(i*1.6, j*1.6-2)] if (i+j) % 2]
    mortar = box(-.53, .53, -.05, .05, -.235, .235, mat("#a02a58", .95), 0); mortar.location = (0, 60, -90)
    for k in range(68 if phone else 34):
        for i in range(-24, 25):
            rr = random.Random(k*100+i); j, dy, a, b = rr.uniform(-.35, .35), rr.uniform(0, .35), rr.uniform(-.12, .12), rr.uniform(-.1, .1); x, z = i*1.04+(k % 2)*.52, -.8+k*.45
            if down:
                if z > stub(x)*rr.uniform(.6, 1): continue
                near = True
            else:
                d = min([math.hypot(x-hx, (z-hz)*1.05)+j-hr for hx, hz, hr in holes] or [9]); near = d < .8
                if d < 0: continue
            if not near: dup(mortar, (x, 9.2, z), bevel=False)
            dup(b0[random.Random(int(x*31+z*977)).randrange(4)], (x, 9-(dy if near else 0), z), (0, a, b) if near else (0, 0, 0))
    # the night outside
    m = mat("#ffffff", emit=6); s = ball((0, 0, -500), 1, m, n=8)
    for _ in range(170): a = ra.uniform(.12*pi, .88*pi); dup(s, (70*cos(a), 70*sin(a), ra.uniform(2, 40)), s=ra.choice((.05, .07, .07, .12)), bevel=False)
    ball((11, 66, 15.5), 3.4, mat("#fff4d8", emit=3)); [box(x-w, x+w, 40, 42, -4, h, mat("#141a3a", .9), 0) for x, w, h in ((-22, 3, 7), (-15, 2.2, 10), (-9, 3, 5), (-2, 3, 6), (6, 2.4, 9), (12, 3, 5), (17, 2, 11), (24, 4, 7))]
    win = mat("#ffd58a", emit=2.2)
    for x, w, h in ((-15, 2.2, 10), (-2, 3, 6), (6, 2.4, 9), (17, 2, 11)):
        for q in range(9): box(x-w+.4+(q % 3)*w*.62, x-w+.8+(q % 3)*w*.62, 39.8, 39.95, h-1.3-(q//3)*1.5, h-.7-(q//3)*1.5, win, 0) if ra.random() < .6 else 0
    def tube(pts, r, m, res=10):
        c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(a, "co", (*p, 1)) for a, p in zip(s.points, pts)]; s.use_smooth = True; c.materials.append(m); return link(bpy.data.objects.new("c", c))
    def record(x, y, z, r, label, rot):
        cyl((0, 0, 0), (0, 0, .08), .1, chrome).location.z = -400
        g = new(lambda: [cyl((0, 0, -.05), (0, 0, .05), r, mat("#15131a", .22, coat=1), n=96, b=.02), cyl((0, 0, -.07), (0, 0, .07), r*.36, mat(label, .4, coat=.5), n=64, b=.01), cyl((0, 0, -.09), (0, 0, .09), r*.05, chrome, n=24)] + [torus((0, 0, .05), r*f, .012, mat("#3a3644", .25), ) for f in (.5, .62, .74, .86, .95)]); return group(g, (x, y, z), rot)
    # the jukebox's arches of glowing glass, which go out one by one, and its records
    lamp = lambda c, e, dead: mat(c, .15, emit=e*(.12 if n >= dead else 1), coat=1); red, amber, teal = lamp("#f0140c", .75, 5), lamp("#ff9800", .8, 4), lamp("#00b4a8", .55, 9); up = 14.4 if phone else 0
    for r, th, m, y in ((8.75, .3, chrome, 8.3), (8.0, .36, red, 8.2), (7.2, .3, chrome, 8.3), (6.5, .34, amber, 8.2), (5.8, .28, chrome, 8.3), (5.2, .3, teal, 8.2)):
        run = []; P = [(-.85-r, z*.3-1) for z in range(16+int(up/.3))]+[(-.85-r*cos(pi*t/90), 3.6+up+r*.82*sin(pi*t/90)) for t in range(91)]+[(-.85+r, 3.5+up-z*.3) for z in range(16+int(up/.3))]
        for p in P+[None]:
            if p and not gone(*p, .12): run.append((p[0], y, p[1]))
            else:
                if len(run) > 1: tube(run, th, m)
                run = []
    q = random.Random(8)
    for i, (x, z, r, c) in enumerate(() if phone or down else ((-13.2, 7.6, 1.9, "#ffc21a"), (-11.8, 3.6, 1.35, "#ff2f7d"), (13.0, 8.2, 1.7, "#19b8b4"), (12.6, 4.4, 1.3, "#ffc21a"))):
        if n >= (9, 4, 5, 3)[i]: record(x-1.2*(1 if x > 0 else -1), 7.6, -1+r*.93, r, c, (pi/2-.32, .3, 0))   # shaken off the wall
        else: record(x, 8.4, z, r, c, (pi/2, 0, 0))
    if down:
        for x, y, z, r, c, t in ((-12.4, 5.5, -.7, 1.9, "#ffc21a", (.2, .1, 0)), (12.6, 6.6, .3, 1.7, "#19b8b4", (1.1, .3, 0)), (-4.6, 4.2, -.5, 1.35, "#ff2f7d", (.35, -.2, 0)), (9.6, 3.6, -.8, 1.3, "#ffc21a", (.1, 0, 0))): record(x, y, z, r, c, t)
        for (x, y, z), a, m in (((-7.5, 5.4, .1), .12, red), ((-1.5, 6.4, .6), -.1, amber), ((4.0, 4.4, -.4), .2, teal)): tube([(x-3+k*.3, y+.5*sin(k*.12+a), z+k*.3*a+.5*sin(k*.157)) for k in range(21)], .33, m)
    if not phone: record(-9.9, 3.8, .12, 2.9, "#ff2f7d", (0, 0, 0)); cyl((-9.9, 3.8, -1), (-9.9, 3.8, .04), 2.5, chrome, n=96, b=.05)
    if not phone and not down: record(11.6, 3.4, -.7, 2.3, "#19b8b4", (0, 0, 0)); cyl((11.6, 3.4, -1), (11.6, 3.4, -.76), 2.0, chrome, n=96, b=.05)
    # rubble gathers at the foot of the wall
    many = [0, 14, 38, 64, 94, 130][n] if not down else 420
    for i in range(many):
        if down: x = q.uniform(-16, 16); y = q.uniform(2.6, 8.6); h = max(0, 1.5*sin(x*.5+1)+1.0)*max(0, 1-abs(y-6.4)/3.2)*q.random()
        else: a = q.uniform(0, 2*pi); r = q.uniform(0, 1.6+n*.62); x, y = 6.8+r*cos(a)*1.15, 6.2+r*sin(a)*.45; h = max(0, (.3+n*.24)-r*.4)*q.random()
        if down and math.hypot(x+9.9, y-3.8) < 3.1: continue
        dup(b0[q.randrange(4)], (x, y, -.8+h), (q.uniform(0, 3), q.uniform(0, 3), q.uniform(0, 3)))
    if n >= 4 and not down:
        for i in range(30): a = q.uniform(0, 2*pi); r = q.uniform(0, 2.2); dup(b0[q.randrange(4)], (-3.2+r*cos(a), 6.4+r*sin(a)*.4, -.8), (q.uniform(0, 3), q.uniform(0, 3), q.uniform(0, 3)))
    if down:   # Sir Reginald's sign goes up before the dust settles
        ttf = os.environ.get("SIGN_FONT"); f = bpy.data.fonts.load(ttf) if ttf else None; navy, white = mat("#143a9a", .4, coat=.5), mat("#ffffff", .5)
        for x in (3.4, 6.8): cyl((x, 6, -1), (x, 6, 5.4), .11, steel)
        box(2.5, 7.7, 5.7, 5.86, 2.5, 6.6, white, .12); box(2.62, 7.58, 5.6, 5.8, 2.62, 6.48, navy, .1)
        for t, z, size in (("P", 5.35, 2.0), ("CAR PARK", 3.95, .74), ("OPENS MONDAY", 3.15, .42)):
            c = bpy.data.curves.new("t", "FONT"); c.body = t; c.size = size; c.extrude = .02; c.align_x = "CENTER"; c.align_y = "CENTER"; c.materials.append(white)
            if f: c.font = f
            o = link(bpy.data.objects.new("t", c)); o.location = (5.1, 5.56, z); o.rotation_euler = (pi/2, 0, 0)
    if not phone: box(-14, 14, -2.9, -.6, -.45, -.25, mat("#19b8b4", .25, coat=.9), .04); box(-14, 14, -3.0, -2.8, -1.4, -.22, chrome, .05)
    if holes: hx, hz, hr = holes[0]; light("AREA", (hx+2, 14, 9), (0, 0, 0), 1200*hr, "#9fb8ff", 7)
    if down: light("AREA", (6, 20, 14), (0, 3, 0), 7000, "#9fb8ff", 14); light("AREA", (0, -8, 11), (0, 3, 0), 1900, "#ffd8c8", 18, 5); light("SPOT", (4, -9, 5), (5.1, 6, 4.4), 1500, "#fff0d8", .5, spot=34)
    elif phone: light("AREA", (0, -16, 26), (0, 4, 10), 12000, "#fff0dc", 22, 14)
    else: light("AREA", (0, -8, 11), (0, 2, 0), 3200-n*110, "#fff0dc", 18, 5); light("AREA", (0, 5, 9), (0, 9, 3), 900-n*60, "#ffd8a8", 20, 1.5)
    light("AREA", (-9, -5, 8), (-8, 2, 3), 800, "#ffd0e8", 5)
    if phone: W, H = 1000, 2165; camera((-.85, -31, 9.5), (-.85, 9, 9.5), 35)
    else: camera((0, -19, 4.9), (0, 0, 2.95), 27.2)
render(f"{out}/{name}.png", W, H, scale, spp, 0)
