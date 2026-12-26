# python art.py <arch|record|balls> <scale%> <samples> <outdir>
# The see-through 3D pieces of Full House's logo: the jukebox arch, a record and the bingo balls (numbers go on in logos.html). Kit: ../../trivia-stories/kit.py.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../trivia-stories"))
from kit import *
name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
reset(); cos, sin, pi = math.cos, math.sin, math.pi; chrome = mat("#dfe6ee", .12, 1); bpy.context.scene.render.film_transparent = True
sky([(0, "#20182c"), (.42, "#584a6a"), (.5, "#ffffff"), (.62, "#e8ecf6"), (1, "#6a6488")], .5); light("AREA", (-6, -10, 9), (0, 0, 2), 1500, "#fff0dc", 5); light("AREA", (8, -6, 2), (0, 0, 2), 500, "#ffd0e8", 5)
def tube(pts, r, m):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 12; c.use_fill_caps = True; s = c.splines.new("POLY"); s.points.add(len(pts)-1); [setattr(a, "co", (*p, 1)) for a, p in zip(s.points, pts)]; s.use_smooth = True
    c.materials.append(m); return link(bpy.data.objects.new("c", c))
if name == "arch":
    W, H = 1600, 1200; lamp = lambda c, e: mat(c, .12, emit=e, coat=1)
    for r, th, m, y in ((5.0, .16, chrome, .1), (4.55, .3, lamp("#e00a08", .5), 0), (4.1, .16, chrome, .1), (3.65, .3, lamp("#ff8c00", .55), 0), (3.2, .16, chrome, .1), (2.78, .27, lamp("#00a89c", .4), 0), (2.38, .13, chrome, .1)):
        tube([(-r, y, -2.6+k*.2) for k in range(13)]+[(-r*cos(pi*t/90), y, r*.92*sin(pi*t/90)) for t in range(91)]+[(r, y, -.2-k*.2) for k in range(13)], th, m)
    for s in (-1, 1): box(s*3.7-1.55, s*3.7+1.55, -.5, .5, -3.0, -2.5, mat("#c9d2de", .38, .55), .12)
    camera((0, -34, 1.6), (0, 0, .85), 100)
elif name == "record":
    W = H = 1200; cyl((0, .06, 0), (0, -.06, 0), 4, mat("#00a89c", .2, coat=1), n=200, b=.04)
    for k in range(26): torus((0, -.06, 0), 1.62+k*.09, .017, mat("#04786f" if k % 9 else "#6fe0d4", .22), (pi/2, 0, 0))
    cyl((0, -.05, 0), (0, -.1, 0), 1.42, mat("#f0125f", .35, coat=.6), n=128, b=.02); torus((0, -.1, 0), 1.24, .03, mat("#ffe6a8", .3), (pi/2, 0, 0)); cyl((0, -.05, 0), (0, -.16, 0), .14, chrome, n=48, b=.03)
    light("AREA", (3, -5, 7), (0, 0, 0), 900, "#ffe2b0", 1.2); camera((3.4, -24, 3.6), (0, 0, 0), 97)
else:
    W, H = 1600, 420
    for k, c in enumerate(("#d8101c", "#0f5ae0", "#0a9440", "#f07c00")):
        ball((k*2.4-3.6, 0, 0), 1, mat(c, .16, coat=1), n=128)
    camera((0, -40, 0), (0, 0, 0), 140)
render(f"{out}/{name}.png", W, H, scale, spp, 0)
