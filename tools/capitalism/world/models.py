# A small 3D model for every square of Greedwich. Each stands on z=0, about 1 wide, and faces the camera (-y).
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD+"/../../motive", HD+"/../../one-take-story"]
from rooms import *; import rooms
FT = os.environ.get("FONTS", "/tmp/k/f"); LIT = [1.6]
def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    """like kit.py's, but leaves groups inside the group as they are"""
    e = link(bpy.data.objects.new("e", None)); S = set(objs)
    for o in objs:
        if o.parent is None or o.parent not in S: o.parent = e
    e.location = loc; e.rotation_euler = rot; return e
def G(): return M("#ffd04e", .22, metal=1)
def lit(c="#ffcf70", k=1): return M(c, .4, emit=round(LIT[0]*k, 2))
_f = {}
def txt(s, p, size, m, font="OS800", rot=(math.pi/2, 0, 0), ex=.02, align="CENTER", bev=0):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; f = bpy.data.fonts.load(f"{FT}/{font}{'' if font == 'OS800' else '-Regular'}.ttf", check_existing=True); c.font = f; c.size = size; c.extrude = ex; c.bevel_depth = bev; c.align_x = align; c.align_y = "CENTER"; c.materials.append(m); o = link(bpy.data.objects.new("t", c)); o.location = p; o.rotation_euler = rot; return o
def extr(pts, y0, y1, m, b=.01, sx=1, at=(0, 0, 0)):
    """a flat outline (x, z) given depth in y"""
    n = len(pts); a = sum(pts[i][0]*pts[(i+1) % n][1]-pts[(i+1) % n][0]*pts[i][1] for i in range(n)); pts = pts if a > 0 else pts[::-1]
    me = bpy.data.meshes.new("x"); me.from_pydata([(x*sx, y, z) for y in (y0, y1) for x, z in pts], [], [tuple(range(n)), tuple(range(n, 2*n))[::-1]]+[(i, n+i, n+(i+1) % n, (i+1) % n) for i in range(n)]); me.materials.append(m); me.validate(); o = link(bpy.data.objects.new("x", me)); o.location = at; return bev(o, b)
def lathe(pr, m, p=(0, 0, 0), n=48, rot=None):
    v = [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z) for r, z in pr for i in range(n)]; f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(pr)-1) for i in range(n)]
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*len(f)); me.materials.append(m); o = link(bpy.data.objects.new("l", me)); o.location = p
    if rot: o.rotation_euler = rot
    return o
def tube(pts, r, m, n=12): 
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new("NURBS"); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 3
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    c.materials.append(m); c.use_fill_caps = True; return link(bpy.data.objects.new("c", c))
def bld(x, y, z, w, d, h, wall, rows=3, cols=3, seed=1, glass="#20304a", trim=None, lc="#ffcf70", p=.55, side=True):
    """a block with windows on its front and sides; some are lit"""
    r = random.Random(seed); box(x-w/2, x+w/2, y-d/2, y+d/2, z, z+h, wall, .012); W, H = w/cols, h/rows
    for j in range(rows):
        for i in range(cols): c = (x-w/2+(i+.5)*W, z+(j+.5)*H); box(c[0]-W*.3, c[0]+W*.3, y-d/2-.008, y-d/2+.01, c[1]-H*.3, c[1]+H*.3, lit(lc, r.choice([.5, .8, 1.1])) if r.random() < p else M(glass, .1, coat=1), 0)
        if side:
            n = max(1, round(d/W))
            for s in (-1, 1):
                for i in range(n): c = y-d/2+(i+.5)*d/n; box(x+s*w/2-.01, x+s*w/2+.008*s if s > 0 else x+s*w/2+.01, c-d/n*.3, c+d/n*.3, z+(j+.5)*H-H*.3, z+(j+.5)*H+H*.3, lit(lc, .8) if r.random() < p else M(glass, .1, coat=1), 0) if s > 0 else box(x-w/2-.008, x-w/2+.01, c-d/n*.3, c+d/n*.3, z+(j+.5)*H-H*.3, z+(j+.5)*H+H*.3, lit(lc, .8) if r.random() < p else M(glass, .1, coat=1), 0)
    if trim: box(x-w/2-.02, x+w/2+.02, y-d/2-.02, y+d/2+.02, z+h, z+h+.035, trim, .008)
def awning(x, y, z, w, a, b, n=7, d=.16):
    for i in range(n): q = x-w/2+i*w/n; o = extr([(0, 0), (w/n, 0), (w/n, .02), (0, .02)], -d, 0, M(a if i % 2 else b, .6), .003); o.location = (q, y, z); o.rotation_euler = (.55, 0, 0)
def notes(x, y, z, n=8, r=.2, seed=2, s=1):
    q = random.Random(seed); m = [M("#7fc07a", .7), M("#9ed497", .7), M("#5fa863", .7)]
    for i in range(n): a = q.uniform(0, 6.3); R = r*math.sqrt(q.random()); o = box(-.08*s, .08*s, -.038*s, .038*s, 0, .006, m[i % 3], 0); o.location = (x+R*math.cos(a), y+R*math.sin(a), z+i*.004+.004); o.rotation_euler = (q.uniform(-.25, .25), q.uniform(-.25, .25), q.uniform(0, 3))
def wad(x, y, z, s=1, rot=0, n=1):
    for i in range(n): o = box(-.11*s, .11*s, -.055*s, .055*s, 0, .05*s, M("#86c47f", .7), .006); o.location = (x, y, z+.026*s+i*.052*s); o.rotation_euler = (0, 0, rot+i*.12); b = box(-.028*s, .028*s, -.057*s, .057*s, -.002, .053*s, M("#f4ead0", .6), .004); b.location = o.location; b.rotation_euler = o.rotation_euler
def coins(x, y, z, n=6, r=.07, seed=0):
    q = random.Random(seed+n)
    for i in range(n): cyl((x+q.uniform(-.006, .006), y+q.uniform(-.006, .006), z+i*.024), (x, y, z+i*.024+.022), r, G(), n=28, b=.003)
def bar(x, y, z, s=1, rot=0):
    o = extr([(-.09, 0), (.09, 0), (.065, .07), (-.065, .07)], -.16, .16, G(), .008); o.location = (x, y, z); o.scale = (s, s, s); o.rotation_euler = (0, 0, rot); return o
def palm(x, y, z, h=1.0, s=1, seed=1, lean=.25):
    q = random.Random(seed); t = M("#a0703c", .85); n = 9
    for i in range(n): f = i/n; g = (i+1)/n; cyl((x+lean*h*f*f, y, z+h*f), (x+lean*h*g*g, y, z+h*g+.01), (.055-.022*f)*s, t, (.066-.022*f)*s, 14)
    top = (x+lean*h, y, z+h)
    for i in range(9):
        a = i*2*math.pi/9+q.uniform(-.2, .2); m = M("#2f9e46" if i % 2 else "#4cba57", .6); L = .55*s; v = []; f = []; N = 14
        for k in range(N+1): u = k/N; r = u*L; zz = (.2*math.sin(u*2.1)-.42*u*u)*s; w = .1*s*math.sin(math.pi*min(1, .12+u*.88))*(1 if k % 2 else .55); v += [(r, -w, zz-w*.4), (r, 0, zz), (r, w, zz-w*.4)]
        for k in range(N): b = k*3; f += [(b, b+1, b+4, b+3), (b+1, b+2, b+5, b+4)]
        me = bpy.data.meshes.new("f"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("f", me)); o.location = top; o.rotation_euler = (0, 0, a)
    for i in range(3): ball((top[0]+.05*s*math.cos(i*2.1), top[1]+.05*s*math.sin(i*2.1)-.02, top[2]-.05*s), .042*s, M("#70421e", .5), n=14)
def flames(x, y, z, s=1, n=5, seed=1):
    q = random.Random(seed)
    for i in range(n):
        a = q.uniform(-.16, .16)*s; h = q.uniform(.22, .42)*s*(1-abs(a)/s*1.6)
        for r, k, c, e in ((.085, 1, "#ff2a00", .16), (.055, .7, "#ff7a00", .35), (.03, .45, "#ffc420", .8)): lathe([(r*s*max(.02, math.sin(math.pi*(t/8)**.6)**.9), h*k*t/8) for t in range(9)], M(c, .6, emit=e), (x+a, y+q.uniform(-.05, .05)-(1-k)*.08*s, z), 14)
def person_pin(c, x, y, z, s=.1): cyl((x, y, z), (x, y+.03*s*10, z), s, M(c, .4), n=24)
def heels(c="#e0182e"): pass

# ---- the streets ----
def pawnshop():
    bld(0, .12, 0, .8, .5, .5, M("#9a4a30", .8), 1, 3, 3, trim=M("#e8d8b8", .7)); awning(0, -.13, .42, .8, "#1f7a4a", "#f4ead2"); box(-.12, .12, -.15, -.12, 0, .3, M("#3a2014", .5), .005); g = G(); cyl((0, -.05, .52), (0, -.05, .98), .02, g, n=12); cyl((-.26, -.05, .94), (.26, -.05, .94), .02, g, n=12)
    for x, z in ((-.24, .78), (.24, .78), (0, .7)): cyl((x, -.05, z), (x, -.05, .94), .012, g, n=8); ball((x, -.07, z), .115, g, n=28)
def payday_loan():
    box(-.4, .4, -.12, .36, 0, .46, M("#3b1a5e", .4, coat=.6), .03); box(-.3, .3, -.14, -.1, .1, .34, M("#12081f", .1, coat=1), .01); wad(-.12, -.17, .1, .8); wad(.12, -.17, .1, .8, .3); [cyl((x, -.16, .09), (x, -.16, .35), .008, G(), n=8) for x in (-.24, -.12, 0, .12, .24)]
    txt("$", (0, .1, .86), .72, lit("#ff3fa4", 1.6), ex=.035); torus((0, .1, .84), .34, .022, lit("#2fe6ff", 1.6), (math.pi/2, 0, 0)); cyl((0, .12, .44), (0, .12, .54), .03, M("#222", .4), n=12)
def bin_fire():
    g = M("#2f6b46", .45, metal=.4); extr([(-.36, .06), (.36, .06), (.44, .5), (-.44, .5)], -.24, .24, g, .015); box(-.47, .47, -.27, .27, .47, .53, g, .012); [cyl((x, y-.02, .05), (x, y+.02, .05), .05, M("#15151a", .5), n=16) for x in (-.28, .28) for y in (-.18, .18)]; [box(x-.02, x+.02, -.265, -.23, .1, .46, M("#24543a", .5), .004) for x in (-.24, 0, .24)]
    box(-.4, .4, -.2, .2, .48, .5, M("#1a1210", .9), 0); notes(0, 0, .52, 9, .3, 4, 1.1); flames(0, 0, .5, 1.45, 7, 3)
    for x, r in ((.52, .1), (.6, .07)): ball((x, -.16, r*.8), r, M("#23232a", .35, coat=.6), (1, 1, .9), 18)
def vape():
    bld(0, .14, 0, .66, .42, .5, M("#c7ccd2", .5), 1, 3, 5, trim=M("#8a4df0", .4)); o = new(lambda: (cyl((0, 0, 0), (0, 0, .62), .1, M("#2ad1c4", .15, metal=.5, coat=1), n=28, b=.01), cyl((0, 0, .62), (0, 0, .7), .1, G(), .055, 28), cyl((0, 0, .7), (0, 0, .82), .05, M("#17171c", .3), n=20), cyl((0, -.1, .36), (0, -.112, .36), .035, lit("#ff5ad0", 1.6), n=16))); group(o, (-.08, -.08, .42), (0, .28, 0))
    for x, z, r in ((.24, 1.28, .13), (.38, 1.36, .16), (.52, 1.28, .12), (.36, 1.2, .12)): ball((x, 0, z), r, M("#f3eefc", .9), n=22)
def toast():
    c = M("#e9e2d2", .18, coat=1); o = box(-.4, .4, -.2, .26, .05, .56, c, .11); o.modifiers[0].segments = 6; box(-.36, .36, -.16, .22, 0, .07, M("#1c1c20", .4), .02); [box(-.28, .28, y-.045, y+.045, .53, .568, M("#101014", .5), .004) for y in (-.05, .12)]
    for y, z, t in ((-.05, .62, -.06), (.12, .7, .05)):
        g = new(lambda: (extr([(-.22, -.2), (.22, -.2), (.22, .08), (.27, .14), (.24, .24), (.12, .28), (-.12, .28), (-.24, .24), (-.27, .14), (-.22, .08)], -.04, .04, M("#a8642a", .8), .015), extr([(-.18, -.17), (.18, -.17), (.18, .08), (.21, .14), (.18, .2), (.1, .23), (-.1, .23), (-.18, .2), (-.21, .14), (-.18, .08)], -.046, -.03, M("#eabf78", .85, noise=.15, nscale=12), .005))); group(g, (0, y, z), (0, t, 0))
    box(.4, .46, -.02, .08, .34, .4, M("#1c1c20", .4), .01); cyl((-.2, -.21, .22), (-.2, -.24, .22), .06, G(), n=20); txt("ARTISAN", (.1, -.215, .23), .1, M("#c0702a", .5), ex=.006)
def mews():
    for i, (x, c) in enumerate(((-.3, "#d9a0a8"), (0, "#9fc3c9"), (.3, "#e8d29a"))): bld(x, .16, 0, .29, .4, .52, M(c, .7), 2, 2, i+2, side=False); extr([(-.17, 0), (.17, 0), (0, .17)], -.05, .37, M("#4a4e58", .7), .005, at=(x, 0, .52))
    k = M("#f7f3ea", .3, coat=.8); cyl((.12, -.2, 0), (.12, -.2, .42), .13, k, .17, 32); cyl((.12, -.2, .1), (.12, -.2, .28), .143, M("#b98352", .7), .158, 32); cyl((.12, -.2, .42), (.12, -.2, .47), .18, M("#3a2a22", .4), .16, 32); txt("OAT", (.12, -.365, .19), .1, k, ex=.004); [box(-.3+i*.12-.02, -.3+i*.12+.02, -.32, -.29, 0, .16, M("#fff", .6), .004) for i in range(3)]
def hangover():
    bld(-.06, .2, 0, .6, .34, .44, M("#5a2030", .7), 2, 3, 8, lc="#ff9a5a"); gl = M("#dff0ff", .03, trans=.9, coat=1); o = new(lambda: (lathe([(.02, .4), (.34, .82), (.345, .82), (.03, .38), (.022, .04), (.2, .0), (.2, -.01), (.0, -.01)], gl), lathe([(.0, .43), (.02, .43), (.25, .71), (0, .71)], M("#b8e34a", .1, coat=1, emit=.25)), ball((.05, -.05, .74), .07, M("#7a9a2a", .4), n=18), cyl((-.18, -.05, .86), (.22, -.05, .68), .01, G(), n=8), ball((-.18, -.05, .86), .03, M("#e0182e", .3), n=12))); e = group(o, (.12, -.12, .0), (0, -.16, 0)); e.scale = (1.15, 1.15, 1.15)
    for x, y in ((-.36, -.2), (-.26, -.3)): cyl((x, y, 0), (x, y, .2), .05, M("#2c6b3a", .1, coat=1), n=18); cyl((x, y, .2), (x, y, .34), .05, M("#2c6b3a", .1, coat=1), .018, 18)
def velvet():
    bld(0, .2, 0, .8, .36, .66, M("#1b1322", .4, coat=.6), 2, 4, 4, lc="#ff4a6a", p=.4, trim=G()); box(-.13, .13, .0, .03, 0, .36, M("#0a0a0e", .2, coat=1), .005); box(-.17, .17, -.01, .015, .36, .4, lit("#ff2a4a", 1.8), .005); box(-.12, .12, -.42, .02, 0, .012, M("#c0122a", .85), 0); g = G(); txt("VIP", (0, .0, .52), .17, lit("#ffd080", 1.6), ex=.012)
    for s in (-1, 1):
        P = [(s*.18, -.36), (s*.18, -.04), (s*.42, -.36)]
        for x, y in P: cyl((x, y, 0), (x, y, .24), .014, g, n=10); ball((x, y, .26), .028, g, n=14); cyl((x, y, 0), (x, y, .02), .045, g, n=16)
        for a, b in ((P[0], P[1]), (P[0], P[2])): tube([(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, .23-.3*t*(1-t)) for t in (0, .25, .5, .75, 1)], .018, M("#c0122a", .7))
def shame():
    r = M("#e0142c", .12, coat=1); k = M("#2a0a10", .4); n = 20; prof = []   # one giant stiletto, seen from the side
    for i in range(n+1): t = i/n; x = -.42+t*.86; z = .02+.5*(max(0, (t-.33)/.67))**1.35 if t > .33 else .02; w = .09+.05*math.sin(math.pi*min(1, t*1.5)) if t < .66 else .085+.02*(t-.66); h = .1+.09*math.sin(math.pi*min(1, t/.4)*.5) if t < .4 else .19+.13*max(0, (t-.55)/.45); prof.append((x, z, w, h))
    v = []; f = []; m = 14
    for x, z, w, h in prof:
        for j in range(m): a = 2*math.pi*j/m; v.append((x, math.cos(a)*w, z+max(0, math.sin(a))*h*1.0+min(0, math.sin(a))*.02))
    f = [(i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j) for i in range(n) for j in range(m)]+[tuple(range(m))[::-1], tuple(range(n*m, n*m+m))]; me = bpy.data.meshes.new("s"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*len(f)); me.materials.append(r); o = link(bpy.data.objects.new("s", me)); d = o.modifiers.new("s", "SUBSURF"); d.levels = d.render_levels = 1
    ball((.1, 0, .33), .16, k, (1.6, .52, .55), 24, (0, -.55, 0)); cyl((.4, 0, .56), (.36, 0, 0), .075, r, .02, 20); ball((-.2, -.09, .17), .05, G(), (1.2, .5, 1), 18)
    bld(-.1, .34, 0, .8, .2, .4, M("#7a2438", .7), 2, 5, 6, lc="#ffb080"); cyl((-.42, .2, 0), (-.42, .2, .9), .015, M("#222", .4), n=8); ball((-.42, .16, .92), .05, lit("#ffe0a0", 3), n=14)
def insider():
    bld(0, .14, 0, .56, .42, .8, M("#1f4a44", .5), 4, 3, 7, p=.35); b = M("#15151a", .25, coat=1); [cyl((x, -.1, .44), (x, -.07, .44), .13, b, n=32) for x in (-.15, .15)]; box(-.06, .06, -.09, -.07, .44, .48, b, .004); f = M("#3a3f4a", .75); cyl((0, .1, .8), (0, .1, .83), .46, f, n=40, b=.01); lathe([(.3, .83), (.28, 1.04), (.24, 1.12), (.12, 1.08), (0, 1.07)], f, (0, .1, 0)); cyl((0, .1, .84), (0, .1, .9), .305, M("#0f0f13", .5), n=40)
def bonus():
    bld(0, .24, 0, .74, .26, .62, M("#2f8f76", .3, coat=.8), 4, 5, 9, p=.6, trim=G()); st = M("#e8e2d4", .5); lathe([(0, 0), (.34, 0), (.34, .1), (.29, .1), (.29, .07), (0, .07)], st, (0, -.14, 0)); g = M("#1d5a34", .08, coat=1); cyl((0, -.14, .06), (0, -.14, .42), .1, g, n=28); cyl((0, -.14, .42), (0, -.14, .56), .1, g, .04, 28); cyl((0, -.14, .56), (0, -.14, .68), .042, G(), n=20); cyl((0, -.14, .14), (0, -.14, .32), .104, M("#f4ead0", .6), n=28); q = random.Random(4)
    for i in range(12): a = i*.524; r = .22+q.random()*.08; tube([(0, -.14, .7), (r*.5*math.cos(a), -.14+r*.5*math.sin(a), .98+q.random()*.1), (r*math.cos(a), -.14+r*math.sin(a), .78)], .013, M("#ffe9a8", .1, emit=.5)); ball((r*1.05*math.cos(a), -.14+r*1.05*math.sin(a), .72-q.random()*.2), .026, G(), (1, .4, 1), 12)
    for i in range(9): a = i*.7; coins(.24*math.cos(a), -.14+.24*math.sin(a), .07, 2, .04, i)
def parachute():
    bld(-.02, .16, 0, .5, .36, .62, M("#27705c", .3, coat=.8), 4, 3, 11, trim=G()); c = (.12, -.1, .92); n = 24
    for i in range(8):
        a0, a1 = i*math.pi/4, (i+1)*math.pi/4; v = []; f = []; N = 6
        for j in range(N+1):
            t = j/N*math.pi/2
            for k in range(4): a = a0+(a1-a0)*k/3; b = 1+.05*math.sin(math.pi*k/3); v.append((c[0]+.36*math.sin(t)*math.cos(a)*b, c[1]+.36*math.sin(t)*math.sin(a)*b, c[2]+.26*math.cos(t)))
        for j in range(N):
            for k in range(3): f.append((j*4+k, (j+1)*4+k, (j+1)*4+k+1, j*4+k+1))
        me = bpy.data.meshes.new("p"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*len(f)); me.materials.append(G() if i % 2 else M("#fff0c0", .5)); link(bpy.data.objects.new("p", me)); tube([(c[0]+.36*math.cos(a0), c[1]+.36*math.sin(a0), c[2]), (c[0], c[1], c[2]-.4)], .005, M("#fff", .6))
    box(c[0]-.12, c[0]+.12, c[1]-.05, c[1]+.05, c[2]-.57, c[2]-.4, M("#4a2614", .4, coat=.6), .015); tube([(c[0]-.04, c[1], c[2]-.4), (c[0], c[1], c[2]-.36), (c[0]+.04, c[1], c[2]-.4)], .01, G())
def trustfund():
    w = M("#efe6d2", .6); bld(0, .2, 0, .8, .34, .4, w, 2, 5, 5, trim=G()); extr([(-.26, 0), (.26, 0), (0, .16)], -.02, .3, w, .008, at=(0, 0, .43)); [cyl((x, -.02, 0), (x, -.02, .42), .025, w, n=14) for x in (-.22, -.08, .08, .22)]; box(-.3, .3, -.1, .04, 0, .035, w, .005); s = M("#dfe6ee", .08, metal=1); o = new(lambda: (ball((0, 0, .86), .16, s, (1, .28, 1.35), 32), tube([(0, .0, .66), (0, .01, .4), (0, 0, .0)], .025, s), ball((0, 0, 0), .045, s, (1, .5, 1.4), 16))); group(o, (.3, -.24, .1), (0, .22, 0))
def polo():
    gr = M("#3f9a4a", .9, noise=.25, nscale=9); cyl((0, 0, 0), (0, 0, .03), .46, gr, n=48); w = M("#f7f2e6", .6); bld(0, .24, .03, .6, .24, .26, w, 1, 4, 5); extr([(-.36, 0), (.36, 0), (.2, .17), (-.2, .17)], .1, .38, M("#2f4f9a", .6), .005, at=(0, 0, .29)); wd = M("#c99a58", .4, coat=.6)
    for s in (-1, 1): cyl((s*.3, -.2, .06), (-s*.27, -.2, 1.02), .018, wd, n=12); g = new(lambda: cyl((-.13, 0, 0), (.13, 0, 0), .055, M("#a8482c", .3, coat=1), n=20, b=.01)); group(g, (-s*.29, -.2, 1.05), (0, s*.55, 0))
    ball((0, -.3, .11), .09, M("#fff", .3, coat=1), n=24); cyl((.36, -.02, 0), (.36, -.02, .7), .01, w, n=8); extr([(0, 0), (.2, -.06), (0, -.13)], -.004, .004, M("#e0182e", .7), 0, at=(.36, -.02, .7))
def nepotism():
    b = M("#2f62c8", .3, coat=.6); bld(0, .2, 0, .72, .34, .84, M("#8fa3bd", .5), 4, 4, 12, trim=G()); box(-.2, .2, -.1, .04, 0, .62, M("#f4ead2", .6), .01); box(-.15, .15, -.12, -.08, .02, .56, b, .008); ball((.1, -.14, .28), .025, G(), n=14); txt("VP", (0, -.125, .42), .14, G(), ex=.006); g = M("#f7d9a8", .5); lathe([(0, 0), (.1, 0), (.11, .04), (.1, .26), (.05, .32), (.0, .32)], M("#eef6ff", .08, trans=.5, coat=1), (.32, -.24, 0), 28); cyl((.32, -.24, .02), (.32, -.24, .18), .095, M("#fffaf0", .4), n=24); cyl((.32, -.24, .3), (.32, -.24, .36), .08, G(), n=24); ball((.32, -.24, .4), .05, M("#e8a070", .5), (1, 1, 1.3), 18)
def yacht(x=0, y=0, z=0, s=1):
    def f(): w = M("#fbfaf6", .15, coat=1); n = M("#16264a", .2, coat=1); extr([(-.42, .02), (.32, .02), (.54, .2), (-.46, .2)], -.12, .12, w, .03); extr([(-.43, .02), (.33, .02), (.4, .08), (-.445, .08)], -.124, .124, n, .02); extr([(-.32, .2), (.24, .2), (.14, .32), (-.32, .32)], -.09, .09, w, .015); extr([(-.29, .235), (.17, .235), (.12, .29), (-.29, .29)], -.094, .094, M("#16202e", .06, coat=1), .004); extr([(-.24, .32), (.06, .32), (0, .42), (-.24, .42)], -.07, .07, w, .012); extr([(-.21, .345), (.02, .345), (0, .39), (-.21, .39)], -.074, .074, M("#16202e", .06, coat=1), .003); cyl((-.14, 0, .42), (-.18, 0, .58), .01, w, n=8); torus((-.17, 0, .54), .04, .006, G())
    e = group(new(f), (x, y, z)); e.scale = (s, s, s); return e
def loophole():
    cyl((0, 0, 0), (0, 0, .03), .47, M("#1a86a8", .08, coat=1), n=48); g = G(); torus((0, .02, .42), .36, .055, g, (math.pi/2, 0, 0)); yacht(-.02, -.06, .03, .95); box(-.46, -.34, .1, .3, 0, .12, M("#8a5a30", .7), .01); [cyl((x, .24, 0), (x, .24, .2), .025, M("#6b4322", .8), n=10) for x in (-.42, .42)]
def ivory():
    w = M("#f6efdf", .35, coat=.5); lathe([(.3, 0), (.3, .05), (.24, .1), (.2, .3), (.185, .8), (.2, .9), (.27, .95), (.27, 1.0), (0, 1.0)], w, n=40); [box(-.02, .02, -.02, .02, 0, .14, M("#2a3040", .2, emit=0), .004).__setattr__("location", (.19*math.cos(a), .19*math.sin(a), z)) for a, z in ((-1.9, .35), (-1.2, .55), (-1.57, .75), (-2.2, .62))]; [box(-.035, .035, -.03, .03, 0, .08, w, .005).__setattr__("location", (.24*math.cos(i*math.pi/4), .24*math.sin(i*math.pi/4), 1.04)) for i in range(8)]; lathe([(.17, 1.0), (.17, 1.1), (.0, 1.42)], M("#7a4de0", .4), n=32); ball((0, 0, 1.44), .03, G(), n=14)
    tube([(-.42, -.26, .02), (-.3, -.3, .22), (-.1, -.3, .3), (.1, -.33, .18), (.16, -.34, .05)], .05, w)
def egospire(face=None):
    g = G(); w = M("#1a1a22", .2, coat=1); bld(0, .08, 0, .66, .5, .3, w, 2, 4, 2, trim=g); bld(0, .08, .33, .48, .38, .4, w, 3, 3, 3, trim=g); bld(0, .08, .76, .32, .26, .4, w, 3, 2, 4, trim=g); lathe([(.14, 0), (.12, .08), (.05, .16), (.03, .3), (.0, .62)], g, (0, .08, 1.19), 24)
    for s in (-1, 1):
        for x, z, h in ((.33, .33, .22), (.24, .76, .2), (.16, 1.19, .16)): cyl((s*x, -.1, z-.02), (s*x, -.1, z+h), .022, g, .0, 10)
    cyl((0, -.13, .55), (0, -.17, .55), .15, g, n=40, b=.008); ball((-.045, -.175, .58), .016, w, n=10); ball((.045, -.175, .58), .016, w, n=10); tube([(-.07, -.175, .51), (0, -.18, .48), (.07, -.175, .51)], .009, w)
# ---- the four Bigs ----
def tobacco():
    b = M("#8a3a24", .8); bld(-.12, .14, 0, .6, .4, .36, b, 2, 4, 3, p=.7); extr([(-.31, 0), (-.11, .12), (-.11, 0)], -.06, .34, M("#5a5a62", .6), .004, at=(0, 0, .36)); extr([(-.11, 0), (.09, .12), (.09, 0)], -.06, .34, M("#5a5a62", .6), .004, at=(.0, 0, .36))
    p = M("#f7f3ea", .6); cyl((.32, .06, 0), (.32, .06, .3), .11, M("#d99a4a", .7), n=28); cyl((.32, .06, .3), (.32, .06, .92), .11, p, n=28); cyl((.32, .06, .92), (.32, .06, .98), .108, M("#ff5a14", .6, emit=2.2), n=28); cyl((.32, .06, .28), (.32, .06, .31), .113, G(), n=28)
    for x, z, r in ((.34, 1.1, .08), (.26, 1.22, .11), (.38, 1.34, .13), (.24, 1.45, .1)): ball((x, .06, z), r, M("#cfcad2", .95), n=20)
def pharma():
    o = M("#ff8a1c", .06, trans=.35, coat=1); cyl((0, .06, 0), (0, .06, .74), .3, o, n=48, b=.02); w = M("#fbfaf6", .4); cyl((0, .06, .74), (0, .06, .94), .33, w, n=48, b=.02); [box(-.012, .012, -.01, .01, .76, .92, M("#d8d8dc", .5), .002).__setattr__("location", (.332*math.cos(i*.2618), .06+.332*math.sin(i*.2618), .84)) for i in range(24)]
    s = lathe([(.304, .18), (.304, .56)], w, (0, .06, 0), 64); txt("$$$", (0, -.252, .42), .17, M("#1f9a6a", .5), ex=.004); box(-.14, .14, -.254, -.248, .24, .28, M("#c8ccd2", .5), 0)
    for x, y, r, c in ((-.36, -.26, .5, "#e0182e"), (.34, -.28, -.6, "#2488dc"), (.02, -.4, .1, "#1fae83")):
        dx, dy = math.cos(r)*.07, math.sin(r)*.07; a, b2 = (x-dx, y-dy, .055), (x+dx, y+dy, .055); m = M(c, .15, coat=1); k = M("#fff", .15, coat=1); cyl(a, (x, y, .055), .053, m, n=20); cyl((x, y, .055), b2, .053, k, n=20); ball(a, .053, m, n=18); ball(b2, .053, k, n=18)
def oil():
    r = M("#c8371e", .4, coat=.4); k = M("#0c0a0f", .05, coat=1); H = 1.0
    for a in (-1, 1):
        for b in (-1, 1): cyl((a*.26, b*.2+.06, 0), (a*.05, b*.04+.06, H), .02, r, n=10)
    for j in range(5):
        t0, t1 = j/5, (j+1)/5; f = lambda t: (.26-.21*t, .2-.16*t)
        (x0, y0), (x1, y1) = f(t0), f(t1)
        for a in (-1, 1): cyl((a*x0, -y0+.06, t0*H), (-a*x1, -y1+.06, t1*H), .011, r, n=8); cyl((a*x0, y0*-a+.06, t0*H), (a*x1, y1*a+.06, t1*H), .011, r, n=8)
        cyl((-x1, -y1+.06, t1*H), (x1, -y1+.06, t1*H), .012, r, n=8)
    cyl((0, .06, 0), (0, .06, H+.12), .04, k, n=14); ball((0, .06, H+.2), .1, k, (1.2, 1.2, .9), 20); q = random.Random(3)
    for i in range(9): a = i*.698; R = .22+.06*q.random(); tube([(0, .06, H+.16), (R*.6*math.cos(a), .06+R*.6*math.sin(a), H+.34), (R*math.cos(a), .06+R*math.sin(a), H+.05)], .03, k); ball((R*1.05*math.cos(a), .06+R*1.05*math.sin(a), H-.04-.1*q.random()), .034, k, (.9, .9, 1.4), 12)
    cyl((0, .06, 0), (0, .06, .015), .44, k, n=40)
    for x, y in ((.36, -.26), (.24, -.34)): cyl((x, y, 0), (x, y, .22), .075, M("#2a5aa8", .3, metal=.3), n=20, b=.006); [torus((x, y, z), .076, .007, M("#1d3f78", .3)) for z in (.07, .15)]
def tech():
    k = M("#10131c", .15, coat=1); bld(0, .12, 0, .5, .38, .66, k, 6, 4, 9, lc="#38dcff", p=.75); cyl((0, .1, .66), (0, .1, .78), .05, M("#8a93a2", .3, metal=.8), n=16); ball((0, .06, 1.0), .23, M("#f4f6fa", .12, coat=1), n=40); cyl((0, -.15, 1.0), (0, -.17, 1.0), .12, lit("#38b6ff", .9), n=36); cyl((0, -.165, 1.0), (0, -.182, 1.0), .055, k, n=28); ball((.04, -.185, 1.04), .018, lit("#fff", 2), n=10); [torus((0, .06, 1.0), .3+i*.05, .008, lit("#38dcff", 1.4), (.5+i*.5, .3*i, 0)) for i in range(2)]
# ---- corners, cards and taxes ----
def payday():
    r = M("#8a1a24", .3, coat=.8); g = G(); extr([(-.42, 0), (.42, 0), (.42, .2), (.34, .28), (-.34, .28), (-.42, .2)], -.28, .28, g, .012); extr([(-.36, .28), (.36, .28), (.3, .62), (-.3, .62)], -.02, .26, r, .015); box(-.3, .3, -.02, .22, .6, .66, g, .01); [cyl((-.22+i*.11, -.1-j*.07, .28+.0), (-.22+i*.11, -.12-j*.07, .33-j*.02), .035, M("#fbf6e6", .3, coat=1), n=16) for i in range(5) for j in range(2)]
    box(-.3, .3, -.4, -.26, .06, .17, M("#3a2416", .5), .006); wad(-.16, -.36, .15, .8); wad(.06, -.36, .15, .8, .2); wad(.2, -.35, .15, .7, -.2)
    t = extr([(-.2, 0), (.2, 0), (.2, .3), (.08, .37), (0, .4), (-.08, .37), (-.2, .3)], -.012, .012, M("#fff6dc", .6), .003, at=(0, .1, .66)); txt("$", (0, .08, .84), .3, M("#1f8f4a", .5), ex=.004); cyl((.42, -.05, .2), (.56, -.05, .42), .018, g, n=10); ball((.56, -.05, .44), .045, r, n=16)
    for x, y, z, a in ((-.4, -.2, .86, .5), (.4, -.1, .98, -.7), (-.24, 0, 1.18, 1.1), (.22, -.1, 1.26, .2)): o = box(-.1, .1, -.048, .048, 0, .008, M("#86c47f", .7), 0); o.location = (x, y, z); o.rotation_euler = (a, .5-a*.4, a)
def haven():
    cyl((0, 0, 0), (0, 0, .03), .5, M("#17b3c6", .06, coat=1), n=56); torus((0, 0, .03), .42, .02, M("#f2fdff", .5)); ball((0, 0, .02), .4, M("#f4d79a", .9, noise=.12, nscale=14), (1, 1, .28), 40); palm(-.14, .1, .1, .82, .82, 3, .14); palm(.04, .16, .1, .6, .66, 5, -.2)
    m = M("#39434e", .3, metal=.6); g = G(); e = group(new(lambda: (box(-.15, .15, -.12, .12, 0, .3, m, .02), cyl((0, -.12, .15), (0, -.14, .15), .07, g, n=28), [cyl((-.09*math.cos(a), -.15, .15-.09*math.sin(a)), (.09*math.cos(a), -.15, .15+.09*math.sin(a)), .009, g, n=8) for a in (0, 1.05, 2.1)])), (.17, -.1, .07), (.08, .14, -.25)); wad(-.13, -.24, .08, .8, .4, 2); wad(-.26, -.12, .08, .7, 1.2); coins(.0, -.3, .06, 4, .045); coins(.34, -.2, .04, 3, .04)
def cityhall():
    w = M("#efe7d6", .55); g = G()
    for i in range(3): box(-.48+i*.03, .48-i*.03, -.34+i*.05, .36, i*.04, i*.04+.04, w, .004)
    box(-.36, .36, .0, .32, .12, .5, w, .008); [cyl((x, -.12, .12), (x, -.12, .46), .03, w, n=18) for x in (-.33, -.2, -.07, .07, .2, .33)]; box(-.4, .4, -.18, .34, .46, .53, w, .008); extr([(-.4, 0), (.4, 0), (0, .17)], -.17, .1, w, .008, at=(0, 0, .53)); cyl((0, .12, .53), (0, .12, .72), .19, w, n=36); [box(-.02, .02, -.01, .01, 0, .13, lit("#ffcf70", 1), 0).__setattr__("location", (.19*math.cos(a), .12+.19*math.sin(a), .63)) for a in [-math.pi/2+i*.5 for i in range(-3, 4)]]
    lathe([(.21*math.cos(t*math.pi/16), .72+.24*math.sin(t*math.pi/16)) for t in range(9)], g, (0, .12, 0), 40); cyl((0, .12, .95), (0, .12, 1.08), .025, g, .0, 12); e = M("#d2a566", .8); o = group(new(lambda: (box(-.2, .2, -.02, .02, -.13, .13, e, .008), tube([(-.19, -.025, .12), (0, -.03, -.01), (.19, -.025, .12)], .005, M("#8a6230", .8)), wad(0, 0, .1, 1))), (.22, -.32, .22), (-.25, .18, 0)); box(-.07, .07, -.01, .02, .12, .36, M("#4a2414", .4), .004)
def audit():
    m = M("#6b7580", .35, metal=.6); r = M("#c0182c", .5)
    for x, h in ((-.26, .62), (.02, .8), (.28, .5)):
        box(x-.125, x+.125, .04, .34, 0, h, m, .01); n = max(2, round(h/.2))
        for i in range(n): z = (i+.5)*h/n; box(x-.105, x+.105, .02, .045, z-h/n*.4, z+h/n*.4, M("#7f8a96", .35, metal=.5), .006); box(x-.03, x+.03, .0, .03, z-.012, z+.012, M("#22262c", .4), .004)
    box(-.02, .24, -.14, .06, .3, .34, M("#7f8a96", .35, metal=.5), .004); [box(0+i*.035, .03+i*.035, -.12, .04, .34, .47, M(("#e8d29a", "#f4ead2")[i % 2], .8), .002) for i in range(6)]
    g = G(); torus((-.12, -.24, .56), .24, .035, g, (math.pi/2, 0, 0)); cyl((-.12, -.235, .56), (-.12, -.245, .56), .22, M("#dff2ff", .02, trans=.92, coat=1), n=48); cyl((.05, -.24, .39), (.3, -.24, .08), .035, M("#2a1410", .35, coat=.8), .045, 20); cyl((.045, -.24, .395), (.09, -.24, .34), .042, g, n=18)
    cyl((-.3, .2, .62), (-.3, .2, .76), .02, M("#222", .4), n=10); ball((-.3, .2, .8), .07, M("#ff2030", .3, emit=2.2), n=18)
def stealth():
    k = M("#14161c", .25, coat=.8); cyl((0, .02, 0), (0, .02, .02), .3, M("#0c0d12", .5), n=32)   # a stealth bomber made of a tax demand, hanging over a pile of your money
    me = bpy.data.meshes.new("b"); P = [(0, -.46), (.56, .1), (.4, .2), (.26, .1), (.12, .24), (0, .14), (-.12, .24), (-.26, .1), (-.4, .2), (-.56, .1)]; n = len(P); v = [(x, y, 0) for x, y in P]+[(x*.3, y*.4-.04, .11) for x, y in P]+[(x*.3, y*.4-.04, -.07) for x, y in P]; f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[((i+1) % n, i, 2*n+i, 2*n+(i+1) % n) for i in range(n)]+[tuple(range(n, 2*n)), tuple(range(2*n, 3*n))[::-1]]; me.from_pydata(v, [], f); me.materials.append(k); o = link(bpy.data.objects.new("b", me)); o.location = (0, 0, .92); o.rotation_euler = (.42, 0, 0)
    ball((0, -.1, 1.0), .06, lit("#ff3040", 1.6), (1.6, 1, .5), 16); lathe([(.0, .8), (.06, .8), (.26, .04)], M("#ff5a3a", .6, alpha=.22, emit=.5), n=32); [wad(x, y, z, .95, a) for x, y, z, a in ((-.12, -.05, .02, .2), (.12, .02, .02, -.3), (0, .06, .07, .8), (.0, -.12, .02, 1.4))]; [cyl((s*.34, .1, 0), (s*.34, .1, .8), .008, M("#555", .4), n=6) for s in ()]
def divorce():
    w = M("#fdf6ee", .5); p = M("#f2a3b8", .5); cr = M("#e2a45c", .85)   # a wedding cake cut clean in half
    for s in (-1, 1):
        def half():
            for r, z, h in ((.4, .05, .24), (.28, .29, .22), (.17, .51, .2)):
                n = 24; v = [(r*math.sin(t*math.pi/n), r*math.cos(t*math.pi/n), zz) for zz in (z, z+h) for t in range(n+1)]; m = n+1; me = bpy.data.meshes.new("h"); me.from_pydata(v, [], [tuple(range(m)), tuple(range(m, 2*m))[::-1]]+[(i, m+i, m+i+1, i+1) for i in range(n)]+[(n, 2*m-1, m, 0)]); me.materials.append(w); me.materials.append(cr); me.polygons[-1].material_index = 1; link(bpy.data.objects.new("h", me)); [ball(((r+.005)*math.sin((t+.5)*math.pi/9), (r+.005)*math.cos((t+.5)*math.pi/9), z+h), .028, p, n=12) for t in range(9)]
            pass
        o = group(new(half), (s*.07, 0, 0), (0, s*.1, 0 if s > 0 else math.pi)); 
    cyl((0, 0, 0), (0, 0, .04), .5, M("#dfe6ee", .1, metal=1), n=56); k = M("#16161b", .3, coat=1); o = group(new(lambda: (cyl((0, 0, 0), (0, 0, .15), .05, k, .035, 20), ball((0, 0, .19), .045, M("#efb795", .5), n=16), cyl((0, 0, .22), (0, 0, .3), .04, k, n=18), cyl((0, 0, .22), (0, 0, .225), .06, k, n=18))), (-.17, 0, .72), (0, -.25, 0)); group(new(lambda: (lathe([(.09, 0), (.03, .14), (.0, .15)], w, n=20), ball((0, 0, .19), .045, M("#efb795", .5), n=16), ball((0, .02, .22), .048, M("#7a3a1c", .8), n=16))), (.18, 0, .7), (0, .3, 0))
    g = M("#dfe6ee", .06, metal=1); group(new(lambda: (cyl((0, 0, 0), (0, 0, .5), .012, g, n=8),)), (0, -.1, .8), (0, 0, 0)); extr([(-.05, 0), (.05, 0), (.05, .5), (0, .62)], -.008, .008, g, 0, at=(0, -.05, .5)); cyl((0, -.05, .38), (0, -.05, .5), .028, k, n=12)
def scandal():
    p = M("#f1ead9", .8); k = M("#1a1a1e", .6)   # the Greedwich Gazette, hot off the pile, and a megaphone
    for i in range(6): box(-.34+(i % 2)*.015, .34+(i % 2)*.015, -.24, .2, i*.045, i*.045+.04, p, .01)
    box(-.35, .35, -.03, .0, 0, .275, M("#c0182c", .6), .004); e = group(new(lambda: (box(-.33, .33, -.012, .012, 0, .56, p, .004), txt("SCANDAL", (0, -.014, .48), .115, M("#c0182c", .6), ex=.003), box(-.29, .29, -.016, -.01, .4, .41, k, 0), box(-.29, .0, -.016, -.01, .14, .37, M("#6b6b72", .7), 0), [box(.04, .29, -.016, -.01, .34-i*.05, .355-i*.05, k, 0) for i in range(5)], [box(-.29, .29, -.016, -.01, .1-i*.04, .11-i*.04, k, 0) for i in range(2)], cyl((-.15, -.015, .26), (-.15, -.03, .26), .08, M("#f0c08a", .5), n=24))), (0, .02, .27), (-.2, 0, 0))
    r = M("#e0182e", .3, coat=1); group(new(lambda: (cyl((0, 0, 0), (0, .0, .34), .05, r, .19, 32), torus((0, 0, .34), .19, .016, M("#fff", .4)), cyl((0, 0, -.06), (0, 0, 0), .055, M("#fff", .4), n=20))), (.28, -.16, .36), (.5, .95, 0))
def tip():
    v = M("#f3ead8", .7); u = M("#7a3fd0", .35, coat=.8); e = group(new(lambda: (box(-.4, .4, -.03, .03, -.26, .26, v, .012), tube([(-.39, -.04, .24), (0, -.05, -.04), (.39, -.04, .24)], .008, M("#b9aa88", .8)), cyl((0, -.03, -.03), (0, -.065, -.03), .1, u, n=30, b=.012), txt("?", (0, -.07, -.03), .15, G(), ex=.004), box(-.3, .3, -.01, .01, .1, .42, M("#fffdf4", .6), .004), [box(-.22, .22-i*.08, -.016, -.008, .36-i*.05, .372-i*.05, M("#17171c", .6), 0) for i in range(2)])), (0, 0, .42), (-.12, -.1, 0)); cyl((0, .02, 0), (0, .02, .06), .28, M("#17171c", .25, coat=1), n=36, b=.01); k = M("#1a1a22", .5); cyl((.3, -.12, .0), (.3, -.12, .02), .13, k, n=28); lathe([(.09, .02), (.085, .1), (.05, .13), (0, .12)], k, (.3, -.12, 0), 24)
CELLS = [payday, pawnshop, scandal, payday_loan, bin_fire, tobacco, vape, stealth, toast, haven, mews, tip, hangover, pharma, velvet, shame, cityhall, insider, scandal, bonus, parachute, oil, trustfund, tip, polo, audit, nepotism, tech, loophole, divorce, ivory, egospire]
NAMES = ["Payday", "Pawnshop Parade", "Scandal", "Payday Loan Lane", "Bin Fire Alley", "Big Tobacco", "Vape Street", "Stealth Tax", "Artisan Toast Yard", "Tax Haven", "Gentrified Mews", "Insider Tip", "Hangover Square", "Big Pharma", "Velvet Rope Row", "Walk of Shame", "Bribe City Hall", "Insider Lane", "Scandal", "Bonus Plaza", "Golden Parachute Place", "Big Oil", "Trust Fund Terrace", "Insider Tip", "Polo Club Drive", "Under Audit", "Nepotism Close", "Big Tech", "Loophole Quay", "Divorce Settlement", "Ivory Tower", "Ego Spire"]
DC = dict(skid="#c8702e", cool="#8fb0c4", strip="#dc2440", fin="#1fae78", old="#2f6fe0", bill="#f0b93a", big="#23232b", corner="#101014", card="#3a1f5c", scan="#7a1020", tax="#3b3f4a")
COLS = [DC[k] for k in "corner skid scan skid skid big cool tax cool corner cool card strip big strip strip corner fin scan fin fin big old card old corner old big bill tax bill bill".split()]
PRICE = [200, 60, 0, 60, 80, 200, 100, 0, 100, 0, 120, 0, 140, 200, 140, 160, 0, 180, 0, 180, 200, 200, 220, 0, 220, 0, 240, 200, 280, 0, 320, 400]
_p = {}
def cell(i, loc, s=1, turn=0):
    """a square's model; the second time it is asked for, the meshes are shared"""
    fn = CELLS[i]
    if fn not in _p: obs = new(fn); _p[fn] = obs
    else:
        m = {o: o.copy() for o in _p[fn]}; obs = list(m.values())
        for o, n in m.items():
            link(n)
            if o.parent in m: n.parent = m[o.parent]; n.matrix_parent_inverse = o.matrix_parent_inverse.copy()
    e = link(bpy.data.objects.new("cell", None))
    for o in obs:
        if o.parent is None or o.parent not in obs: o.parent = e
    e.location = loc; e.scale = (s, s, s); e.rotation_euler = (0, 0, turn); return e
