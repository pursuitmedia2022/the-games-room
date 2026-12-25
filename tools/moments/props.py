# The right and wrong answer moments' art (Kevin 2026-12-25). python props.py <what> <samples> <outdir> [scale %]
# Sets are 1920 x 1080 (the 1600 x 900 stage plus bleed for the camera moves); everything else has a clear background.
# Then pack.py turns the renders into site/brand/moments/*.webp. Needs: pip install bpy
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../one-take-story"))
from kit import *
import bmesh
what, spp, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; PCT = int(sys.argv[4]) if len(sys.argv) > 4 else 100
reset(); os.makedirs(out, exist_ok=True); S = bpy.context.scene
GOLD = lambda r=.22: mat("#ffb01f", r, 1); STEEL = lambda r=.3: mat("#b9c2cf", r, 1); DARK = lambda: mat("#23242c", .4, .6)
def mesh(v, f, m, smooth=False, bevel=0):
    me = bpy.data.meshes.new("m"); me.from_pydata(v, [], f); me.materials.append(m); o = link(bpy.data.objects.new("m", me)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set("use_smooth", [True]*len(me.polygons))
    return bev(o, bevel)
def lathe(pr, m, n=72, loc=(0, 0, 0), rot=(0, 0, 0)):
    v = [(r*math.cos(a*2*math.pi/n), r*math.sin(a*2*math.pi/n), z) for r, z in pr for a in range(n)]
    f = [(i*n+a, i*n+(a+1) % n, (i+1)*n+(a+1) % n, (i+1)*n+a) for i in range(len(pr)-1) for a in range(n)]
    o = mesh(v, f, m, True); o.location = loc; o.rotation_euler = rot; return o
def prism(pts, z0, z1, m, b=.02):
    n = len(pts); return mesh([(x, y, z0) for x, y in pts]+[(x, y, z1) for x, y in pts], [tuple(range(n))[::-1], tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], m, False, b)
def smoothp(p, k=8): # Catmull-Rom through the points, closed
    o = []; n = len(p)
    for i in range(n):
        a, b, c, d = (p[(i+j-1) % n] for j in range(4))
        for q in range(k): t = q/k; o.append(tuple(.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t**3) for e in (0, 1)))
    return o
def fine(p, k=7): # a smooth curve through a lathe outline
    q = [p[0], *p, p[-1]]; return [tuple(.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t**3) for e in (0, 1)) for a, b, c, d in zip(q, q[1:], q[2:], q[3:]) for t in (j/k for j in range(k))]+[p[-1]]
def world(c="#8fa0c8", s=.8):
    w = bpy.data.worlds.new("w"); w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (*lin(c), 1); b.inputs[1].default_value = s; S.world = w
def studio(k=1): # the light every cut-out prop shares: warm key top left, cool rim right
    S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; world("#9aa8d8", .55)
    light("AREA", (-6, -8, 9), (0, 0, 0), 1500*k, "#ffe9c8", 5); light("AREA", (8, 3, 5), (0, 0, 0), 1100*k, "#9fb8ff", 4); light("AREA", (0, -9, -3), (0, 0, 0), 260*k, "#ffd0b0", 6)
def shot(w, h, dist, size, up=0, side=0, look=(0, 0, 0)): # a long lens, so a prop keeps its shape. size = how much of the world the width shows
    a, b = math.radians(up), math.radians(side); p = Vector(look)+Vector((math.sin(b)*math.cos(a), -math.cos(b)*math.cos(a), math.sin(a)))*dist
    camera(p, look, 36*dist/size); S.camera.data.sensor_fit = "HORIZONTAL"; render(f"{out}/{what}.png", w, h, PCT, spp)
def scene(exposure=0, **pts): render(f"{out}/{what}.png", 1920, 1080, PCT, spp, exposure, pts=pts or None)
def star(r, k=.45, n=5): return [((r if i % 2 == 0 else r*k)*math.sin(i*math.pi/n), (r if i % 2 == 0 else r*k)*math.cos(i*math.pi/n)) for i in range(2*n)]

# ---------------- cut-outs ----------------
if what == "rocket": # the porthole is left open for the player's chip: centre (0, 0, .75), radius .62
    studio(); red = mat("#e3202c", .22, .1, coat=1); wh = mat("#f6f1e6", .25, 0, coat=1)
    pr = [(.02, 3.3), (.18, 3.1), (.45, 2.6), (.72, 2.0), (.93, 1.3), (1.0, .6), (.98, -.2), (.86, -1.0), (.66, -1.6)]
    lathe(fine(pr[3:]), wh); lathe([(r*1.004, z) for r, z in fine(pr[:4])], red); lathe([(.735, 2.02), (.77, 2.0), (.79, 1.9), (.755, 1.88)], GOLD()); lathe([(.93, -.72), (.945, -.75), (.9, -.98), (.86, -1.0)], red); lathe([(.66, -1.6), (.5, -1.62), (.62, -2.05), (.7, -2.05), (.6, -1.6)], DARK())
    cyl((0, 0, 3.25), (0, 0, 3.75), .035, GOLD()); ball((0, 0, 3.8), .1, GOLD())
    for a in (-90, 90, 0):
        t = math.radians(a); o = prism([(0, .1), (.55, -.35), (.95, -1.3), (.9, -1.9), (.62, -1.35), (0, -1.25)], -.07, .07, red, .04)
        o.rotation_euler = (math.pi/2, 0, t-math.pi/2); o.location = (math.sin(t)*.78, -math.cos(t)*.78, -.45)
    torus((0, -.97, .75), .66, .11, GOLD(), (math.pi/2, 0, 0)); cyl((0, -.85, .75), (0, -1.0, .75), .62, mat("#1a2350", .2, .3)); [ball((.66*math.cos(q), -1.06, .75+.66*math.sin(q)), .04, STEEL()) for q in (i*math.pi/5 for i in range(10))]
    shot(560, 1000, 40, 3.75, 4, 0, (0, 0, .85))
elif what == "pin":
    studio(); lathe([(0, 0), (.36, 0)]+fine([(.41, .06), (.56, .7), (.62, 1.15), (.55, 1.7), (.36, 2.25), (.26, 2.65), (.25, 2.85), (.32, 3.15), (.345, 3.38), (.3, 3.62), (.16, 3.78), (0, 3.82)]), mat("#fbf7ee", .14, 0, coat=1), 96)
    for z, r in ((2.38, .332), (2.58, .282)): lathe([(r+.012, z-.055), (r+.022, z), (r+.008, z+.055)], mat("#d81f2a", .25, coat=1))
    shot(330, 960, 40, 1.4, 6, 0, (0, 0, 1.92))
elif what.startswith("coin"):
    studio(1.1); a = int(what[4:])*math.pi/8; g = GOLD(.18); o = new(lambda: (cyl((0, .09, 0), (0, -.09, 0), 1, g, n=96, b=.03), torus((0, -.09, 0), .9, .06, g, (math.pi/2, 0, 0)), torus((0, .09, 0), .9, .06, g, (math.pi/2, 0, 0))))
    for q in (-1, 1): s = prism(star(.6), -.03, .03, g, .02); s.rotation_euler = (math.pi/2, 0, 0); s.location = (0, q*.11, 0); o.append(s)
    group(o, rot=(.25, .15, a)); shot(200, 200, 30, 2.3)
elif what in ("piano", "wreckpiano"):
    studio(1.2); blk = mat("#15121a", .1, .1, coat=1); wood = mat("#7a4a22", .5, noise=.4, nscale=6); iv = mat("#fbf4e2", .25, coat=.5)
    out_ = [(-1.6, -1.3), (1.6, -1.3), (1.62, -.2), (1.45, .5), (.75, 1.05), (.35, 1.9), (-.35, 2.5), (-1.2, 2.45), (-1.6, 1.9)]
    body = [out_[0], out_[1]]+smoothp(out_[1:], 6)[6:-14]+[(-1.6, 1.9)]
    def pi():
        prism(body, 0, .55, blk, .05); prism([(x*.94, y*.94) for x, y in body], .5, .56, GOLD(.3), .01); box(-1.6, 1.6, -1.95, -1.25, 0, .22, blk, .04); box(-1.6, -1.42, -1.95, -1.2, 0, .5, blk, .05); box(1.42, 1.6, -1.95, -1.2, 0, .5, blk, .05)
        [box(-1.4+i*.1167+.006, -1.4+(i+1)*.1167-.006, -1.9, -1.3, .22, .3, iv, .012) for i in range(24)]; [box(-1.4+i*.1167-.035, -1.4+i*.1167+.035, -1.66, -1.3, .28, .37, blk, .012) for i in range(1, 24) if i % 7 not in (0, 3)]
        [cyl((x, y, 0), (x, y, -1.25), .13, blk, .09) for x, y in ((-1.3, -1.1), (1.3, -1.1), (-.6, 1.9))]; [ball((x, y, -1.3), .1, GOLD()) for x, y in ((-1.3, -1.1), (1.3, -1.1), (-.6, 1.9))]
        [cyl((-1.3+i*.13, -.7, .6), (-1.3+i*.07, 1.7-i*.09, .6), .008, STEEL(.2)) for i in range(20)]; box(-.7, .7, -1.12, -1.05, .5, 1.0, blk, .02, rot=(-.25, 0, 0))
        l = prism([(x+1.6, y) for x, y in body], -.03, .03, blk, .03); l.location = (-1.6, 0, .58); l.rotation_euler = (0, -.75, 0); cyl((1.2, .2, .55), (.75, .2, 2.05), .025, GOLD())
    if what == "piano": group(new(pi), rot=(.0, 0, -.5)); shot(900, 860, 40, 5.4, 14, 0, (-.1, 0, .55))
    else: # what is left of it
        k = R; [box(-.8, .8, -.05, .05, -.25, .25, k.choice((blk, blk, wood)), .02, rot=(k.uniform(0, 3), k.uniform(0, 3), k.uniform(0, 3))) for _ in range(0)]
        for i in range(34): x = k.uniform(-2.3, 2.3); h = 1.5*(1-(x/2.5)**2); w = k.uniform(.25, .8); o = box(-w, w, -.04, .04, -k.uniform(.08, .3), .1, k.choice((blk, blk, blk, wood)), .02, rot=(k.uniform(-1, 1), k.uniform(-1.4, 1.4), k.uniform(-1, 1))); o.location = (x, k.uniform(-.5, .8), k.uniform(0, h))
        for i in range(26): x = k.uniform(-2.4, 2.4); o = box(-.055, .055, -.3, .3, -.04, .04, iv, .012, rot=(k.uniform(-1.5, 1.5), k.uniform(-1, 1), k.uniform(-1.5, 1.5))); o.location = (x, k.uniform(-1.0, -.5), k.uniform(0, 1.35*(1-(x/2.5)**2)))
        for i in range(9): # sprung strings
            x = k.uniform(-1.4, 1.4); c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = .014; s = c.splines.new("POLY"); n = 90; s.points.add(n-1); d = k.uniform(-.9, .9)
            for j in range(n): t = j/n; s.points[j].co = (x+d*t+.13*math.cos(t*34), -.3+.13*math.sin(t*34), .8+t*k.uniform(1.29, 1.3)+0, 1)
            c.materials.append(GOLD(.2)); link(bpy.data.objects.new("c", c))
        o = prism([(x*.62, y*.62) for x, y in body], -.03, .03, blk, .03); o.rotation_euler = (1.1, .5, .3); o.location = (-.9, .7, .9); shot(1100, 620, 40, 5.6, 10, 0, (0, 0, .85))
elif what in ("key", "splinter", "brick0", "brick1"):
    studio()
    if what == "key": group(new(box, -.17, .17, -.9, .9, -.12, .12, mat("#fbf4e2", .25, coat=.5), .04), rot=(1.2, .3, .3)); shot(160, 320, 30, 1.1)
    elif what == "splinter": group(new(prism, [(-.9, -.1), (.2, -.2), (1, .02), (.3, .16), (-.7, .2)], -.08, .08, mat("#2a1a12", .25, coat=1), .02), rot=(1.2, .2, 0)); shot(320, 160, 30, 2.2)
    else: group(new(box, -1, 1, -.48, .48, -.33, .33, mat("#a8432a", .85, noise=.45, nscale=4, bump=.5), .06), rot=(.6, .3, .5) if what[-1] == "0" else (-.5, .9, -.4)); shot(260, 260, 30, 2.7)
elif what == "ball": # the wrecking ball on its chain: chain runs off the top. Ball centre (0,0,0), radius 1.5
    studio(1.2); m = mat("#3b3f4a", .38, .9, noise=.35, nscale=2.2, bump=.12); ball((0, 0, 0), 1.5, m, n=96); lathe([(1.52, -.12), (1.56, -.1), (1.56, .1), (1.52, .12)], mat("#f2b21c", .4, .2)); cyl((0, 0, 1.35), (0, 0, 1.85), .34, DARK(), b=.05); torus((0, 0, 2.05), .3, .1, STEEL(), (math.pi/2, 0, 0))
    for i in range(13): z = 2.55+i*.62; o = torus((0, 0, z), .22, .085, STEEL(.35), (math.pi/2, 0, 0) if i % 2 else (0, math.pi/2, 0)); o.scale = (1, 1.75, 1) if i % 2 else (1.75, 1, 1)
    shot(460, 1500, 60, 3.4, 0, 0, (0, 0, 3.85))
elif what == "pie":
    studio(); al = STEEL(.35); crust = mat("#d8923c", .7, noise=.35, nscale=6, bump=.3); cr = mat("#fff6e4", .35, coat=.4)
    def pi(): 
        lathe([(0, -.35), (1.25, -.35), (1.6, .05), (1.72, .07), (1.72, .1), (1.58, .1)], al); [ball((1.55*math.cos(a), 1.55*math.sin(a), .13), .17, crust, (1, 1, .8)) for a in (i*math.pi/18 for i in range(36))]; lathe([(1.5, .1), (1.3, .35), (.8, .5), (0, .55)], cr)
        for r, n, s in ((1.15, 11, .33), (.62, 6, .36)): [lathe([(s*1.0, 0), (s*.95, s*.35), (s*.62, s*.6), (s*.66, s*.8), (s*.3, s*1.15), (.01, s*1.5)], cr, 24, (r*math.cos(a), r*math.sin(a), .3+.12*(r < 1))) for a in (i*2*math.pi/n for i in range(n))]
        ball((0, 0, .95), .3, mat("#d3122a", .12, coat=1)); cyl((0, 0, 1.2), (.15, .05, 1.65), .025, mat("#3d6b22", .5))
    group(new(pi)); shot(640, 460, 40, 3.8, 26, 0, (0, 0, .35))
elif what == "splat": # cream hitting glass, seen from the front
    studio(.85); n = 460; g = np.linspace(-2, 2, n); X, Y = np.meshgrid(g, g); r = np.random.default_rng(5); f = np.exp(-((X**2+Y**2)/.75))*1.9
    for i in range(20): a = i/20*2*math.pi+r.uniform(-.1, .1); L = r.uniform(.9, 1.6); w = r.uniform(.08, .15); [f.__iadd__(np.exp(-((X-math.cos(a)*L*q)**2+(Y-math.sin(a)*L*q)**2)/(w*(1.4-.75*q))**2)*.55) for q in np.linspace(.35, 1, 9)]; f += np.exp(-((X-math.cos(a)*L)**2+(Y-math.sin(a)*L)**2)/(w*.95)**2)*.8
    for i in range(26): a = r.uniform(0, 6.28); L = r.uniform(1.3, 1.9); f += np.exp(-((X-math.cos(a)*L)**2+(Y-math.sin(a)*L)**2)/r.uniform(.03, .085)**2)
    for i in range(24): a = r.uniform(0, 6.28); L = r.uniform(0, .9); f += r.uniform(-.28, .4)*np.exp(-((X-math.cos(a)*L)**2+(Y-math.sin(a)*L)**2)/r.uniform(.1, .22)**2)
    h = np.clip(f-.4, 0, None); H = .42*(1-np.exp(-h*2.2))+.09*np.sin(np.hypot(X, Y)*9+np.arctan2(Y, X)*3)*np.clip(h, 0, 1); ok = f > .4; idx = -np.ones(n*n, int); fl = ok.ravel(); idx[fl] = np.arange(fl.sum()); v = np.stack([X.ravel(), -H.ravel(), Y.ravel()], 1)[fl]
    I = np.arange(n*n).reshape(n, n); q = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); q = q[fl[q].all(1)]; mesh(v.tolist(), idx[q].tolist(), mat("#fff3dc", .3, coat=.5), True); shot(1000, 1000, 30, 4.05)
elif what == "tnt": # fuse tip at (.62, 0, 2.35)
    studio(1.1); red = mat("#d9232b", .5, coat=.2); cap = mat("#f0c9a0", .7)
    for i, (x, y) in enumerate(((-.62, .1), (0, -.3), (.62, .1), (0, .45))): cyl((x, y, -1.4), (x, y, 1.1), .31, red, n=48, b=.04); cyl((x, y, 1.1), (x, y, 1.14), .25, cap)
    for z in (-.75, .45): o = lathe([(1.0, z-.13), (1.03, z), (1.0, z+.13)], DARK()); o.scale = (.96, .66, 1)
    box(-.6, .6, -.86, -.62, -.52, .28, mat("#f3e6c4", .6), .05)
    bpy.ops.object.text_add(location=(0, -.87, -.12), rotation=(math.pi/2, 0, 0)); t = bpy.context.object; t.data.body = "TNT"; t.data.align_x = t.data.align_y = "CENTER"; t.data.size = .56; t.data.extrude = .012; t.data.offset = .018; t.data.materials.append(mat("#1a1216", .5))
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = .045; s = c.splines.new("BEZIER"); s.bezier_points.add(2)
    for p, co in zip(s.bezier_points, ((0, -.3, 1.12), (-.2, -.2, 1.8), (.62, 0, 2.35))): p.co = co; p.handle_left_type = p.handle_right_type = "AUTO"
    c.materials.append(mat("#d8c79a", .9)); link(bpy.data.objects.new("c", c)); shot(480, 760, 40, 2.7, 8, 0, (0, 0, .42))
elif what[:5] in ("puff0", "puff1", "puff2", "fire0", "fire1", "fire2"):
    i = int(what[4]); S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; world("#c8d0ea", .9); light("SUN", (-5, -5, 8), (0, 0, 0), 5, "#fff2dc", 8)
    if what[0] == "p": smoke((0, 0, 0), (1.35, 1.35, 1.35), 5, "#ffffff", 1.7, i+2, thr=.42)
    else: smoke((0, 0, 0), (1.35, 1.35, 1.35), 5, "#5a2a10", 1.8, i+7, 7, "#ff6a12", .4); smoke((0, 0, 0), (.95, .95, .95), 6, "#ffcf60", 2.2, i+3, 16, "#ffb030", .4)
    shot(420, 420, 20, 3)

# ---------------- sets ----------------
elif what == "pad": # the launch pad, ground at the bottom, clear above
    S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; world("#6a4fb0", .7); g = mat("#4a4560", .8, noise=.4, nscale=.4, bump=.3); box(-80, 80, -14, 90, -1, 0, g, 0)
    cyl((0, 6, 0), (0, 6, .8), 8.5, mat("#6b6880", .6, .2, noise=.2), n=96, b=.15); torus((0, 6, .8), 7.6, .1, mat("#ffb52e", .4, emit=5)); torus((0, 6, .8), 5, .07, mat("#ff4f6a", .4, emit=6)); y = mat("#f2b21c", .5); k = DARK()
    for i in range(24): a = i*math.pi/12; box(-.5, .5, -.12, .12, .79, .83, y if i % 2 else k, 0, rot=(0, 0, a+math.pi/2)).location = (8*math.cos(a), 6+8*math.sin(a), .81)
    def tower(x):
        m = mat("#c8362c", .5, .3)
        for sx in (-.8, .8): [cyl((x+sx, 8+sy, 0), (x+sx, 8+sy, 11.4), .13, m) for sy in (-.8, .8)]
        for j in range(7): z = j*1.63; [cyl((x-.8*q, 7.2, z), (x+.8*q, 7.2, z+1.63), .07, m) for q in (-1, 1)]; box(x-.95, x+.95, 7.0, 9, z+1.55, z+1.7, m, .02); ball((x+(1 if x < 0 else -1), 7, z+1.7), .13, mat("#ffe3a0", .3, emit=22))
        ball((x, 8, 12), .3, mat("#ff3048", .3, emit=30)); d = 1 if x < 0 else -1; box(min(x, x+d*3.2), max(x, x+d*3.2), 7.7, 8.3, 7.6, 8.1, m, .05)
    tower(-10.5); tower(10.5); hill = mat("#3a2f6a", .95, noise=.3, nscale=.2)
    for i in range(16): x = -62+i*8.3; rock((x, 74+R.uniform(-6, 6), 0), (8, 6, R.uniform(3, 8)), hill, i)
    for i in range(60): x = R.uniform(-40, 40); ball((x, 52, R.uniform(.2, 1.2)), .1, mat(R.choice(("#ffd98a", "#ffb36a", "#cfe0ff")), .3, emit=16), n=8)
    light("AREA", (0, -16, 16), (0, 6, 2), 5200, "#ffb98a", 14); light("AREA", (-24, 4, 14), (0, 6, 3), 4200, "#8f7bff", 8); light("SPOT", (0, 6, 14), (0, 6, 0), 5000, "#fff0d0", 1, spot=60)
    camera((0, -27, 4.6), (0, 6, 7.6), 30); scene(p=(0, 6, .8))
elif what == "alley": # the player's end is at the bottom, pins stand round (0, 30)
    world("#3a1d70", .35); wood = mat("#d79a52", .1, noise=.28, nscale=.7, coat=1); gut = mat("#17122a", .25, .5); neon = lambda c, e=9: mat(c, .4, emit=e)
    for L in range(-3, 4): 
        x = L*6.4; [box(x-2.4+i*.4, x-2.4+(i+1)*.4-.008, -14, 34, -.2, 0, mat(("#dca15a", "#cf9048", "#e2ab68")[(i*7+L) % 3], .1, noise=.2, nscale=.8, coat=1), 0) for i in range(12)]; box(x+2.4, x+4.0, -14, 34, -.55, -.35, gut, 0); [box(x+q-.1, x+q+.1, -14, 34, -.2, .12, mat("#3b2467", .3, coat=1), .03) for q in (2.5, 3.9)]
        for q in (-1.2, -.6, 0, .6, 1.2): box(x+q*1.4-.09, x+q*1.4+.09, 6-abs(q)*2, 7.4-abs(q)*2, 0, .004, mat("#5a2a10", .4), 0)
    box(-40, 40, 35.5, 36, -2, 5.0, mat("#0c0718", .9), 0); [box(-3.2+i*6.4-.12-19.2, -3.2+i*6.4+.12-19.2, 30, 36, -.3, 5.0, mat("#3b2467", .3), .03) for i in range(8)]
    box(-40, 40, 29.4, 30.2, 5.0, 11.2, mat("#5a1f9a", .35, noise=.25, nscale=.3, coat=.6), .05); box(-40, 40, 29.2, 29.4, 4.95, 5.12, neon("#ff3d9a", 14), 0); box(-40, 40, 29.2, 29.4, 11.1, 11.3, neon("#35d8ff", 12), 0)
    for i in range(-6, 7): o = prism(star(1.05), -.06, .06, neon(("#ffcf3d", "#ff4fa0", "#35d8ff")[i % 3], 7), .02); o.rotation_euler = (math.pi/2, 0, 0); o.location = (i*4.1, 29.2, 8.1)
    [box(q*24-.3, q*24+.3, -10, 36, 0, 12, mat("#2a1258", .4), 0) for q in (-1, 1)]; [box(q*23.6-.08, q*23.6+.08, -10, 34, z, z+.16, neon(c, 11), 0) for q in (-1, 1) for z, c in ((3, "#ff3d9a"), (7.5, "#35d8ff"))]
    box(-40, 40, -14, 36, 13, 13.3, mat("#1b0c3a", .6), 0); [box(x-.09, x+.09, -8, 29, 12.8, 13, neon("#a45cff", 9), 0) for x in (-12.8, -6.4, 0, 6.4, 12.8)]
    light("AREA", (0, 27, 9), (0, 31, 0), 1500, "#fff0d8", 9, 1.5); light("AREA", (0, -12, 11), (0, 14, 0), 1500, "#ffb0d8", 12); camera((0, -10.5, 5.2), (0, 20, 1.7), 33); scene(p0=(0, 31, 0), p1=(0, -4, 0), pl=(-2.2, 31, 0), pin=(0, 31, 3.82))
elif what in ("arena", "hoop"): # hoop: rim ring centre (0, -1.05, 0), radius .95; board 5 x 3.2
    if what == "arena":
        world("#20125a", .4); box(-60, 60, -10, 40, -8.2, -8, mat("#c98842", .12, noise=.25, nscale=.5, coat=1), 0); [box(-60, 60, 2, 2.2, -8, -7.98, mat("#ffffff", .3), 0)]; o = torus((0, 6, -7.98), 9, .12, mat("#ffffff", .4)); o.scale = (1, 1, .1)
        cs = [mat(c, .8) for c in ("#d8323f", "#2f6fe0", "#f3b52a", "#e6e2f2", "#8a4fe0", "#22a06a", "#e86a2a")]
        me = {}
        for row in range(15):
            y = 20+row*2.0; z = -6.2+row*1.25; box(-60, 60, y+.7, y+2.7, z-2.4, z-1.15, mat("#1d1440", .7), 0)
            for i in range(44): # the crowd is chips, of course
                x = (i-21.5)*1.75+R.uniform(-.3, .3)+(row % 2)*.8; c = R.randrange(7)
                if c not in me: o = cyl((0, .1, 0), (0, -.1, 0), .72, cs[c], n=24, b=.04); me[c] = o.data; o.location = (0, -200, 0); me[c, "r"] = o.rotation_euler.copy()
                o = link(bpy.data.objects.new("f", me[c])); o.rotation_euler = me[c, "r"]; o.location = (x, y, z+R.uniform(-.1, .5))
        for i in range(-6, 7): x = i*5.2; cyl((x, 16, 15.4), (x*.96, 14.6, 14.2), .55, DARK(), .7); cyl((x*.96, 14.6, 14.2), (x*.958, 14.5, 14.1), .6, mat(("#fff2d0", "#ff8ad0", "#8fc4ff")[i % 3], .3, emit=26))
        box(-60, 60, 15.6, 16.6, 15.4, 15.9, DARK(), 0); [box(-60, 60, 18.7, 18.9, z, z+.22, mat(c, .4, emit=10), 0) for z, c in ((-7.2, "#ff3d6a"),)]
        light("AREA", (0, 6, 17), (0, 30, 0), 9000, "#ffe2c0", 40, 6); light("AREA", (-30, 6, 12), (0, 30, 2), 5000, "#ff5ab0", 10); light("AREA", (30, 6, 12), (0, 30, 2), 5000, "#5a8cff", 10); light("SPOT", (0, -6, 20), (0, 2, -8), 9000, "#fff0d0", 1, spot=50)
        camera((0, -22, -2), (0, 10, 1.4), 30); S.camera.data.dof.use_dof = True; S.camera.data.dof.focus_distance = 20; S.camera.data.dof.aperture_fstop = .28; scene()
    else:
        studio(1.2); o_ = mat("#ff5a1a", .3, .3, coat=1); torus((0, -1.15, 0), .95, .075, o_); box(-.45, .45, -.25, .0, -.22, .22, o_, .04); box(-.2, .2, -.4, -.2, -.1, .06, o_, .03)
        w = mat("#ffffff", .6); n = 14 # the net
        for i in range(n):
            for d in (-1, 1):
                p = [(lambda t, a: ((.93-.4*t**.7)*math.cos(a), -1.15+(.93-.4*t**.7)*math.sin(a), -1.45*t))(j/5, 2*math.pi*(i+d*j*.5)/n) for j in range(6)]; [cyl(p[j], p[j+1], .026, w, n=8) for j in range(5)]
        shot(560, 560, 40, 2.5, 12, 0, (0, -1.0, -.6))
elif what == "board":
    studio(1.2); fr = mat("#ffffff", .3, coat=.6); r = mat("#ff4a20", .35, coat=.6); [box(*q, fr, .03) for q in ((-2.6, 2.6, -.08, .08, 1.5, 1.68), (-2.6, 2.6, -.08, .08, -1.68, -1.5), (-2.6, -2.42, -.08, .08, -1.68, 1.68), (2.42, 2.6, -.08, .08, -1.68, 1.68))]
    [box(*q, r, .01) for q in ((-.85, .85, -.06, 0, .35, .47), (-.85, .85, -.06, 0, -.85, -.73), (-.85, -.73, -.06, 0, -.85, .47), (.73, .85, -.06, 0, -.85, .47))]; box(-.4, .4, .1, .5, -1.68, -.9, DARK(), .05); shot(1100, 760, 40, 5.5, 4)
elif what in ("vault", "gold"): # the strongroom. gold = the same view with the door gone: a room heaped with treasure
    world("#2a3560", .5); st = mat("#8d9ab0", .32, .9, noise=.15, nscale=1.2); st2 = mat("#5c6880", .35, .9)
    for i in range(48): a, b = i*math.pi/24, (i+1)*math.pi/24; e = lambda t: max(abs(math.cos(t))/22, abs(math.sin(t))/13); pts = [(4.25*math.cos(a), 4.25*math.sin(a)), (math.cos(a)/e(a), math.sin(a)/e(a)), (math.cos(b)/e(b), math.sin(b)/e(b)), (4.25*math.cos(b), 4.25*math.sin(b))]; mesh([(x, 0, z) for x, z in pts], [(0, 1, 2, 3)], st)
    for x in (-15.5, -11, -6.7, 6.7, 11, 15.5): box(x-.1, x+.1, -.14, 0, -13, 13, st2, .03); [ball((x+.45, -.05, z), .13, STEEL(.2), n=16) for z in range(-11, 12, 2)]
    lathe([(4.25, .1), (4.3, -.5), (4.9, -.6), (5.15, -.35), (5.2, 0)], STEEL(.25), 96, rot=(math.pi/2, 0, 0)).scale = (1, 1, -1); lathe([(4.25, 0), (4.1, 2.2)], GOLD(.35), 96, rot=(math.pi/2, 0, 0)).scale = (1, 1, -1)
    [box(-.28, .28, -.8, -.4, -.13, .13, mat("#ffb52e", .4, emit=5), .03, rot=(0, -a, 0)).__setattr__("location", (5.75*math.cos(a), -.1, 5.75*math.sin(a))) for a in (i*math.pi/8 for i in range(16))]
    box(-20, 20, 2, 26, -5.2, -5, GOLD(.4), 0); box(-20, 20, 25, 26, -6, 16, mat("#c07a1c", .4, .7), 0); g = GOLD(.25); base = cyl((0, .07, 0), (0, -.07, 0), .5, g, n=20, b=.02); base.location = (0, -300, 0); br = box(-.7, .7, -.35, .35, -.22, .22, g, .06); br.location = (0, -300, 0)
    for i in range(1500): x = R.gauss(0, 3.4); y = R.uniform(3, 17); h = max(0, 4.6*(1-abs(x)/7.5)*min(1, (y-1)/7)); o = link(bpy.data.objects.new("c", (br if i % 9 == 0 else base).data)); o.location = (x, y, -5+h+R.uniform(-.2, .3)); o.rotation_euler = [R.uniform(0, 6.3) for _ in range(3)]
    light("POINT", (0, 7, 3.6), (0, 0, 0), 4200, "#ffd070", 1.5); light("AREA", (-9, -14, 11), (0, 0, 0), 5200, "#ffe6c8", 7); light("AREA", (13, -12, 4), (0, 0, 0), 3200, "#7fa4ff", 7)
    camera((0, -24, 0), (0, 0, 0), 32); scene(l=(-4.25, 0, 0), r=(4.25, 0, 0))
elif what[:4] == "door": # the round door, swinging out to the left in ten steps. Same camera as the vault set, clear background
    i = int(what[4:]); S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; world("#2a3560", .5)
    def d():
        st = mat("#a9b4c6", .26, .95, noise=.12, nscale=1); lathe([(0, -.55), (3.0, -.55), (3.15, -.4), (3.9, -.4), (4.1, -.25), (4.15, .5), (3.7, 1.4), (0, 1.4)], st, 128, rot=(-math.pi/2, 0, 0)); torus((0, -.55, 0), 2.6, .09, GOLD(), (math.pi/2, 0, 0)); torus((0, -.4, 0), 3.55, .06, GOLD(), (math.pi/2, 0, 0))
        [ball((3.55*math.cos(a), -.44, 3.55*math.sin(a)), .17, GOLD(), n=20) for a in (j*math.pi/8 for j in range(16))]; cyl((0, -.5, 0), (0, -1.5, 0), .4, STEEL(.2), b=.05); [cyl((0, -1.3, 0), (1.95*math.cos(a), -1.3, 1.95*math.sin(a)), .12, GOLD()) for a in (j*2*math.pi/5+.3 for j in range(5))]; torus((0, -1.3, 0), 1.55, .13, GOLD(), (math.pi/2, 0, 0)); [ball((2.0*math.cos(a), -1.3, 2.0*math.sin(a)), .23, mat("#c9202c", .2, coat=1)) for a in (j*2*math.pi/5+.3 for j in range(5))]
        [cyl((3.6*math.cos(a), .9, 3.6*math.sin(a)), (4.3*math.cos(a), .9, 4.3*math.sin(a)), .24, STEEL(.15)) for a in (j*math.pi/6 for j in range(12))]
    o = new(d); [setattr(q, "location", Vector(q.location)+Vector((4.5, 0, 0))) for q in o]; group(o, (-4.5, -.3, 0), (0, 0, -math.radians((0, 3, 9, 19, 33, 50, 68, 85, 97, 104)[i])))
    light("AREA", (-9, -14, 11), (0, 0, 0), 5200, "#ffe6c8", 7); light("AREA", (13, -12, 4), (0, 0, 0), 3200, "#7fa4ff", 7); light("POINT", (3, 5, 1), (0, 0, 0), 300*i, "#ffd070", 1.5); camera((0, -24, 0), (0, 0, 0), 32); render(f"{out}/{what}.png", 1920, 1080, PCT, spp)
elif what == "street": # evening street for the piano. The pavement runs across at the front
    sky([(0, "#ff9a5a"), (.25, "#d8588a"), (1, "#2c1f6a")], .75); box(-60, 60, -12, 60, -.3, 0, mat("#5b5a6e", .55, noise=.25, nscale=.8, bump=.1), 0); box(-60, 60, 9.2, 12, 0, .3, mat("#b5aaa8", .7, noise=.15), .05); box(-60, 60, 12, 14, 0, .3, mat("#9a8f92", .8), 0)
    [box(x, x+3, 3.6, 3.9, 0, .01, mat("#f5e6b8", .6), 0) for x in range(-40, 40, 6)]
    C = ("#a8442f", "#d9a55a", "#4f7f9a", "#8a3f5f", "#c7734a", "#5a8a72"); x = -30
    for i in range(8):
        w = R.uniform(6.6, 8.4); h = R.uniform(15, 21); box(x, x+w, 14, 22, 0, h, mat(C[i % 6], .8, noise=.2, nscale=1.5, bump=.1), .05); box(x-.15, x+w+.15, 13.7, 14.2, h-.6, h, mat("#efe2cc", .6), .05); box(x+.4, x+w-.4, 13.8, 14.1, .4, 3.4, mat("#251c30", .1, .2, emit=0), .05); box(x+.55, x+w-.55, 13.7, 13.85, .8, 3.1, mat("#ffb14a", .3, emit=.75), 0)
        a = prism([(0, 0), (1.5, -.9), (1.5, -1.1), (0, -.2)], 0, w-.5, mat(("#d8323f", "#2f8f6a", "#f0b52a")[i % 3], .6), .01); a.rotation_euler = (math.pi/2, 0, -math.pi/2); a.location = (x+w-.25, 13.9, 4.5) if 0 else (x+.25, 13.9, 4.5); a.rotation_euler = (math.pi/2, 0, -math.pi/2); a.scale = (1, 1, -1)
        for f in range(4):
            for q in range(3): X = x+w*(q+.5)/3; z = 5.4+f*3.1; box(X-.75, X+.75, 13.85, 14.05, z, z+2.1, mat("#f3e6d0", .6), .03); box(X-.6, X+.6, 13.8, 13.9, z+.15, z+1.95, mat("#ffb84a", .3, emit=.9) if R.random() < .55 else mat("#2a2f55", .1, .3), .01)
        x += w+.05
    for q in (-14, 14): cyl((q, 10, .3), (q, 10, 7), .12, DARK()); ball((q, 10, 7.4), .5, mat("#ffe6b0", .3, emit=16)); light("POINT", (q, 9, 7), (0, 0, 0), 700, "#ffd090", .5)
    cyl((-8.5, 10, .3), (-8.5, 10, 1.4), .33, mat("#d8202c", .4)); ball((-8.5, 10, 1.45), .33, mat("#d8202c", .4)); box(7.6, 8.9, 9.7, 10.7, .3, 2.2, mat("#1f6a4a", .5), .1)
    light("SUN", (-20, -30, 24), (0, 0, 0), 2.6, "#ffb98a", 4); light("SPOT", (0, -6, 26), (0, 3, 0), 9000, "#fff0d0", .6, spot=26); camera((0, -17, 4.6), (0, 10, 5.2), 30); scene(p=(0, 3.5, 0))
elif what in ("wall", "hole"):
    sky([(0, "#ffb36a"), (.3, "#ff7a6a"), (1, "#4a3aa0")], 1); b0 = [box(-.96, .96, -.45, .45, -.31, .31, mat(c, .85, noise=.4, nscale=3, bump=.5), .05) for c in ("#a8432a", "#b8502f", "#98391f", "#c05c38")]; [setattr(o, "location", (0, -300, 0)) for o in b0]; mo = mat("#b9a68f", .95, bump=.3); mb = box(-1.03, 1.03, -.3, .3, -.38, .38, mo, 0); mb.location = (0, -300, 0)
    for r_ in range(-12, 13):
        for c_ in range(-11, 12):
            x = c_*2.06+(r_ % 2)*1.03; z = r_*.76
            if what == "hole" and math.hypot(x/1.35, z) < 4.1+.8*math.sin(math.atan2(z, x)*5+1)+R.uniform(-.3, .3): continue
            for src, dy in ((R.choice(b0), 0), (mb, .06)): o = link(bpy.data.objects.new("b", src.data)); o.location = (x, dy+(R.uniform(-.05, .05) if dy == 0 else 0), z)
    if what == "hole":
        for i in range(-9, 10): h = R.uniform(3, 9); box(i*3.4-1.6, i*3.4+1.6, 40, 44, -14, -9+h, mat("#5a3a7a", .9), 0); [box(i*3.4+q, i*3.4+q+.35, 39.9, 40, z, z+.5, mat("#ffb84a", .3, emit=1), 0) for q in (-1, -.2, .6) for z in np.arange(-9, -9.6+h, 1.1) if R.random() < .5]
    light("AREA", (-9, -15, 12), (0, 0, 0), 4600, "#ffe0b8", 5); light("AREA", (14, -10, -2), (0, 0, 0), 1300, "#8f9cff", 6); light("SPOT", (0, -22, 6), (0, 0, 0), 5000, "#fff0d8", 1, spot=34, blend=.9); camera((0, -24, 0), (0, 0, 0), 38); scene()
elif what == "curtain": # a little theatre for the pie
    world("#5a2030", .3); m = mat("#b3121f", .55, coat=.1, noise=.15, nscale=1.5); n = 700; v = []; 
    for z in (-1, 16): v += [((i/n-.5)*46, 9+.8*math.sin(i/n*150)+.35*math.sin(i/n*61+1), z) for i in range(n+1)]
    mesh(v, [(i, i+1, n+2+i, n+1+i) for i in range(n)], m, True); [box(-30+i*1.1, -30+(i+1)*1.1-.015, -14, 9.5, -.3, 0, mat(("#a8662e", "#9a5a26", "#b47238")[i % 3], .16, noise=.25, nscale=.9, coat=.8), 0) for i in range(56)]
    v = []; k = 240
    for j in range(9): v += [((i/k-.5)*46, 5.8+.5*math.sin(i/k*120)*(1-j/16), 15-j/8*(2.6+1.9*abs(math.sin(i/k*math.pi*6)))) for i in range(k+1)]
    mesh(v, [(j*(k+1)+i, j*(k+1)+i+1, (j+1)*(k+1)+i+1, (j+1)*(k+1)+i) for j in range(8) for i in range(k)], mat("#c41626", .5), True); [ball(((i/k-.5)*46, 5.7, 15-(2.6+1.9*abs(math.sin(i/k*math.pi*6)))), .16, GOLD(.3), n=12) for i in range(0, k+1, 2)]
    [(cyl((x, -3.2, 0), (x, -3.2, .35), .42, GOLD(.3), .5), ball((x, -3.0, .35), .3, mat("#ffe2a0", .3, emit=12), n=16)) for x in np.arange(-15, 15.1, 2.5)]
    light("SPOT", (-9, -16, 15), (0, 3, 1.5), 9000, "#fff0d0", .4, spot=30); light("SPOT", (9, -16, 15), (0, 3, 1.5), 9000, "#ffe0f0", .4, spot=30); light("AREA", (0, -2.6, .7), (0, 9, 6), 420, "#ffc070", 28, .4); light("AREA", (0, -10, 14), (0, 9, 8), 1300, "#ff9a9a", 14); camera((0, -20, 4.4), (0, 6, 5), 32); scene(p=(0, 1.5, 0))
elif what == "desert": # a canyon for the dynamite
    sky([(0, "#ffc060"), (.12, "#ff7a3a"), (.35, "#e0508a"), (.7, "#5a3ab0"), (1, "#2a1f7a")], 1.1); sand = mat("#e0904a", .95, noise=.2, nscale=.35, bump=.35); box(-90, 90, -16, 120, -1, 0, sand, 0); r1 = mat("#c0502a", .9, noise=.4, nscale=.35, bump=.5)
    for x, y, w, h in ((-23, 34, 6, 15), (-13, 52, 5, 11), (22, 38, 7, 17), (12, 62, 5, 10), (34, 60, 8, 14), (-38, 60, 9, 16), (2, 84, 9, 8)):
        for j, (q, u) in enumerate(((1.25, .28), (1.0, .62), (.92, .86), (1.05, 1.0))): o = rock((x+R.uniform(-.4, .4), y, h*u-h*.17), (w*q, w*.8*q, h*.24), r1, j, .13, 5)
    for x, y, s in ((-9.5, 10, 1.1), (10.5, 12, 1.4), (-15, 5, .8), (14.5, 4, .7), (5.5, 20, .8)): rock((x, y, s*.35), (s*1.4, s, s*.8), r1, 3, .2, 4)
    gr = mat("#3f8a4a", .7, noise=.25, nscale=3, bump=.3)
    for x, y, s in ((-12.5, 13, 1.15), (15, 19, 1.3), (7.5, 34, 1.1)): cyl((x, y, 0), (x, y, 4.6*s), .5*s, gr, b=.2); ball((x, y, 4.6*s), .5*s, gr); [(cyl((x, y, z*s), (x+q*1.35*s, y, z*s), .33*s, gr), ball((x+q*1.35*s, y, z*s), .33*s, gr), cyl((x+q*1.35*s, y, z*s), (x+q*1.35*s, y, (z+1.4)*s), .33*s, gr), ball((x+q*1.35*s, y, (z+1.4)*s), .33*s, gr)) for q, z in ((-1, 2.0), (1, 2.7))]
    light("SUN", (-18, -20, 20), (0, 0, 0), 4.2, "#ffd9a8", 2); camera((0, -19, 4.2), (0, 14, 4.6), 31); scene(-.2, p=(0, 1, 0))
elif what == "loo": # looking straight down. The water is a circle round (0, 0), radius 1.55, drawn by the app
    world("#cfe4ff", .7); a = mat("#eef6f4", .15, coat=1); b = mat("#46b5a6", .15, coat=1); base = [box(-.97, .97, -.97, .97, -.1, 0, m, .04) for m in (a, b)]; [setattr(o, "location", (0, 0, -90)) for o in base]
    for i in range(-7, 8):
        for j in range(-5, 6): o = link(bpy.data.objects.new("t", base[(i+j) % 2].data)); o.location = (i*2, j*2, -3.6)
    po = mat("#ffffff", .06, coat=1); L = lambda pr, m, sy=1.0: setattr(lathe(pr, m, 128), "scale", (1, sy, 1))
    L([(1.45, -2.0), (1.62, -1.7), (2.2, -.7), (2.75, -.15), (2.95, 0), (3.5, 0), (3.75, -.25), (3.6, -1.6), (3.0, -3.6)], po, 1.12); L([(2.72, .1), (2.8, .3), (3.1, .42), (3.5, .38), (3.72, .2), (3.7, .06), (2.72, .06)], mat("#e8b25c", .3, noise=.25, nscale=1.2, coat=1), 1.12)
    box(-3.7, 3.7, 4.1, 6.2, -3, .9, po, .35); cyl((0, 5.1, .9), (0, 5.1, 1.05), .55, STEEL(.12), b=.05); [box(q*1.9-.35, q*1.9+.35, 3.55, 4.1, .1, .5, STEEL(.15), .08) for q in (-1, 1)]
    cyl((8.2, 2.4, -3.5), (8.2, 2.4, -1.6), 1.0, mat("#fffaf0", .9), b=.08); cyl((8.2, 2.4, -1.62), (8.2, 2.4, -1.58), .36, mat("#8a6238", .9)); rug = smoothp([(-3.2, -9), (3.2, -9), (5, -5.4), (4.3, -3.2), (3.6, -3.6), (0, -5.2), (-3.6, -3.6), (-4.3, -3.2), (-5, -5.4)], 8); prism(rug, -3.6, -3.35, mat("#ff6f8f", 1, noise=.2, nscale=9, bump=1), .08)
    d = mat("#ffd23c", .25, coat=1); ball((-8, -.5, -3.0), .8, d, (1.2, 1, .8)); ball((-7.2, .1, -2.4), .5, d); cyl((-6.95, .3, -2.4), (-6.5, .62, -2.45), .17, mat("#ff7a1a", .4), .22)
    light("AREA", (-9, 9, 15), (0, 0, 0), 2600, "#fff0d8", 5); light("AREA", (10, -8, 13), (0, 0, 0), 900, "#bcd4ff", 7); light("AREA", (0, 0, 14), (0, 0, 0), 300, "#ffffff", 3); camera((0, -.01, 26), (0, 0, 0), 52); scene(w=(1.55, 0, -1.9), rim=(2.75, 0, 0))
else: sys.exit("what is " + what)
