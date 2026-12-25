# python hall.py <s0..s5|down|ball|brick0..brick3> <scale%> <samples> <outdir>
# Full House's bingo hall for the TV: s0 is the hall untouched, s1 to s5 the wall as Sir Reginald's wrecking ball works through it, down is what's left.
# ball and brick* are cut-outs the game moves about. The ball cage, players and cards are drawn live (lib/ballcage.js, lib/hall.js). Kit: ../trivia-stories/kit.py. Then hallpack.py.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../trivia-stories"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
reset(); sin, cos, pi = math.sin, math.cos, math.pi; W, H = 2000, 1125   # the middle 1600 x 900 is the game's stage, the rest is spare for screens of another shape
gold = mat("#e0a63c", .24, 1); steel = mat("#aab6bc", .3, 1); wood = mat("#7a3f1c", .35, coat=.6, noise=.3)
PURPLE = ("#6b3aa8", "#5f3298", "#7845b8", "#6a37a0"); br = [mat(c, .85, noise=.25, nscale=3) for c in PURPLE]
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
    down = name == "down"; n = 9 if down else int(name[1])
    HOLES = [[], [(7.2, 5.0, 1.15)], [(7.1, 5.0, 2.0)], [(6.9, 4.7, 2.9)], [(6.6, 4.6, 3.7), (-3.4, 8.4, 1.3)], [(6.2, 4.5, 4.7), (-3.2, 7.9, 2.5)]]
    holes = [] if down else HOLES[n]
    sky([(0, "#3a4f9a"), (.3, "#16204f"), (1, "#080c26")], .8 if not down else 1.1); box(-40, 40, -25, 9, -1.4, -1.0, mat("#5a2436", .5, noise=.3, nscale=.8, coat=.3), 0)
    if down: box(-60, 60, 9, 60, -1.5, -1.02, mat("#23263f", .9, noise=.3), 0)
    mortar = [box(-.53, .53, -.05, .05, -.235, .235, mat("#2a1148", .95), 0)]; mortar[0].location = (0, 60, -90)
    for k in range(34):
        for i in range(-24, 25):
            rr = random.Random(k*100+i); j, c, dy, a, b = rr.uniform(-.35, .35), rr.randrange(4), rr.uniform(0, .35), rr.uniform(-.12, .12), rr.uniform(-.1, .1); x, z = i*1.04+(k % 2)*.52, -.8+k*.45
            if down:
                if z > .1+1.3*abs(sin(x*.8))*rr.uniform(.4, 1)+(max(0, abs(x)-7.5))*1.1: continue
                d, near = 1, True
            else:
                d = min([math.hypot(x-hx, (z-hz)*1.05)+j-hr for hx, hz, hr in holes] or [9]); near = d < .8
                if d < 0: continue
            if not near: dup(mortar[0], (x, 9.2, z), bevel=False)
            dup(b0[c], (x, 9-(dy if near else 0), z), (0, a, b) if near else (0, 0, 0))
    m = mat("#ffffff", emit=6); s = ball((0, 0, -500), 1, m, n=8); ra = random.Random(3)
    for _ in range(170): a = ra.uniform(.12*pi, .88*pi); dup(s, (70*cos(a), 70*sin(a), ra.uniform(2, 40)), s=ra.choice((.05, .07, .07, .12)), bevel=False)
    ball((11, 66, 15.5), 3.4, mat("#fff4d8", emit=3)); [box(x-w, x+w, 40, 42, -4, h, mat("#141a3a", .9), 0) for x, w, h in ((-22, 3, 7), (-15, 2.2, 10), (-9, 3, 5), (-2, 3, 6), (6, 2.4, 9), (12, 3, 5), (17, 2, 11), (24, 4, 7))]
    win = mat("#ffd58a", emit=2.2)
    for x, w, h in ((-15, 2.2, 10), (-2, 3, 6), (6, 2.4, 9), (17, 2, 11)):
        for q in range(9): box(x-w+.4+(q % 3)*w*.62, x-w+.8+(q % 3)*w*.62, 39.8, 39.95, h-1.3-(q//3)*1.5, h-.7-(q//3)*1.5, win, 0) if ra.random() < .6 else 0
    bl, dead = mat("#ffe0a0", emit=9), mat("#5a5068", .3)
    def swag(x0, x1, y, z0, z1, m):
        k = int((x1-x0)*14); V = [(x0+(x1-x0)*i/k, y+.3*sin(i/14*2.2*pi), z) for z in (z0, z1) for i in range(k+1)]; me = bpy.data.meshes.new("cu"); me.from_pydata(V, [], [(i, i+1, k+2+i, k+1+i) for i in range(k)]); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; link(bpy.data.objects.new("cu", me))
    red = mat("#a3173a", .8)
    if not down:
        swag(-20, -9.0, 7.6, -1, 16, red)
        if n < 3: swag(9.6, 20, 7.6, -1, 16, red)
        sag = lambda x: (0 if n < 3 else max(0, x-1)**1.5*(.05 if n == 3 else .1 if n == 4 else .16))
        for i in range(42): x = -16.3+i*.8; ball((x, 7.2, 9.4-sag(x)), .13, bl if random.Random(i).random() > n*.11 else dead, n=12)
        tilt = (0, 0, 0, .035, .07, .11)[n]
        for z in (9.12, 9.67): o = box(-17, 17, 7.3, 7.9, z-.12, z+.12, gold, .05); o.rotation_euler = (0, tilt, 0); o.location.z -= tilt*3
    # rubble gathers at the foot of the wall
    q = random.Random(8); many = [0, 14, 34, 60, 90, 130][n] if not down else 420
    for i in range(many):
        if down: x = q.uniform(-16, 16); y = q.uniform(2.6, 8.6); h = max(0, 1.5*sin(x*.5+1)+1.0)*max(0, 1-abs(y-6.4)/3.2)*q.random()
        else: a = q.uniform(0, 2*pi); r = q.uniform(0, 1.6+n*.62); x, y = 6.8+r*cos(a)*1.15, 6.2+r*sin(a)*.45; h = max(0, (.3+n*.24)-r*.4)*q.random()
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
        swag(-20, -11.0, 7.6, -1, 5, red); o = box(-9, 2, 6.9, 7.3, -.1, .15, gold, .05); o.rotation_euler = (.2, .09, .12)
    box(-14, 14, -2.9, -.6, -.45, -.25, mat("#2f8f5a", .9), .04); box(-14, 14, -3.0, -2.8, -1.4, -.22, wood, .05)
    box(-10.2, -5.8, 1, 3, -1.2, .15, wood, .05); box(-10.4, -5.6, .9, 3.1, .15, .4, mat("#8c1230", .4, coat=.6), .08)
    if holes: hx, hz, hr = holes[0]; light("AREA", (hx+2, 14, 9), (0, 0, 0), 1200*hr, "#9fb8ff", 7)
    if down: light("AREA", (6, 20, 14), (0, 3, 0), 7000, "#9fb8ff", 14); light("AREA", (0, -8, 11), (0, 3, 0), 1500, "#ffd8b8", 18, 5); light("SPOT", (4, -9, 5), (5.1, 6, 4.4), 1500, "#fff0d8", .5, spot=34)
    else: light("AREA", (0, -8, 11), (0, 2, 0), 2600, "#ffe0b8", 18, 5); light("AREA", (0, 5, 9), (0, 9, 3), 900-n*60, "#ffc890", 20, 1.5)
    light("AREA", (-9, -5, 8), (-8, 2, 3), 700, "#ffd0f0", 5); camera((0, -19, 4.9), (0, 0, 2.95), 27.2)
render(f"{out}/{name}.png", W, H, scale, spp, 0)
