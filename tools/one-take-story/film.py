# The pictures in Live at Eight's intro film (site/js/lib/laefilm.js). python film.py <lounge|set|cam> <samples> <outdir>, then pack.py
#   lounge   somebody's lounge room at night, from behind the sofa, with the telly on (1920 x 1080)
#   set      that telly from the front on a clear background, for the wall of tellies
#   cam      a studio camera on its stand, looking left, on a clear background
# Each picture's .json says where its screen (and the sofa's top) landed, as fractions of the picture.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
what, spp, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; reset(); os.makedirs(out, exist_ok=True); s = bpy.context.scene
def telly(x, y, z, k, screen):
    """an old rounded telly, its front at y, standing on z; k = size. Returns the screen's corners."""
    case, dark, gold = mat("#e8623a", .3, coat=.6), mat("#1c1620", .4), mat("#e0a63c", .25, 1)
    box(x-2.0*k, x+2.0*k, y, y+1.6*k, z+.25*k, z+2.95*k, case, .28*k); box(x-1.84*k, x+1.84*k, y-.05*k, y+.2*k, z+.4*k, z+2.8*k, mat("#fff0d8", .4), .16*k)
    box(x-1.72*k, x+1.02*k, y-.09*k, y+.1*k, z+.52*k, z+2.68*k, dark, .14*k); a = (x-1.6*k, x+.9*k, z+.64*k, z+2.56*k)
    box(a[0], a[1], y-.11*k, y, a[2], a[3], screen, .05*k)
    for q in (2.2, 1.6): cyl((x+1.42*k, y-.2*k, z+q*k), (x+1.42*k, y, z+q*k), .22*k, gold, n=40, b=.03*k)
    for i in range(5): box(x+1.2*k, x+1.64*k, y-.08*k, y, z+(.6+i*.13)*k, z+(.66+i*.13)*k, dark, 0)
    for q in (-1, 1): cyl((x+q*.1*k, y+.8*k, z+2.9*k), (x+q*1.0*k, y+.9*k, z+4.0*k), .025*k, gold, n=12); ball((x+q*1.0*k, y+.9*k, z+4.0*k), .07*k, gold); [cyl((x+q*1.5*k, w, z), (x+q*1.4*k, w, z+.3*k), .07*k, gold, .1*k) for w in (y+.3*k, y+1.3*k)]
    return dict(sTL=(a[0], y-.11*k, a[3]), sBR=(a[1], y-.11*k, a[2]))
if what == "lounge":
    sky([(0, "#141034"), (1, "#070414")], .25); wall = mat("#5a3a86", .85, noise=.12); box(-14, 14, 6, 6.4, 0, 10, wall, 0); box(-14, 14, -14, 8, -.3, 0, mat("#6a3f2c", .45, coat=.3, noise=.25, nscale=1.5), 0)
    box(-14, 14, 5.9, 6, 0, .4, mat("#e9dcc6", .5), .03); cyl((0, 1.2, 0), (0, 1.2, .05), 4.4, mat("#d8587a", .95, noise=.2, nscale=9), n=96)
    box(-3.1, 3.1, 3.5, 5.4, .6, 1.55, mat("#8a4a26", .35, coat=.5, noise=.3, nscale=3), .06); [cyl((x, y, 0), (x*.97, y, .62), .06, mat("#e0a63c", .3, 1), .1) for x in (-2.8, 2.8) for y in (3.8, 5.1)]
    for q in (-1.02, 1.02): box(q-.98, q+.98, 3.46, 3.6, .7, 1.45, mat("#a35c30", .35, coat=.5), .03)
    pts = telly(0, 3.9, 1.55, 1, mat("#8fb0ff", .3, emit=2.2)); light("AREA", (-.35, 3.5, 3.1), (-.35, -4, 2.2), 210, "#8fa8ff", 2.4, 1.9)
    # lamp, plant, pictures and a window
    cyl((-5.4, 4.6, 0), (-5.4, 4.6, .12), .6, mat("#e0a63c", .3, 1)); cyl((-5.4, 4.6, 0), (-5.4, 4.6, 4.2), .05, mat("#e0a63c", .3, 1)); cyl((-5.4, 4.6, 4.0), (-5.4, 4.6, 5.3), .95, mat("#ffc98a", .8, emit=2.4), .6, n=48); light("AREA", (-5.4, 4.3, 3.9), (-5.4, 4, 0), 160, "#ffb868", 1.2); light("AREA", (-5.4, 4.6, 5.4), (-5.4, 5, 9), 120, "#ffb868", 1)
    cyl((5.3, 4.4, 0), (5.3, 4.4, 1.0), .42, mat("#f2e6d0", .4), .58, n=48); R.seed(4)
    for i in range(22): t = i*2.4; h = R.uniform(1.6, 3.6); r = R.uniform(.5, 1.5); box(-.17, .17, -.02, .02, 0, h, mat("#2f8a4c", .5, coat=.3), .015, rot=(0, r*.45, t)).location = (5.3+math.cos(t)*r*.45, 4.4+math.sin(t)*r*.3, 1+h/2)
    for x, z, w, h, c in ((-3.2, 5.6, .8, .6, "#ffb52e"), (3.3, 5.5, .6, .8, "#2fb8c8")): box(x-w, x+w, 5.85, 6, z-h, z+h, mat("#f6ead6", .5), .03); box(x-w+.14, x+w-.14, 5.82, 5.9, z-h+.14, z+h-.14, mat(c, .7), .01)
    cyl((0, 5.9, 6.3), (0, 6, 6.3), .62, mat("#f6ead6", .5), n=64); cyl((0, 5.86, 6.3), (0, 5.92, 6.3), .54, mat("#2a1a5a", .6), n=64); box(-.03, .03, 5.8, 5.86, 6.3, 6.72, mat("#fff"+"fff", .5), 0); box(-.03, .03, 5.8, 5.86, 6.02, 6.34, mat("#ff4fa0", .5), 0, rot=(0, math.radians(-240), 0)).location = (-.14, 5.83, 6.22)  # eight o'clock
    # the back of the sofa, across the bottom
    fab = mat("#2fa39a", .9, noise=.12, nscale=5); [box(q-2.18, q+2.18, -4.6, -3.6, 0, 1.95, fab, .3) for q in (-4.4, 0, 4.4)]; [box(q-.75, q+.75, -4.8, -1.2, 0, 1.75, fab, .35) for q in (-6.9, 6.9)]
    light("AREA", (2, -9, 8), (1, 3, 2), 900, "#b79cff", 8, 5); light("AREA", (5.5, 1, 7.5), (4.5, 6, 3), 170, "#8f9cff", 3); camera((0, -12.6, 4.5), (0, 3, 2.75), 40); render(f"{out}/lounge.png", 1920, 1080, 85, spp, .35, pts=dict(pts, sofa=(0, -4.1, 1.95)))
else:
    s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"; s.world = bpy.data.worlds.new("w"); s.world.use_nodes = True; b = s.world.node_tree.nodes["Background"]; b.inputs[0].default_value = (*lin("#6a5aa8"), 1); b.inputs[1].default_value = .8
    if what == "set":
        pts = telly(0, 0, 0, 1, mat("#2a2f55", .2)); light("AREA", (-4, -8, 8), (0, 0, 1.5), 700, "#fff0dc", 5); light("AREA", (6, -6, 2), (0, 0, 1.5), 220, "#ff8ad0", 4); camera((0, -16, 1.9), (0, 0, 1.9), 100); render(f"{out}/set.png", 900, 820, 100, spp, 0, pts=pts)
    else:
        body, dark, chrome = mat("#3b3a52", .35, .3, coat=.6), mat("#15131f", .35, .3), mat("#c9cbe0", .2, 1)
        def head():
            box(-1.5, 1.7, -.7, .7, 3.6, 5.2, body, .14); box(-1.3, 1.5, -.74, .74, 3.85, 4.1, mat("#ff4fa0", .3, emit=.6), .02); box(.2, 1.9, -.45, .45, 5.2, 5.95, dark, .1)
            cyl((-1.4, 0, 4.4), (-2.5, 0, 4.4), .56, dark, .6, n=64, b=.03); cyl((-2.45, 0, 4.4), (-3.1, 0, 4.4), .66, dark, .84, n=64, b=.03); cyl((-3.04, 0, 4.4), (-3.12, 0, 4.4), .7, mat("#5a7cff", .05, .2, coat=1, emit=.25), n=64); torus((-1.9, 0, 4.4), .6, .05, chrome, (0, math.pi/2, 0))
            box(-1.1, -.5, -.2, .2, 5.2, 5.5, mat("#ff2038", .3, emit=1.6), .06)  # the light that says it's on air
            for y in (-.6, .6): cyl((1.6, y, 3.9), (2.9, y*1.2, 3.4), .06, chrome); cyl((2.7, y*1.2, 3.48), (3.2, y*1.2, 3.28), .11, dark)
        group(new(head), rot=(0, 0, math.radians(-24)))
        cyl((0, 0, 3.2), (0, 0, 3.65), .5, dark, .75, n=48, b=.04); cyl((0, 0, 1.2), (0, 0, 3.3), .2, chrome); cyl((0, 0, .4), (0, 0, 2.2), .38, body, .3, n=48, b=.03); cyl((0, 0, .32), (0, 0, .62), 1.3, body, 1.05, n=64, b=.06); torus((0, 0, 2.5), .75, .06, chrome); [ball((1.05*math.cos(t), 1.05*math.sin(t), .2), .2, dark) for t in (.5, 2.6, 4.7)]
        light("AREA", (-7, -8, 9), (0, 0, 3), 1100, "#e8dcff", 4); light("AREA", (6, 5, 6), (0, 0, 3), 900, "#ff5fb0", 3); light("AREA", (-6, 5, 3), (0, 0, 3), 600, "#4f8cff", 3); camera((0, -22, 4.2), (-.1, 0, 3.05), 108); render(f"{out}/cam.png", 1000, 1000, 100, spp, 0, pts=dict(tally=(-.8, -.2, 5.4)))
