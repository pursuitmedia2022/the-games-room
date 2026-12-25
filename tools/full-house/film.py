# python film.py <duck1|duck2|cup|mic|floor> <scale%> <samples> <outdir>
# The extra pictures for Full House's music video (site/js/lib/fhfilm.js): two little ducks, a cup of tea, the microphone and the dance floor, a giant record. Kit: ../trivia-stories/kit.py. Then filmpack.py.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../trivia-stories"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
reset(); sin, cos, pi = math.sin, math.cos, math.pi; chrome, gold = mat("#dfe6ee", .12, 1), mat("#f0b840", .2, 1); W, H = 1600, 900
def lathe(prof, m, loc=(0, 0, 0), n=96):
    V = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; F = [(k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i) for k in range(len(prof)-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(V, [], F); me.materials.append(m); [setattr(p, "use_smooth", True) for p in me.polygons]; o = link(bpy.data.objects.new("l", me)); o.location = loc; return o
def tube(pts, r, m):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 10; c.use_fill_caps = True; s = c.splines.new("NURBS"); s.points.add(len(pts)-1); [setattr(a, "co", (*p, 1)) for a, p in zip(s.points, pts)]; s.use_endpoint_u = True; s.order_u = 4; c.materials.append(m); return link(bpy.data.objects.new("c", c))
def studio(): sky([(0, "#c8b8d8"), (1, "#ffffff")], .55); light("AREA", (-5, -8, 8), (0, 0, 1), 900, "#fff0dc", 4); light("AREA", (6, -5, 3), (0, 0, 1), 260, "#ffd0e8", 4); light("AREA", (3, 6, 7), (0, 0, 1), 700, "#ffe2b0", 3); bpy.context.scene.render.film_transparent = True
if name.startswith("duck"):
    studio(); y, orange, ink = mat("#ffc814", .25, coat=.9), mat("#ff7a14", .3, coat=.8), mat("#1a1018", .2, coat=1); c = mat("#e0246e" if name == "duck1" else "#12a49c", .25, coat=.9); W, H = 900, 900
    ball((0, 0, .1), 1.25, y, (1.15, .92, .78), n=64); ball((-1.25, 0, .62), .42, y, (1.1, .75, .8), n=48, rot=(0, .7, 0)); ball((.62, 0, 1.45), .84, y, n=64)
    for s in (-1, 1): ball((-.15, s*1.0, .25), .62, y, (1.15, .32, .72), n=48, rot=(0, -.3, 0)); ball((1.12, s*.6, 1.68), .13, ink, (.8, .7, 1.15), n=32); ball((1.17, s*.69, 1.75), .035, mat("#ffffff", emit=1), n=16)
    ball((1.45, 0, 1.36), .36, orange, (1.1, .95, .3), n=48); ball((1.38, 0, 1.2), .3, orange, (1, .85, .28), n=48)
    # a headscarf bow for a night out
    torus((.5, 0, 1.62), .8, .1, c, (0, -.35, 0))
    for s in (-1, 1): ball((.22, s*.3, 2.42), .32, c, (.55, 1.1, .75), n=40, rot=(s*.35, 0, 0))
    ball((.24, 0, 2.38), .15, c, n=32); camera((5.2, -12, 3.0), (.1, 0, .98), 105)
elif name == "cup":
    studio(); W, H = 1000, 860; w, pink = mat("#fffaf2", .15, coat=1), mat("#ff5f98", .2, coat=.9)
    lathe([(0, 0), (.95, .02), (1.5, .14), (1.78, .3), (1.8, .34), (1.76, .36), (1.45, .22), (.9, .1), (0, .1)], w); torus((0, 0, .335), 1.76, .035, gold)
    lathe([(0, .16), (.5, .16), (.56, .26), (.86, .5), (1.12, .95), (1.24, 1.5), (1.27, 1.56), (1.22, 1.56), (1.18, 1.48), (1.05, .95), (.8, .56), (0, .4)], w); torus((0, 0, 1.56), 1.245, .035, gold); cyl((0, 0, 1.3), (0, 0, 1.36), 1.145, mat("#a8541c", .08, coat=1), n=96)
    tube([(1.12, 0, 1.3), (1.6, 0, 1.45), (1.9, 0, 1.1), (1.6, 0, .75), (1.0, 0, .72)], .095, w)
    for a in range(-4, 5): b = a*.36-pi/2; x, yy = 1.13*cos(b), 1.13*sin(b); ball((x, yy, .98), .15, pink if a % 2 else mat("#19b8b4", .2, coat=.9), (1, 1, 1), n=32)
    camera((1.0, -12, 4.4), (.12, 0, .82), 92)
elif name == "mic":
    studio(); W, H = 500, 1400; blk = mat("#17141c", .3, coat=.6)
    box(-.62, .62, -.42, .42, 5.2, 7.2, chrome, .4); [box(x-.055, x+.055, -.47, -.36, 5.5, 6.95, blk, .03) for x in (-.36, -.18, 0, .18, .36)]; box(-.66, .66, -.46, .46, 6.12, 6.32, mat("#e0246e", .25, coat=.9), .08); cyl((0, 0, 4.7), (0, 0, 5.3), .2, chrome); cyl((0, 0, -2), (0, 0, 4.8), .09, chrome); cyl((0, 0, 3.0), (0, 0, 3.4), .15, blk)
    camera((1.2, -26, 6), (0, 0, 3.9), 118)
elif name == "floor":
    # a giant record for a dance floor, seen from up in the lights
    sky([(0, "#3a4f9a"), (.3, "#16204f"), (1, "#080c26")], .7); W, H = 1600, 900; PINK = [mat(c, .7, noise=.12, nscale=3) for c in ("#ff6f9f", "#ff82ad", "#f9608f", "#ff78a6")]
    box(-40, 40, -30, 13, -1.4, -1.0, mat("#ffffff", .15, coat=.8), 0); blk = mat("#17141c", .15, coat=.8); [box(x, x+2, y, y+2, -1.02, -.985, blk, 0) for i in range(-12, 12) for j in range(-10, 7) for x, y in [(i*2, j*2-1)] if (i+j) % 2]
    b0 = [box(-.75, .75, -.25, .25, -.31, .31, m, .03) for m in PINK]; [setattr(b, "location", (0, 60, -90)) for b in b0]; q = random.Random(2); box(-40, 40, 13.1, 13.3, -1, 12, mat("#a02a58", .95), 0)
    for k in range(17):
        for i in range(-16, 17): o = link(bpy.data.objects.new("d", b0[q.randrange(4)].data)); o.location = (i*1.56+(k % 2)*.78, 13, -.7+k*.67); o.modifiers.new("b", "BEVEL").width = .03
    def arch(r, th, m, y): tube_ = [(-r, y, -1+z*.4) for z in range(8)]+[(-r*cos(pi*t/60), y, 2.4+r*.86*sin(pi*t/60)) for t in range(61)]+[(r, y, 2.2-z*.4) for z in range(8)]; o = tube(tube_, th, m)
    arch(10.6, .36, chrome, 12.2); arch(9.7, .44, mat("#f0140c", .15, emit=.75, coat=1), 12.0); arch(8.75, .36, chrome, 12.2); arch(7.9, .42, mat("#ff9800", .15, emit=.8, coat=1), 12.0); arch(7.05, .34, chrome, 12.2); arch(6.3, .38, mat("#00b4a8", .15, emit=.55, coat=1), 12.0)
    vinyl = mat("#15131a", .2, coat=1); cyl((0, 1.5, -1), (0, 1.5, -.35), 8.6, chrome, n=160, b=.06); cyl((0, 1.5, -.35), (0, 1.5, -.12), 9.2, vinyl, n=200, b=.05)
    for r in [3.4+k*.29 for k in range(20)]: torus((0, 1.5, -.12), r, .022, mat("#4a4656", .25))
    cyl((0, 1.5, -.13), (0, 1.5, -.06), 3.0, mat("#19b8b4", .35, coat=.6), n=128, b=.02); torus((0, 1.5, -.06), 2.75, .04, mat("#ffffff", .3)); cyl((0, 1.5, -.1), (0, 1.5, .1), .2, chrome, n=48, b=.03)
    light("AREA", (0, -6, 16), (0, 2, 0), 5200, "#fff0dc", 20, 10); light("AREA", (0, 8, 11), (0, 13, 4), 1500, "#ffd8a8", 24, 2); light("AREA", (-14, -4, 10), (-6, 2, 0), 900, "#ffd0e8", 6)
    camera((0, -20, 11.5), (0, 3.2, .6), 31)
render(f"{out}/{name}.png", W, H, scale, spp, 0, pts=dict(c=(0, 1.5, -.1), l=(-9.2, 1.5, -.1), r=(9.2, 1.5, -.1), f=(0, -7.7, -.1), b=(0, 10.7, -.1), top=(0, 1.5, .9)) if name == "floor" else None)
