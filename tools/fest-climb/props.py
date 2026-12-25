# The intro film's props, cut out (site/js/lib/typfilm.js): python props.py <loo|drums|mic> <outdir>, then packed at the end into site/brand/take-your-pick/film/<name>.webp
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from PIL import Image
name, out = sys.argv[1:3]; reset(); W, H = 900, 1100
def words(t, loc, size, m, ex=.012):
    c = bpy.data.curves.new("t", "FONT"); c.body = t; c.size = size; c.extrude = ex; c.align_x = "CENTER"; c.align_y = "CENTER"; c.offset = size*.025; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = loc; o.rotation_euler = (math.pi/2, 0, 0)
white = mat("#f4f1ea", .4, coat=.3); dark = mat("#1a1b24", .45); steel = mat("#c4ccd4", .28, 1); gold = mat("#e8ab45", .24, 1)
if name == "loo":
    blue = mat("#1fa3c4", .38, coat=.4); deep = mat("#147a9c", .42, coat=.3); red = mat("#e0262f", .4, coat=.4)
    box(-1.2, 1.2, -1.2, 1.2, .16, 4.5, blue, .05); box(-1.32, 1.32, -1.32, 1.32, 0, .18, dark, .04)
    for x in (-1.2, 1.2):
        for y in (-1.2, 1.2): box(x-.11, x+.11, y-.11, y+.11, .14, 4.62, white, .05)
    box(-.98, .98, -1.3, -1.18, .3, 4.3, deep, .05)                                         # the door
    box(-.84, .84, -1.35, -1.28, .5, 2.05, blue, .05); box(-.84, .84, -1.35, -1.28, 2.25, 3.0, blue, .05)
    for k in range(5): box(-.62, .62, -1.35, -1.28, 3.95-k*.13, 4.02-k*.13, dark, .01)        # the vent
    box(.5, .86, -1.42, -1.33, 2.36, 2.9, white, .03); box(.55, .81, -1.45, -1.4, 2.68, 2.82, red, .015); cyl((.68, -1.44, 2.5), (.68, -1.56, 2.5), .06, steel, b=.01); box(.58, .78, -1.6, -1.54, 2.45, 2.55, steel, .02)
    words("LOO", (-.18, -1.37, 2.6), .52, white)
    for k, (w, z) in enumerate(((1.36, 4.6), (1.2, 4.78), (.9, 4.94))): box(-w, w, -w, w, z-.02, z+.17, white, .07)
    cyl((.75, .7, 4.9), (.75, .7, 5.75), .1, dark); cyl((.75, .7, 5.7), (.75, .7, 5.82), .17, dark, b=.02)
    camera((-3.6, -15, 4.1), (0, 0, 2.86), 74); H = 1200
elif name == "drums":
    shell = mat("#e02a6a", .25, coat=.8); skin = mat("#f7f1e2", .55); brass = mat("#f0b84a", .2, 1)
    def drum(p, r, d, to):
        a = Vector(p); v = (Vector(to)).normalized(); cyl(a, a+v*d, r, shell, n=64)
        for q in (a, a+v*d): torus(q, r, .055, steel, v.to_track_quat("Z", "Y").to_euler())
        cyl(a+v*d, a+v*(d+.02), r*.97, skin, n=64); cyl(a-v*.02, a, r*.97, skin, n=64)
    drum((0, 1.1, 1.35), 1.3, 1.3, (0, -1, 0)); words("OUCH", (0, -.27, 1.35), .62, mat("#3a0f4a", .5))
    drum((-.75, .5, 2.8), .62, .6, (0, -.45, 1)); drum((.75, .5, 2.8), .62, .6, (0, -.45, 1)); drum((-2.1, .1, 1.2), .75, .5, (.1, -.25, 1)); drum((2.15, .2, .75), .95, 1, (-.1, -.25, 1))
    for x, z, t in ((-2.6, 3.7, .25), (2.6, 3.9, -.25)): cyl((x, .9, 0), (x, .9, z), .05, steel); c = cyl((x, .9, z), (x, .9, z+.13), 1.0, brass, .12, n=64); c.rotation_euler = (.35, t, 0)
    for x in (-2.1, 2.15): [cyl((x+math.cos(a)*.6, .2+math.sin(a)*.6, 0), (x, .2, .8), .04, steel) for a in (.5, 2.6, 4.7)]
    camera((0, -15, 3.6), (0, 0, 2.05), 74); W, H = 1300, 950
else:
    cyl((0, 0, 0), (0, 0, .14), .8, dark, b=.04); cyl((0, 0, .1), (0, 0, 4.1), .06, steel); torus((0, 0, 2.6), .09, .05, gold); cyl((0, -.05, 4.05), (0, -.45, 4.55), .11, dark, .17); ball((0, -.62, 4.76), .32, mat("#b9c2cc", .35, 1, bump=1, nscale=30)); torus((0, -.5, 4.6), .24, .05, gold, (.68, 0, 0))
    camera((-2.4, -15, 4), (0, 0, 2.6), 90); W, H = 600, 1200
light("AREA", (-6, -9, 10), (0, 0, 2), 900, "#ffe6d8", 6); light("AREA", (7, -5, 5), (0, 0, 2), 420, "#ff9ad0", 5); light("AREA", (0, 9, 8), (0, 0, 3), 900, "#ffb070", 6)
sky([(0, "#ff9a6a"), (1, "#b04a9a")], .55); bpy.context.scene.render.film_transparent = True
f = f"{out}/{name}.png"; render(f, W, H, 100, 32)
a = Image.open(f).convert("RGBA"); b = a.getbbox(); print("cut", name, b, a.size); a = a.crop(b); a.thumbnail((760, 760), Image.LANCZOS)
a.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"../../site/brand/take-your-pick/film/{name}.webp"), quality=86, alpha_quality=92, method=6)
