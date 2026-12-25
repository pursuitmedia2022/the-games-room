# The squares up close: python closeups.py <haven|hall|audit|grow|payday|squares> <out.png> <scale%> <samples>
from models import *
mode, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); reset(); PTS = {}; q = random.Random(5); g = G()
def who(id, p, s, turn=0, tilt=0): return person(id, p, s, turn, False, tilt)
def big(fn, loc, s, turn=0): e = group(new(fn), loc, (0, 0, turn)); e.scale = (s, s, s); return e
def fly(n, x, y, z, s=1, seed=3):
    k = random.Random(seed); m = [M("#7fc07a", .7), M("#9ed497", .7), M("#5fa863", .7)]
    for i in range(n):
        me = bpy.data.meshes.new("n"); W, H = .17*s, .08*s; v = []; f = []; b = k.uniform(-.05, .05)*s
        for j in range(7): u = j/6*2-1; v += [(u*W, -H, b*u*u*3), (u*W, H, b*u*u*3+.01)]
        for j in range(6): f.append((j*2, j*2+2, j*2+3, j*2+1))
        me.from_pydata(v, [], f); me.materials.append(m[i % 3]); o = link(bpy.data.objects.new("n", me)); o.location = (k.uniform(*x), k.uniform(*y), k.uniform(*z)); o.rotation_euler = (k.uniform(0, 6), k.uniform(0, 6), k.uniform(0, 6))
def pile(x, y, z, r, h, n, s=1.4, seed=1):
    k = random.Random(seed); [wad(x+R*math.cos(a), y+R*.8*math.sin(a), z+max(0, 1-R/r)*h*k.uniform(.55, 1), s, k.uniform(0, 3)) for R, a in ((r*math.sqrt(k.random()), k.uniform(0, 6.3)) for _ in range(n))]
if mode == "haven":
    sea = M("#0f93b8", .05, bump=.3, nscale=1.4, c2="#23b6cc", coat=.6); box(-60, 60, -6, 120, -.4, 0, sea, 0); sand = M("#f3d59a", .95, noise=.13, nscale=7, bump=.25)
    ball((.4, 1.6, -.7), 1, M("#9beef0", .1, coat=.5, alpha=.75), (8.4, 4.6, .74), 64); ball((.4, 1.6, -.7), 1, M("#f6feff", .7), (7.6, 4.0, .765), 64); ball((.4, 1.6, -.72), 1, sand, (7.4, 3.85, 1.12), 72)
    palm(-4.4, 2.6, .1, 4.4, 4.2, 3, .2); palm(-3.1, 3.4, .1, 3.3, 3.4, 5, -.28); palm(5.6, 3.6, 0, 4.0, 3.8, 8, .12)
    # the safe, half buried and bursting
    st = M("#39434e", .28, metal=.7); e = group(new(lambda: (box(-1.05, 1.05, -.8, .8, 0, 2.1, st, .12), box(-.85, .85, -.84, -.78, .2, 1.9, M("#0c0e12", .6), .02), pile(0, -.75, .2, .8, 1.3, 40, 2.2, 4))), (2.3, 1.2, .1), (.1, .1, -.22))
    d = group(new(lambda: (box(-.95, .95, -.12, .12, 0, 1.95, st, .08), torus((0, -.16, .98), .42, .05, g, (math.pi/2, 0, 0)), [cyl((-.6*math.cos(a), -.2, .98-.6*math.sin(a)), (.6*math.cos(a), -.2, .98+.6*math.sin(a)), .045, g, n=12) for a in (.3, 1.35, 2.4)], cyl((0, -.12, .98), (0, -.3, .98), .14, g, n=24))), (4.05, -.1, .1), (.05, -.12, -1.0))
    pile(2.0, -.35, .22, 1.25, .75, 70, 2.3, 2); [coins(2.0+1.3*math.cos(i*1.1), -.75+.55*math.sin(i*1.1), .16, 3+i % 5, .15, i) for i in range(9)]; [bar(3.3+(i % 2)*.28, -1.0-.0*i, .12+.09*(i//2), 1.6, .15) for i in range(3)]
    # Chip Offshore and the Banker by the water
    w = M("#fff", .6)
    for x, c1, c2, r in ((-2.5, "#e0182e", "#fff6e6", .1), (-.35, "#1f8f8a", "#fff6e6", -.08)): group(new(lambda: ([box(-.75+k*.3, -.45+k*.3, -.95, .5, .42, .47, M(c1 if k % 2 else c2, .8), .01) for k in range(5)], [box(-.75+k*.3, -.45+k*.3, .45, .52, .42, 2.0, M(c1 if k % 2 else c2, .8), .01, rot=(-.38, 0, 0)) for k in range(5)], [cyl((a*.8, -.95, 0), (a*.8, .3, .55), .04, M("#a8743e", .7), n=10) for a in (-1, 1)])), (x, .6, .24), (0, 0, r))
    who("chip", (-2.5, .55, .62), .92, .12, -.05); who("banker", (-.35, .55, .62), .92, -.1, .05)
    cyl((-1.45, 1.5, 0), (-1.45, 1.5, 3.7), .045, w, n=10); [extr([(0, .62), (.78*math.sin(0)+0, .62)], 0, 0, w, 0) for _ in ()]
    n = 16; [(lambda me: (me.from_pydata([(-1.45, 1.5, 4.0)]+[(-1.45+1.75*math.cos((i+t)*2*math.pi/n), 1.5+1.75*math.sin((i+t)*2*math.pi/n), 3.25+.08*math.sin(math.pi*t)) for t in (0, .5, 1)], [], [(0, 1, 2), (0, 2, 3)]), me.materials.append(M("#e0182e" if i % 2 else "#fff6e6", .8)), link(bpy.data.objects.new("u", me))))(bpy.data.meshes.new("u")) for i in range(n)]
    for x in (-3.55, .75): cyl((x, -.1, .2), (x, -.1, .62), .2, M("#a8743e", .7), n=24); cyl((x, -.1, .62), (x, -.1, .95), .09, M("#ffb03a", .05, trans=.4, coat=1), .13, 20); cyl((x, -.1, .8), (x+.12, -.1, 1.2), .012, M("#e0182e", .4), n=8)
    s = group(new(lambda: (cyl((0, .03, -1.3), (0, .03, .5), .07, M("#8a5a30", .8), n=12), box(-.95, .95, -.05, .05, -.05, .85, M("#b98046", .8, noise=.3, nscale=5), .03, rot=(0, -.04, 0)), txt("NOTHING TO", (0, -.07, .58), .25, M("#fff6e0", .6)), txt("DECLARE", (0, -.07, .25), .34, M("#fff6e0", .6)))), (5.75, -.2, 1.2), (0, .03, -.12))
    yacht(-8.6, 16, -.05, 5); yacht(9.5, 26, -.05, 6); fly(46, (-1.5, 7), (-1.5, 3), (1.8, 5.2), 1.5); ball((22, 118, 21), 6, M("#ffeaa8", 1, emit=2.5), n=32)
    for x, y, z, s_ in ((-34, 120, 20, 3.4), (44, 120, 13, 3.2)): [ball((x+k*1.5*s_-3*s_, y, z+.5*s_*math.sin(k*2)), 1.15*s_*(1-.13*abs(k-2)), M("#fff2ea", 1), (1.25, .6, .7), 20) for k in range(5)]
    light("SUN", (-7, -8, 9), (0, 0, 0), 4.4, "#ffe2b8", 2); light("AREA", (1, -11, 4), (0, 0, 2), 900, "#ffd0b0", 5); sky([(0, "#ffe2a0"), (.06, "#ffc890"), (.16, "#8fdcf0"), (.5, "#2fa0e0"), (1, "#1f7ac8")], 1.0); camera((.6, -13.4, 3.4), (.6, 2, 2.1), 34); render(out, 1920, 1080, scale, spp, .1)
if mode == "hall":
    LIT[0] = .9; w = M("#e9dfcb", .55); tm = M("#cdbfa6", .5)
    for i in range(7): box(-7+i*.25, 7-i*.25, -1.2+i*.42, 6, i*.2-.2, i*.2, w, .015)
    box(-4.6, 4.6, 3.3, 7, 1.2, 6.2, w, .02); 
    for x in (-3.9, -2.4, 2.4, 3.9): cyl((x, 2.5, 1.35), (x, 2.5, 5.6), .33, w, .28, 40); torus((x, 2.5, 1.4), .36, .07, w); box(x-.44, x+.44, 2.06, 2.94, 5.55, 5.8, w, .03); [cyl((x+.32*math.cos(a), 2.5+.32*math.sin(a), 1.5), (x+.27*math.cos(a), 2.5+.27*math.sin(a), 5.5), .03, tm, n=8) for a in [math.pi+i*.45 for i in range(8)]]
    box(-4.9, 4.9, 1.95, 7, 5.8, 6.5, w, .03); extr([(-4.9, 0), (4.9, 0), (0, 1.9)], 1.95, 6.9, w, .03, at=(0, 0, 6.5)); txt("CITY HALL", (0, 1.9, 6.15), .52, g, "Federo", ex=.04); box(-1.15, 1.15, 3.2, 3.4, 1.2, 4.6, M("#4a2414", .4, coat=.6), .03); [box(x-.42, x+.42, 3.12, 3.24, z, z+.95, M("#6b3a1c", .4, coat=.6), .04) for x in (-.55, .55) for z in (1.5, 2.6, 3.55)]; [ball((x, 3.1, 2.6), .08, g, n=16) for x in (-.12, .12)]; box(-1.5, 1.5, -1.6, 3.2, 1.2, 1.215, M("#a0142a", .9), 0) if 0 else None
    for i in range(7): box(-1.3, 1.3, -1.24+i*.42, -.8+i*.42, i*.2-.0, i*.2+.012, M("#a0142a", .9), 0); box(-1.3, 1.3, -1.235+i*.42, -1.215+i*.42, i*.2-.2, i*.2+.012, M("#8c1024", .9), 0)
    [ (cyl((x, .5, .8), (x, .5, 2.6), .05, M("#17171c", .3, metal=.6), n=12), ball((x, .5, 2.8), .24, M("#ffe0a0", .4, emit=5), n=24), light("POINT", (x, .2, 2.8), (0, 0, 0), 90, "#ffca80", .3)) for x in (-5.0, 5.0)]
    who("mayor", (-.25, .1, .82), 1.22, .08); e = M("#d2a566", .8)
    group(new(lambda: (box(-.75, .75, -.06, .06, -.48, .48, e, .02), extr([(-.75, .48), (.75, .48), (0, 1.05)], .03, .06, M("#c29352", .85), .01), pile(0, 0, .42, .55, .22, 16, 2.0, 3), txt("FOR THE", (0, -.075, .1), .17, M("#5a3a18", .7)), txt("ROOF FUND", (0, -.075, -.14), .2, M("#5a3a18", .7)))), (2.15, -.55, 1.7), (-.12, .16, -.15)); fly(16, (1.0, 3.6), (-.9, .6), (2.4, 4.3), 1.5, 8)
    # a new luxury floor arriving by crane
    f = new(lambda: (box(-1.2, 1.2, -.9, .9, 0, .12, g, .02), box(-1.1, 1.1, -.8, .8, .12, 1.05, M("#1d2a3a", .06, coat=1), .01), [box(x-.42, x+.42, -.83, -.79, .2, .98, lit("#ffcf80", .55), .005) for x in (-.55, .55)], [box(x-.03, x+.03, -.86, -.78, .1, 1.08, g, .005) for x in (-1.1, 0, 1.1)], box(-1.25, 1.25, -.95, .95, 1.05, 1.18, g, .02), [cyl((x, -.85, 1.18), (x, -.85, 1.42), .015, g, n=8) for x in (-1.1, -.55, 0, .55, 1.1)], cyl((-1.15, -.85, 1.42), (1.15, -.85, 1.42), .02, g, n=8), [ball((x, -.3, 1.36), .2, M("#3f9f45", .9), n=14) for x in (-.8, .8)], [cyl((x, 0, 1.18), (0, 0, 2.3), .015, M("#222", .4), n=6) for x in (-1.1, 1.1)], cyl((0, 0, 2.3), (0, 0, 9), .025, M("#222", .4), n=8), ball((0, 0, 2.3), .1, M("#f0b93a", .4), n=14)))
    group(f, (-3.4, -.35, 3.0), (0, .06, .22)); box(-40, 40, -14, -1.2, -.4, -.2, M("#23262f", .35, coat=.4), 0); city_ = 0
    r = random.Random(3); [bld(x, 13+r.random()*5, 0, 2.6, 2, h, M("#141a30", .5), int(h/1), 4, i) for i, (x, h) in enumerate([(-12, 8), (-9, 11), (-6.4, 7), (7, 9), (9.8, 12), (12.8, 8)])]
    rx = who("rhett", (3.75, .35, .6), .82, -.25); 
    light("SPOT", (-2, -9, 9), (0, .5, 2), 2600, "#ffe6c0", .6, spot=44, blend=.7); light("AREA", (7, -7, 6), (0, 1, 2), 420, "#ffc8d0", 5); light("AREA", (-8, -5, 7), (0, 2, 3), 700, "#a0b0ff", 5); light("AREA", (0, -1, .9), (0, 3, 5), 90, "#ffc070", 6, 1); sky([(0, "#d9688a"), (.2, "#6a3f92"), (1, "#15184a")], .7); camera((0, -11.6, 2.7), (0, 1.5, 2.95), 33); render(out, 1920, 1080, scale, spp, .1)
if mode == "audit":
    m = M("#5d6873", .4, metal=.6); m2 = M("#75818d", .4, metal=.5); k = M("#1c2026", .5); box(-20, 20, -12, 9, -.2, 0, M("#20282a", .25, coat=.6), 0); box(-20, 20, 5.2, 5.4, 0, 14, M("#26302f", .8), 0)
    def cab(x, y, n, w=1.15):
        box(x-w/2, x+w/2, y, y+1.0, 0, n*.78+.1, m, .03)
        for i in range(n):
            z = .08+i*.78; op = q.random() < .13; d = .45 if op else 0; box(x-w/2+.06, x+w/2-.06, y-.05-d, y+.02, z, z+.7, m2, .02); box(x-.16, x+.16, y-.1-d, y-.04-d, z+.42, z+.48, k, .01); box(x-.18, x+.18, y-.065-d, y-.045-d, z+.54, z+.64, M("#f4ecd4", .7), 0)
            if op: [box(x-w/2+.12, x+w/2-.12, y-.45+j*.07, y-.41+j*.07, z+.4, z+.85+q.random()*.12, M(("#e8d29a", "#f4ead2", "#d9b878")[j % 3], .8), .003) for j in range(6)]
    for i in range(17): x = -9.8+i*1.22; cab(x, 3.6-.0*abs(x), 5+(i*7) % 5 if abs(x) > 2 else 8)
    for x, y, n in ((-6.6, 1.6, 4), (-7.8, .8, 3), (6.6, 1.6, 5), (7.85, .7, 3)): cab(x, y, n)
    wd = M("#4a2412", .25, coat=.8, noise=.3, nscale=2); box(-3.2, 1.6, .4, 2.2, 0, 1.5, wd, .05); box(-3.4, 1.8, .2, 2.35, 1.5, 1.68, wd, .05); [box(-3.0+j*1.55, -1.7+j*1.55, .34, .42, .2, 1.35, M("#5a2e18", .3, coat=.8), .04) for j in range(3)]
    who("audrey", (-.9, 1.3, 1.62), 1.5, .0); pl = M("#f6f1e2", .8)
    for x, n in ((-2.9, 22), (1.2, 13)): [box(x-.38+q.uniform(-.05, .05), x+.38+q.uniform(-.05, .05), .55, 1.35, 1.68+i*.055, 1.68+i*.055+.05, pl if i % 4 else M("#e8d29a", .8), .005) for i in range(n)]
    # Rex in the chair, a lamp in his face, and the giant glass
    who("rex", (3.55, -1.15, .75), 1.12, -.42); cyl((3.55, -.8, 0), (3.55, -.8, .75), .1, k, n=16); cyl((3.55, -.85, .68), (3.55, -.85, .78), .75, M("#7a1420", .5), n=40, b=.03); cyl((3.55, -.8, 0), (3.55, -.8, .06), .6, k, n=32)
    group(new(lambda: (torus((0, 0, 0), 1.5, .13, g, (math.pi/2, 0, 0)), extr([(-1.05, .35), (-.55, 1.1), (-.3, 1.22), (-1.12, .02)], -.01, .01, M("#ffffff", .1, alpha=.28), 0), cyl((-1.12, 0, -1.12), (-1.4, 0, -1.4), .13, g, n=20), cyl((-1.4, 0, -1.4), (-2.7, 0, -2.7), .16, M("#2a120c", .3, coat=1), .22, 28))), (3.45, -2.35, 2.05), (0, .0, -.12))
    cyl((1.4, .6, 1.68), (1.4, .6, 1.74), .28, k, n=28); tube([(1.4, .6, 1.72), (1.25, .6, 2.6), (1.8, .5, 3.3), (2.2, .2, 3.35)], .035, k); lathe([(.1, .0), (.14, .05), (.42, .42), (.4, .42), (.1, .06)], M("#1f8a50", .25, coat=1), (2.2, .2, 3.4), 32, (2.35, 0, .85)); ball((2.36, .05, 3.2), .13, M("#fff0c0", .4, emit=8), n=18); light("SPOT", (2.38, 0, 3.2), (3.6, -1.2, 1.6), 260, "#fff0c0", .1, spot=70, blend=.5)
    for i in range(40): o = box(-.2, .2, -.27, .27, 0, .008, pl, 0); o.location = (q.uniform(-7, 7), q.uniform(-3.2, .1), .005+i*.0008); o.rotation_euler = (0, 0, q.uniform(0, 6))
    light("SPOT", (-1, -3, 11), (-.9, 1.2, 2), 2800, "#e6f0ff", .5, spot=46, blend=.6); light("AREA", (-9, -6, 6), (0, 1, 2), 800, "#8ad0c0", 5); light("AREA", (9, -7, 6), (2, 0, 2), 1100, "#ffc890", 4); light("AREA", (0, 1, 9), (0, 5, 3), 500, "#8fd8c0", 8, 2); sky([(0, "#24403c"), (1, "#16282a")], .7); camera((.6, -12.8, 3.6), (.6, 1.2, 2.75), 34); render(out, 1920, 1080, scale, spp, .1)
if mode == "grow":
    # one tatty street, five stages: the owner's floors pile up on top of the pawnshop
    LIT[0] = .62; own = "#ec3c96"; box(-60, 60, -20, 40, -.62, -.6, M("#0c3a28", .5, coat=.3), 0); gl = M("#223248", .05, coat=1); pk = M(own, .3, coat=.8); wh = M("#f6f1e6", .4, coat=.4)
    def lux(z, w=2.0, d=1.35, y=.25, k=0):
        box(-w/2, w/2, y-d/2, y+d/2, z, z+.12, g, .02); box(-w/2+.1, w/2-.1, y-d/2+.12, y+d/2-.1, z+.12, z+.9, gl, .01)
        for i in range(4): x = -w/2+.1+(i+.5)*(w-.2)/4; box(x-(w-.2)/8+.03, x+(w-.2)/8-.03, y-d/2+.1, y-d/2+.13, z+.17, z+.86, lit("#ffd58a", (.75, .95, .6, .85)[(i+k) % 4]), .003)
        for i in range(5): x = -w/2+.1+i*(w-.2)/4; box(x-.02, x+.02, y-d/2+.06, y-d/2+.14, z+.1, z+.9, g, .004)
        [cyl((-w/2+.06+i*(w-.12)/8, y-d/2+.02, z+.1), (-w/2+.06+i*(w-.12)/8, y-d/2+.02, z+.32), .01, g, n=6) for i in range(9)]; cyl((-w/2+.05, y-d/2+.02, z+.32), (w/2-.05, y-d/2+.02, z+.32), .014, g, n=8); [ball((x, y-d/2+.06, z+.2), .09, M("#3f9f45", .9), n=12) for x in (-w/2+.2, w/2-.2)]
    X = [-7.3, -3.65, 0, 3.65, 7.3]
    for i, x in enumerate(X):
        def s():
            box(-1.55, 1.55, -1.45, 1.35, -.6, -.12, g if i else M("#6b4a2a", .6), .06); box(-1.48, 1.48, -1.38, 1.28, -.14, 0, M("#c8702e", .3, coat=.8), .04); txt(("$6K", "$25K", "$75K", "$205K", "$280K")[i], (0, -1.47, -.36), .3, M("#17100a", .4), ex=.01)
            e = group(new(pawnshop), (0, .25, 0)); e.scale = (2.1, 2.1, 2.1) if i == 0 else (2.1, 2.1, 2.1)
            for j in range(min(i, 3)): 
                pass
        def shop(top): bld(0, .3, 0, 1.75, 1.1, 1.05, M("#9a4a30", .8), 1, 3, 3, trim=M("#e8d8b8", .7)); awning(0, -.25, .9, 1.75, "#1f7a4a", "#f4ead2", 9, .3); box(-.24, .24, -.28, -.22, 0, .62, M("#3a2014", .5), .01); cyl((.72, -.32, .7), (.72, -.32, 1.0), .015, g, n=8); [ball((.72+dx, -.36, z), .1, g, n=20) for dx, z in ((-.12, .7), (.12, .7), (0, .55))]; [box(-.62+a, -.32+a, -.29, -.27, .38, .42, M("#8a5a30", .8), .003, rot=(0, r, 0)) for a in (0,) for r in (.6, -.6)] if top == 0 else None
        def st():
            box(-1.55, 1.55, -1.45, 1.35, -.6, -.12, M("#2a1710", .25, coat=1), .06); box(-1.6, 1.6, -1.5, 1.4, -.16, -.08, g, .03); box(-1.48, 1.48, -1.38, 1.28, -.1, .0, M("#c8702e", .3, coat=.8), .04); txt(("$6K", "$25K", "$75K", "$205K", "$280K")[i], (0, -1.5, -.36), .34, M("#fff6de", .4, emit=.6), ex=.012); shop(i); z = 1.1
            for j in range(min(i, 3)): lux(z, 1.95-.0*j, 1.3, .3, j); z += .98
            if i == 0: cyl((-1.1, -1.0, 0), (-1.1, -1.0, 1.15), .035, M("#fff", .5), n=10); extr([(0, 0), (.75, -.18), (0, -.42)], -.01, .01, pk, 0, at=(-1.1, -1.0, 1.15)); [ball((x, y, .1), .12, M("#23232a", .35, coat=.6), (1, 1, .9), 16) for x, y in ((1.0, -.8), (1.2, -.6), (.85, -.55))]
            if 0 < i < 4: box(-1.0, 1.0, -.38, 1.0, z, z+.1, g, .02); cyl((.0, .3, z), (0, .3, z+.8), .03, g, n=10); extr([(0, 0), (.62, -.16), (0, -.36)], -.01, .01, pk, 0, at=(0, .3, z+.8))
            if i == 4:
                box(-1.0, 1.0, -.38, 1.0, z, z+.1, g, .02)
                for a, w, h in ((0, 1.5, 1.0), (1, 1.15, .95)): lux(z+.1+a*1.0, w, .95, .3, a); 
                z += 2.1; box(-.75, .75, -.25, .85, z, z+.12, g, .02); person("tiffany", (0, .25, z+.12), .78); [cyl((x, -.3, z-.2), (x, -1.3 if 0 else -.3, z), .03, g, n=8) for x in ()]; txt("TIFFANY TOWERS", (0, -.4, 1.03), .175, lit("#ff6ab8", 2.2), ex=.02)
                [ (cyl((x, -1.15, 0), (x, -1.15, .5), .025, g, n=10), ball((x, -1.15, .53), .05, g, n=12)) for x in (-1.2, -.4, .4, 1.2)]; [tube([(a+(.8)*t, -1.15, .45-.5*t*(1-t)) for t in (0, .25, .5, .75, 1)], .03, pk) for a in (-1.2, .4)]
        group(new(st), (x, 0, 0))
    im = bpy.data.images.load("/tmp/k/bg-sunset.png"); m = bpy.data.materials.new("bg"); m.use_nodes = True; nt = m.node_tree; b_ = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; nt.links.new(t.outputs[0], b_.inputs["Emission Color"]); b_.inputs["Emission Strength"].default_value = .6; b_.inputs["Base Color"].default_value = (0, 0, 0, 1)
    me = bpy.data.meshes.new("bg"); me.from_pydata([(-24, 24, -5), (24, 24, -5), (24, 24, 22), (-24, 24, 22)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], "uv", c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); link(bpy.data.objects.new("bg", me))
    light("AREA", (-7, -11, 11), (0, 0, 2), 2600, "#ffe6c4", 5); light("AREA", (9, -9, 7), (2, 0, 2), 1100, "#ffb0d8", 5); light("AREA", (4, 8, 9), (2, 0, 3), 1500, "#9ac0ff", 6); light("SPOT", (7.3, -6, 13), (7.3, 0, 4), 1500, "#fff0d0", .5, spot=34, blend=.6); sky([(0, "#123c30"), (.3, "#0f3a34"), (1, "#0a1e24")], .9); camera((0, -24, 5.6), (0, 0, 3.3), 42.5); render(out, 1920, 1080, scale, spp, .05)
if mode == "squares":
    S = bpy.context.scene; ids = [0, 9, 16, 25, 1, 3, 4, 6, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24, 26, 28, 30, 31, 5, 13, 21, 27, 2, 11, 7, 29]; LIT[0] = 1.1; k, n = int(os.environ["ROW"]), 6; S.render.film_transparent = True
    for j, i in enumerate(ids[k*6:k*6+6]): x = (j-2.5)*1.5; box(x-.58, x+.58, -.56, .52, -.16, 0, M(COLS[i], .22, coat=.9), .05); (i in (0, 9, 16, 25)) and box(x-.62, x+.62, -.6, .56, -.2, -.06, g, .04); cell(i, (x, 0, 0), 1)
    light("AREA", (-4, -9, 9), (0, 0, 0), 1100, "#ffecd4", 4); light("AREA", (6, -5, 5), (0, 0, 0), 380, "#c0d0ff", 4); light("AREA", (0, 6, 7), (0, 0, 0), 700, "#ffe0b0", 5); sky([(0, "#5a6478"), (1, "#8a9ab8")], .6); c = camera((0, -20, 11), (0, 0, .48), 50); c.data.type = "ORTHO"; c.data.ortho_scale = 9.1; render(out, 1950, 420, scale, spp, .1)
