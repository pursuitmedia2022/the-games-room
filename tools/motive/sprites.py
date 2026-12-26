# Cut-out pictures for the Motive game: python sprites.py <out> <samples> names...   (characters, "<id>-t" = talking, and the six weapons)
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD, HD+"/../one-take-story"]
from rooms import *; import rooms
out, spp, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
def trifle():
    g = M("#e8f6ff", .03, trans=.95, coat=1); y0 = 0
    for c, h in (("#7a1430", .3), ("#f3cf6a", .28), ("#c97a3c", .26), ("#d6304a", .24), ("#fff6e4", .22)): cyl((0, 0, .75+y0), (0, 0, .75+y0+h), .92+y0*.12, M(c, .4, coat=.4), .95+y0*.12, 64); y0 += h
    cyl((0, 0, .7), (0, 0, 2.1), .99, g, 1.16, 64); cyl((0, 0, .06), (0, 0, .7), .13, g, .2); cyl((0, 0, 0), (0, 0, .08), .62, g); w = M("#fffaf0", .6)
    for i in range(9): a = i*2*math.pi/9; [ball((.78*math.cos(a), .78*math.sin(a), 2.05+k*.13), .25-k*.07, w, n=20) for k in range(3)]
    for r, n in ((.4, 5), (0, 1)): [ball((r*math.cos(i*1.257), r*math.sin(i*1.257), 2.2+(.4-r)*.5), .3, w, n=24) for i in range(n)]
    ball((0, -.1, 2.72), .19, M("#c8102a", .1, coat=1)); torus((.1, -.1, 2.95), .16, .018, M("#3a6a24", .5), (1.57, 0, 0)); s = M("#6cff5a", .3, emit=1.4)
    for a, z in ((-.5, 2.05), (.25, 1.95), (.75, 2.15)): cyl((a, -1.12, z), (a, -1.1, z-.6), .05, s, .09, 16); ball((a, -1.1, z-.62), .1, s, n=16)
    fr = group(new(lambda: (cyl((0, 0, -.02), (0, 0, .02), .3, M("#f6efdc", .6), n=40), [ball((q*.09, -.0, .035), .05, M("#17120f", .4), n=12) for q in (-1, 1)], ball((0, .05, .03), .19, M("#17120f", .5), (.0, 0, 0)))), (0, -1.2, 1.35), (math.pi/2, 0, 0))
    [cyl((q*.24, -1.24, .98), (-q*.24, -1.24, 1.12), .035, M("#17120f", .5), n=10) for q in (-1, 1)]
def cigar():
    b = M("#6b3a1c", .7, noise=.35, nscale=6); cyl((-1.7, 0, .5), (1.3, 0, .5), .36, b, .4, 48); ball((-1.7, 0, .5), .36, b, (.6, 1, 1)); cyl((-.75, 0, .5), (-.25, 0, .5), .4, M("#c0152b", .3, coat=1), n=48); cyl((-.8, 0, .5), (-.75, 0, .5), .41, GOLD(), n=48); cyl((-.25, 0, .5), (-.2, 0, .5), .41, GOLD(), n=48); ball((-.5, -.36, .5), .15, GOLD(), (1, .3, 1))
    cyl((1.28, 0, .5), (1.42, 0, .5), .4, M("#9a9690", .95, noise=.4, nscale=9), .36, 40); ball((1.4, 0, .5), .33, M("#ff5a14", .6, emit=1.6), (.4, 1, 1)); r = random.Random(2); y = M("#ffb020", .5, emit=1.8)
    for i in range(16): a = r.uniform(-1.1, 1.1); L = r.uniform(.5, 1.15); p = (1.5+math.cos(a)*.15, -.05, .5+math.sin(a)*.3); q = (1.5+math.cos(a)*L, -.05, .5+math.sin(a)*L); cyl(p, q, .035, y if i % 2 else M("#ff5a10", .5, emit=1.5), .005, 8); ball(q, .05, y, n=8)
def lampw():
    g = GOLD(); torus((0, 0, 1.0), 1.25, .08, g); torus((0, 0, 1.75), .7, .06, g); cyl((0, 0, .7), (0, 0, 2.7), .09, g); ball((0, 0, .75), .24, g); ball((0, 0, 2.2), .2, g); cr = M("#d8efff", .04, trans=.75, coat=1); f = M("#ffd890", .4, emit=9); w = M("#fff6e0", .6)
    for i in range(10):
        a = i*math.pi/5; p = (1.25*math.cos(a), 1.25*math.sin(a)); cyl((*p, 1.02), (*p, 1.42), .075, w, n=16); ball((*p, 1.56), .1, f, (1, 1, 1.7), 14); cyl((*p, 1.0), (0, 0, 2.15), .025, g, n=8); [ball((*p, .84-k*.19), .075-.012*k, cr, (1, 1, 1.4), 14) for k in range(3)]
        for t in (.25, .5, .75): b = (i+t)*math.pi/5; ball((1.25*math.cos(b), 1.25*math.sin(b), .9-.35*math.sin(math.pi*t)), .055, cr, n=12)
    [ball((0, 0, .45-k*.22), .15-k*.035, cr, (1, 1, 1.4), 18) for k in range(3)]
    for i in range(4): torus((0, 0, 2.8+i*.17), .1, .03, g, (math.pi/2, 0, (i % 2)*math.pi/2))
def sword():
    b = M("#2f5c9a", .18, metal=.35, coat=1); v = M("#d8e4ea", .25, metal=.3, coat=1); wd = M("#5a2a14", .3, coat=.9)
    box(-1.5, 1.35, .3, .48, .35, 1.75, wd, .16); box(-.5, .35, .24, .32, .42, .6, GOLD(), .03)
    for i in range(44): t = i/43; r = .1+.36*math.sin(math.pi*min(1, t*.93+.07))**.8; x = -1.15+t*2.0; ball((x, 0, 1.15+.12*math.sin(t*3)), r, b, (.62, .62, 1), 24); ball((x, -.03, 1.02+.12*math.sin(t*3)), r*.9, v, (.62, .64, .85), 24)
    cyl((.85, 0, 1.17), (2.5, 0, 1.42), .13, M("#3a4a5e", .25, metal=.5), .012, 24); [cyl((-1.2, 0, 1.15), (-1.75, 0, 1.15+q*.62), .1, b, .03, 16) for q in (-1, 1)]
    for i in range(9): cyl((-.55+i*.1, 0, 1.5), (-.85+i*.12, 0, 2.12-i*.055), .07, b, .02, 10)
    ball((.72, -.27, 1.3), .12, M("#fff", .2, coat=1), n=20); ball((.75, -.37, 1.31), .06, M("#111", .2, coat=1), n=16); cyl((.1, -.25, .98), (-.25, -.5, .62), .13, b, .03, 14)
def piano():
    k = M("#121216", .1, coat=1); g = GOLD(); w = M("#fbf7ea", .25, coat=.6)
    me = bpy.data.meshes.new("p"); o = [(-1.5, -1), (1.5, -1), (1.5, .3), (1.25, .75), (.6, .95), (.3, 1.5), (-.1, 2.2), (-.7, 2.5), (-1.3, 2.3), (-1.5, 1.8)]; n = len(o)
    def slab(z0, z1, m, s=1): e = bpy.data.meshes.new("p"); e.from_pydata([(x*s, y*s, z) for z in (z0, z1) for x, y in o], [], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]); e.materials.append(m); q = link(bpy.data.objects.new("p", e)); return bev(q, .05)
    slab(1.05, 1.55, k); slab(1.5, 1.56, g, .93); l = slab(0, .07, k); l.location = (-1.5, 0, 1.62); l.data.transform(__import__("mathutils").Matrix.Translation((1.5, 0, 0))); l.rotation_euler = (0, -.75, 0)
    cyl((1.1, .3, 1.55), (.62, .3, 3.35), .03, g, n=10); box(-1.42, 1.42, -1.5, -1, 1.05, 1.22, k, .04); box(-1.3, 1.3, -1.46, -1.02, 1.22, 1.29, w, .0)
    for i in range(1, 22): box(-1.3+i*2.6/22-.006, -1.3+i*2.6/22+.006, -1.47, -1.02, 1.22, 1.295, k, 0); (i % 7 not in (3, 0)) and box(-1.3+i*2.6/22-.035, -1.3+i*2.6/22+.035, -1.3, -1.02, 1.29, 1.35, k, .01)
    [box(a, a+.13, -1.5, -1, 1.05, 1.42, k, .03) for a in (-1.5, 1.37)]; box(-.75, .75, -.62, -.56, 1.6, 2.15, k, .03, rot=(-.25, 0, 0))
    for x, y in ((-1.2, -.8), (1.2, -.8), (-.8, 1.9)): cyl((x, y, .12), (x, y, 1.1), .1, k, .16, 24); ball((x, y, .1), .1, g, n=16)
# the intro film's props (site/js/lib/mofilm.js)
def cake():
    w = M("#fff3e2", .55); p = M("#e0527e", .4, coat=.5); cyl((0, 0, 0), (0, 0, .08), 1.75, GOLD(), n=64)
    for z, r, h in ((.08, 1.45, .8), (.88, 1.0, .7), (1.58, .6, .55)):
        cyl((0, 0, z), (0, 0, z+h), r, w, n=64); torus((0, 0, z+.09), r, .09, p); torus((0, 0, z+h), r-.06, .11, p); n = int(r*11)
        for i in range(n): a = i*2*math.pi/n; ball((r*math.cos(a), r*math.sin(a), z+h-.14-.13*(i % 2)), .1, p, (1, 1, 1.5), 16)
        for i in range(n): a = (i+.5)*2*math.pi/n; ball((r*1.01*math.cos(a), r*1.01*math.sin(a), z+h*.42), .055, M(("#f2b632", "#3f8f7a", "#4a6fc0")[i % 3], .3, coat=.6), n=12)
    for i in range(5): a = i*1.2566+.3; x, y = .34*math.cos(a), .34*math.sin(a); cyl((x, y, 2.1), (x, y, 2.6), .05, M(("#3f8f7a", "#c8102a", "#4a6fc0", "#f2b632", "#7a3fa0")[i], .4), n=14); ball((x, y, 2.74), .075, M("#ffb648", .4, emit=3), (1, 1, 1.9), 14)
def teacup():
    w = M("#fbf6ec", .18, coat=1); g = GOLD(); r = M("#c8405e", .4); cyl((0, 0, 0), (0, 0, .1), .75, w, 1.25, 64); torus((0, 0, .1), 1.25, .03, g); cyl((0, 0, .1), (0, 0, .2), .42, w, n=48); cyl((0, 0, .2), (0, 0, .95), .45, w, .82, 64); torus((0, 0, .95), .82, .03, g); cyl((0, 0, .9), (0, 0, .94), .77, M("#8a4a1c", .1, coat=1), n=48)
    torus((.86, 0, .6), .24, .055, w, (math.pi/2, 0, 0)); [ball((x, -.66+abs(x)*.12, .58+z), .085, r, n=14) for x, z in ((0, 0), (-.13, .06), (.13, .06), (-.07, -.1), (.07, -.1))]; ball((0, -.74, .58), .055, g, n=12)
def puff():
    p = M("#ffc4d6", .95); r = random.Random(4); ball((0, 0, .7), .78, p, (1.05, 1, .78), 40)
    for i in range(210): a, b = r.uniform(0, 6.283), math.acos(r.uniform(-1, 1)); ball((.8*math.sin(b)*math.cos(a), .78*math.sin(b)*math.sin(a), .7+.6*math.cos(b)), .13, p, n=8)
    torus((0, 0, 1.28), .3, .07, GOLD()); cyl((0, 0, 1.25), (0, 0, 1.7), .09, GOLD(), n=20); ball((0, 0, 1.82), .19, M("#c8102a", .1, coat=1))
def duster():
    r = random.Random(3); cyl((0, 0, 0), (0, 0, 1.7), .1, M("#5a2a14", .3, coat=.8), n=20); ball((0, 0, 0), .16, GOLD()); cyl((0, 0, 1.6), (0, 0, 1.85), .16, GOLD(), .2, 24)
    for i in range(90): a, t = r.uniform(0, 6.283), r.uniform(0, 1); u = .25+.62*math.sin(math.pi*min(1, t*.8+.15)); z = 1.9+t*1.5; ball((u*math.cos(a)*.75, u*math.sin(a)*.75, z), .24, M(("#f4c04a", "#ffd878", "#e89a2c")[i % 3], .95), (.6, .6, 1.6), 12)
def bowl():
    g = M("#cfe6f2", .05, trans=.8, coat=1); cyl((0, 0, .7), (0, 0, 2.1), .99, g, 1.16, 64); torus((0, 0, 2.1), 1.16, .05, g); cyl((0, 0, .06), (0, 0, .7), .13, g, .2); cyl((0, 0, 0), (0, 0, .1), .62, g); s = M("#6cff5a", .3, emit=1.4); w = M("#fffaf0", .6)
    ball((0, 0, .82), .7, w, (1, 1, .2)); [cyl((a, -1.08, z), (a, -1.05, z-.45), .05, s, .09, 16) for a, z in ((-.5, 1.7), (.3, 1.4))]; [ball((a, -1.0, z), .13, w, (1, .4, .8), 14) for a, z in ((.6, 1.75), (-.2, 1.2), (.15, 1.95))]
    fr = group(new(lambda: (cyl((0, 0, -.02), (0, 0, .02), .3, M("#f6efdc", .6), n=40), [ball((q*.09, 0, .035), .05, M("#17120f", .4), n=12) for q in (-1, 1)], ball((0, .05, .03), .19, M("#17120f", .5), (0, 0, 0)))), (0, -1.2, 1.35), (math.pi/2, 0, 0))
WEAP = dict(cake=(cake, 4.0, 4.0, 1.45, .2), teacup=(teacup, 3.0, 2.0, .5, .3), puff=(puff, 2.4, 2.6, 1.0, .1), duster=(duster, 2.4, 4.2, 1.75, 0), bowl=(bowl, 3.0, 3.6, 1.1, .25), salmon=(lambda: salmon(0, 0, .9, 1.35, (0, -.15, 0)), 3.9, 2.4, .9, 0), cigar=(cigar, 5.6, 2.8, .55, 0), trifle=(trifle, 3.0, 3.6, 1.5, .25), chandelier=(lampw, 3.6, 4.0, 1.5, .1), swordfish=(sword, 4.8, 2.8, 1.2, 0), piano=(piano, 4.6, 4.2, 1.7, .35))
for nm in names if __name__ == "__main__" else ():
    reset(); rooms._m.clear(); rooms._sh.clear(); import cast; cast._c.clear(); sky([(0, "#8a7a80"), (1, "#5a5068")], .55); s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
    if nm in WEAP: fn, w, h, cz, up = WEAP[nm]; fn(); px = 150; z = cz; rx = -.0; look = (0, -30*math.cos(up), cz+30*math.sin(up)); g = 1.6
    else: t = nm.endswith("-t"); cast.person(nm[:-2] if t else nm, (0, 0, 0), 1, 0, t); w, h, z = 3.8, 5.5, 2.55; px = 200; look = (0, -40, 2.9); g = 1
    light("AREA", (-5, -9, 8), (0, 0, z), 1150*g, "#ffe8cc", 4); light("AREA", (6, -6, 4), (0, 0, z), 300*g, "#b8c8ff", 4); light("AREA", (0, 5, 7), (0, 0, z), 900*g, "#ffd8a8", 5, 2); light("AREA", (-6, 3, 3), (0, 0, z), 260*g, "#ffb070", 3)
    c = camera(look, (0, 0, z), 50); c.data.type = "ORTHO"; c.data.ortho_scale = max(w, h); render(f"{out}/{nm}.png", int(w*px), int(h*px), 100, spp)
