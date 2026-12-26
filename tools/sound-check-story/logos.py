# The Sound Check logo options, real 3D on a see-through background: python logos.py <pipes|pipes-gold|pipes-rim|pipes-leaf|mask|candles|phantom|chandelier|frame> <scale%> <samples> <outdir> <fonts dir> <hosts dir>
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, "opera.py")).read(); name, scale, spp, out, fonts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
exec(src[src.index("from kit import *"):src.index("name, scale")]); exec(src[src.index("reset(); P"):src.index("if name in (")])
W, H = 1500, 960; wine = mat("#1e0208", .6); flame = mat("#ffc25a", emit=30); wax = mat("#fff0d0", .5, emit=.15); ivory = mat("#fff4dc", .28, coat=.8); shine = mat("#ffb92e", .24, 1); P = {}
def words(s, x, z, size, face, font, y=0, deep=.16, edge=wine, fat=.045, space=1.07):
    """raised letters standing on z, centred on x, with a darker, fatter copy behind them. Returns the left and right edge."""
    f = bpy.data.fonts.load(os.path.join(fonts, font+".ttf"), check_existing=True); r = None
    for m, off, d, yy, bv in ((face, 0, deep, y, .035), (shine if edge is wine else edge, fat*.4, deep*.6, y+deep*1.1, .02), (edge, fat, deep*.8, y+deep*2.2, 0)):
        c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = f; c.size = size; c.align_x = "CENTER"; c.space_character = space; c.extrude = d; c.bevel_depth = bv; c.bevel_resolution = 3; c.offset = off*size-bv*.6; c.resolution_u = 10
        o = link(bpy.data.objects.new("t", c)); o.rotation_euler = (pi/2, 0, 0); o.location = (x, yy, z); c.materials.append(m); bpy.context.view_layer.update()
        if r is None: r = (x+o.bound_box[0][0], x+o.bound_box[6][0], z+o.bound_box[0][1], z+o.bound_box[6][1])
    return r
def gilt(z0, z1, stops, rough=.2, metal=1.0, bump=0, lift=0):
    """gold that changes colour up the letter: stops = (height 0 to 1, colour)"""
    m = mat("#ffb92e", rough, metal, bump=bump, nscale=9); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); q = nt.nodes.new("ShaderNodeSeparateXYZ"); k = nt.nodes.new("ShaderNodeMapRange"); k.inputs[1].default_value = z0; k.inputs[2].default_value = z1; c = nt.nodes.new("ShaderNodeValToRGB"); e = c.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for i, (p, h) in enumerate(stops): e[i].position = p; e[i].color = (*lin(h), 1)
    nt.links.new(g.outputs["Position"], q.inputs[0]); nt.links.new(q.outputs[2], k.inputs[0]); nt.links.new(k.outputs[0], c.inputs[0]); nt.links.new(c.outputs[0], b.inputs["Base Color"])
    if lift: nt.links.new(c.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = lift # keeps the shadow side gold, not brown
    return m
def raised(s, z, size, face, rim, font, y): # Sound Check's own letters: a gold face, a fat polished edge, and dark behind so they stand off the pipes
    f = bpy.data.fonts.load(os.path.join(fonts, font+".ttf"), check_existing=True)
    for m, off, d, yy, bv in ((face, -.012, .1, y-.12, .012), (rim, .004, .14, y+.02, .085), (mat("#0a0103", 1), .042, .14, y+.32, 0)):
        c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = f; c.size = size; c.align_x = "CENTER"; c.space_character = 1.08; c.extrude = d; c.bevel_depth = bv; c.bevel_resolution = 5; c.offset = off*size-bv*.75; c.resolution_u = 12; o = link(bpy.data.objects.new("t", c)); o.rotation_euler = (pi/2, 0, 0); o.location = (0, yy, z); c.materials.append(m)
def candle(x, y, z, h, r, k):
    lathe([(0, 0), (r*1.5, 0), (r*1.65, r*.25), (r*1.1, r*.3), (0, r*.3)], shine, 48, loc=(x, y, z)); cyl((x, y, z), (x, y, z+h), r, wax, n=40, b=.03); cyl((x, y, z+h), (x, y, z+h+r*.5), .025, dark, n=8)
    for a, l in ((-1.9, .5), (-1.1, .3), (-2.6, .24)): cyl((x+r*.97*cos(a), y+r*.97*sin(a), z+h-.02), (x+r*cos(a), y+r*sin(a), z+h-l*h), r*.17, wax, r*.22); ball((x+r*cos(a), y+r*sin(a), z+h-l*h), r*.24, wax)
    ball((x, y, z+h+r*1.35), r*.5, flame, (1, 1, 2.1), 20); P[f"f{k}"] = (x, y, z+h+r*1.35); light("POINT", (x, y-.5, z+h+r*1.4), (0, 0, 0), 26, "#ffb868", .2)
def mask(cx, y, cz, k):
    o = np.array([(0, 1.28), (.5, 1.38), (1.02, 1.18), (1.34, .62), (1.34, -.02), (1.16, -.62), (.86, -1.08), (.55, -1.16), (.33, -.86), (.36, -.58), (.1, -.5), (-.16, -.42), (-.17, -.16), (-.06, .22), (-.04, .75)]); n = 240; m = len(o); pts = []
    for i in range(n):
        t = i/n*m; j = int(t); u = t-j; a, b, c, d = (o[(j+q) % m] for q in (-1, 0, 1, 2)); pts.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    e = np.array([.6, .14]); v, fc, S = [], [], 46
    def height(x, z): return .95-.42*x*x-.2*z*z+.5*np.exp(-((x+.02)/.17)**2)*np.clip((.62-z)/1.0, 0, 1)*(z > -.75)+.17*np.exp(-((z-.52-.18*x+.22*x*x)/.13)**2)*np.exp(-((x-.6)/.5)**2)-.2*np.exp(-((x-.6)/.36)**2-((z-.14)/.24)**2)+.1*np.exp(-((x-.75)/.3)**2-((z+.38)/.2)**2)
    for s in range(S):
        for p in pts: a = np.arctan2(p[1]-e[1], p[0]-e[0]); q = e+np.array([.31*cos(a), .15*sin(a)+.05*cos(a)]); w = q+(p-q)*(s/(S-1)); v.append((cx+(w[0]-.55)*k, y-height(w[0], w[1])*k*.8, cz+w[1]*k))
    for s in range(S-1): fc += [(s*n+i, s*n+(i+1) % n, (s+1)*n+(i+1) % n, (s+1)*n+i) for i in range(n)]
    me = bpy.data.meshes.new("m"); me.from_pydata(v, [], fc); me.polygons.foreach_set("use_smooth", [True]*len(me.polygons)); ob = link(bpy.data.objects.new("m", me)); me.materials.append(mat("#f4efe4", .3, coat=.8)); q = ob.modifiers.new("s", "SOLIDIFY"); q.thickness = .07*k; q.offset = 0; q = ob.modifiers.new("b", "BEVEL"); q.width = .02*k; q.segments = 3; q.limit_method = "ANGLE"
    cable([(cx+(p[0]-.55)*k, y-height(p[0], p[1])*k*.8-.02, cz+p[1]*k) for p in pts+pts[:1]], .028*k, shine)
sky([(0, "#4a1c18"), (.5, "#b07848"), (1, "#fff0d8")], .85)
kind = name; name = name.split("-")[0]
if name == "pipes": # organ pipes that go up and down like the bars on a sound meter
    hs = [2.3, 3.1, 2.6, 3.9, 3.3, 4.6, 3.8, 5.3, 4.4, 5.3, 3.8, 4.6, 3.3, 3.9, 2.6, 3.1, 2.3]
    for i, h in enumerate(hs):
        x = (i-8)*.62; z0 = -2.35; zt = z0+h+.9; lathe([(.05, 0), (.27, .55), (.27, h+.9), (.23, h+.9), (.22, h+.5)], (shine if i % 2 else brass) if kind == "pipes" else mat("#a8641c" if i % 2 else "#8a4c18", .28, 1), 48, loc=(x, 1.2, z0)); torus((x, 1.2, zt), .27, .035, shine); box(x-.13, x+.13, .86, .95, zt-.95, zt-.6, dark, .04); torus((x, 1.2, zt-1.05), .275, .03, shine)
    if kind == "pipes": words("Sound", 0, -.05, 2.55, ivory, "Cinzel", y=-.3); words("Check", 0, -1.95, 2.55, ivory, "Cinzel", y=-.3)
    else:
        for t, z in (("Sound", -.05), ("Check", -1.95)):
            G = {"pipes-gold": lambda: gilt(z, z+1.8, ((0, "#f2a000"), (.42, "#ffbe00"), (.58, "#ffd428"), (1, "#ffec78")), .24, .85, lift=.36), "pipes-rim": lambda: gilt(z, z+1.8, ((0, "#ffd884"), (.5, "#fff0c8"), (1, "#fffaf0")), .3, .25), "pipes-leaf": lambda: gilt(z, z+1.8, ((0, "#ffb01e"), (1, "#ffe9a0")), .32, 1, .35)}[kind]()
            raised(t, z, 2.6, G, shine, "Cinzel", -.45)
if name == "mask": mask(0, 2.2, .35, 2.7); words("Sound Check", 0, -.7, 1.85, shine, "Limelight", y=-1.5)
if name == "candles":
    a = words("Sound", 0, .1, 3.3, ivory, "Pirata", fat=.03); words("Check", 0, -2.15, 3.3, shine, "Pirata", fat=.03); [candle(x, .05, z, h, .24, i) for i, (x, z, h) in enumerate(((a[0]-.55, .1, 1.7), (a[1]+.55, .1, 1.7), (-.05, 1.72, 1.0)))]
if name == "phantom": # his face is the O
    s = words("S", -3.2, .1, 2.9, shine, "Cinzel"); u = words("und", 1.95, .1, 2.9, shine, "Cinzel"); words("Check", .0, -2.0, 2.9, ivory, "Cinzel"); P["o"] = (-1.42, 0, 1.0); P["r"] = (-.32, 0, 1.0)
if name == "chandelier": # the words hang off the chandelier on chains
    crystal = mat("#eaf2ff", .04, coat=1, trans=.55); R0, z0 = 4.3, 2.6; torus((0, 0, z0), R0, .13, shine); torus((0, 0, z0-.3), R0-.05, .06, shine); torus((0, 0, z0+1.35), 2.3, .1, shine); lathe([(0, 2.2), (.4, 2.0), (.2, 1.3), (.5, .5), (.22, -.2), (0, -.4)], shine, 48, loc=(0, 0, z0)); cyl((0, 0, z0+2), (0, 0, z0+3.2), .07, shine); q = 0
    for r0, z, n in ((R0, z0, 14), (2.3, z0+1.35, 9)):
        for i in range(n):
            a = 2*pi*(i+.5)/n; x, y = r0*cos(a), r0*sin(a); cyl((x, y, z), (x, y, z+.75), .11, wax, n=20); ball((x, y, z+1.0), .15, flame, (1, 1, 1.9), 14); cable([(x, y, z), (x*.5, y*.5, z-.1), (0, 0, z+.35)], .055, shine)
            if y < .2: P[f"f{q}"] = (x, y, z+1.0); q += 1; [ball((x, y-.05, z-.5-.27*k), .13-.02*k, crystal, n=16) for k in range(3)]
        for i in range(n): a, b = 2*pi*(i+.5)/n, 2*pi*(i+1.5)/n; [ball((r0*cos(a+(b-a)*t/7), r0*sin(a+(b-a)*t/7), z-.2-.42*sin(pi*t/7)), .06, crystal, n=10) for t in range(8)]
    for x in (-3.2, 3.2): [torus((x, -1.0, 2.2-.2*k), .1, .03, shine, rot=(pi/2, 0, pi/2*(k % 2))) for k in range(5)]
    words("Sound Check", 0, .2, 1.95, ivory, "PlayfairDisplaySC", y=-1.6)
if name == "frame": # a gilt oval picture frame hung with velvet
    a0, b0 = 5.0, 2.95; plum = mat("#241046", .75, noise=.25, nscale=1.5); o = cyl((0, .5, .35), (0, .75, .35), 1, plum, n=128); o.scale = (a0, b0, 1)
    for k, t, y, m in ((1, .26, .15, shine), (.915, .09, .05, ivory), (1.075, .1, .3, shine)): cable([(a0*k*cos(2*pi*i/160), y, .35+b0*k*sin(2*pi*i/160)) for i in range(161)], t, m)
    for i in range(44): t = 2*pi*i/44; ball((a0*1.0*cos(t), -.12, .35+b0*1.0*sin(t)), .11, shine, n=16)
    for d in (-1, 1): # scrolls at the top and the bottom
        for z, e in ((.35+b0, 1), (.35-b0, -1)): cable([(d*(.35+.0*t+1.7*t/20*1.0+.32*cos(t*.42)*(1-t/30)), -.15, z+e*(.28+.36*sin(t*.42)*(1-t/26))) for t in range(21)], .085, shine)
    ball((0, -.2, .35+b0+.35), .36, mat("#b0102c", .08, coat=1), (1, .6, 1.15)); torus((0, -.15, .35+b0+.35), .4, .07, shine, rot=(pi/2, 0, 0))
    words("Sound", 0, .5, 2.3, ivory, "PlayfairDisplaySC", y=-.5); words("Check", 0, -1.3, 2.3, shine, "PlayfairDisplaySC", y=-.5)
light("AREA", (-5, -9, 7), (0, 0, 0), 900 if kind == "pipes-gold" else 1500, "#ffe8c8" if kind != "pipes-gold" else "#ffe6a0", 4); light("AREA", (6, -8, 2), (0, 0, 0), 230 if kind == "pipes-gold" else 520, "#ffb880" if kind != "pipes-gold" else "#ffd060", 5); light("AREA", (0, -16, 5), (0, 0, 0), 420 if kind == "pipes-gold" else 1350, "#fff0d8", 9, 5); light("AREA", (0, -6, -6), (0, 0, 0), 260, "#ff8a5a" if kind != "pipes-gold" else "#ffc060", 6, 2); light("AREA", (0, 5, 7), (0, 0, 1), 900, "#ffd0a0", 6)
camera((0, -22, -.6), (0, 0, {"chandelier": 1.6, "frame": .4}.get(name, .55)), {"chandelier": 58}.get(name, 64)); bpy.context.scene.render.film_transparent = True; P["c"] = (0, 0, 0); render(f"{out}/{kind}.png", W, H, scale, spp, 0, pts=P)
