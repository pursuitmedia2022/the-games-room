"""The phone skill tests. python phone.py name out.png samples"""
import os, bpy, bmesh, sys, math, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter
name, out, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]); VAR = sys.argv[4] if len(sys.argv) > 4 else ''; MARK = []; rng = np.random.default_rng(3)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.render.resolution_x, S.render.resolution_y = 585, 1266; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .3; S.cycles.max_bounces = 5
src = open("land.py").read(); pr = open("props.py").read()
exec(src[src.index("# --- noise"):src.index("K = 1.25")]); exec(src[src.index("def grid("):src.index("land = grid(")]); exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')]); exec(pr[:pr.index("PINES = [")]); PINES = [pine_mesh(i) for i in range(4)]
def look(c, a, lens=50): o = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(o); S.camera = o; o.location = c; o.data.lens = lens; o.data.sensor_fit = "HORIZONTAL"; o.data.sensor_width = 20; o.rotation_euler = (Vector(a) - Vector(c)).to_track_quat("-Z", "Y").to_euler()
def sun(d, e=4.5, c=(1, .8, .58), a=.04): s = bpy.data.lights.new("s", "SUN"); s.energy = e; s.color = c; s.angle = a; o = bpy.data.objects.new("s", s); S.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler()
def spot(p, e, c, r=.3): s = bpy.data.lights.new("p", "POINT"); s.energy = e; s.color = c; s.shadow_soft_size = r; o = bpy.data.objects.new("p", s); S.collection.objects.link(o); o.location = p
def sky(c, s): w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*c, 1); w.node_tree.nodes["Background"].inputs[1].default_value = s
def ball(p, r, M, sc=(1, 1, 1), rot=(0, 0, 0)): return link(mesh(lambda b: bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=r), M, True), "b", p, rot, sc)
def torus(p, R, r, M, rot=(0, 0, 0)):
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, 72), np.linspace(0, 2 * np.pi, 20)); o = grid("t", (R + r * np.cos(v)) * np.cos(u), (R + r * np.cos(v)) * np.sin(u), r * np.sin(v), {}); o.data.materials.append(M); o.location = p; o.rotation_euler = rot; return o
def ground_(f, x0, x1, y0, y1, M, n_=400): X, Y = np.meshgrid(np.linspace(x0, x1, n_), np.linspace(y0, y1, n_)); Z = f(X, Y); o = grid("g", X, Y, Z, {}); o.data.materials.append(M); return Z
def bump(M, sc, st, d=.05): n, l = M.node_tree.nodes, M.node_tree.links; b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = st; b.inputs["Distance"].default_value = d; l.new(tex(n, l, sc, 8, .7), b.inputs["Height"]); l.new(b.outputs[0], n["Principled BSDF"].inputs["Normal"]); return M
def glow(name, c, e): M, n, l, B = mat(name); B.inputs["Base Color"].default_value = (*c, 1); B.inputs["Emission Color"].default_value = (*c, 1); B.inputs["Emission Strength"].default_value = e; return M
def cylb(a, b, r1, r2, M, seg=20): a, b = np.array(a, float), np.array(b, float); d = b - a; o = link(cyl(r1, r2, np.linalg.norm(d), M, seg), "c", tuple((a + b) / 2)); o.rotation_euler = Vector(d).to_track_quat("Z", "Y").to_euler(); return o
def text(t, p, size, M, rot=(0, 0, 0)): c = bpy.data.curves.new("x", "FONT"); c.body = t; c.size = size; c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = .012; c.materials.append(M); o = bpy.data.objects.new("x", c); S.collection.objects.link(o); o.location = p; o.rotation_euler = rot; return o
SNOWB = bump(simple("snowb", (.86, .9, .97), .6), 2.5, .5, .08); BARK = bump(simple("bark", (.16, .085, .045), .85, .5, 3, (1, 1, 6)), 6, .9, .06); DARK = simple("dark", (.012, .012, .015), .4)
def pines(P):
    for i, (x, y, zz, h_) in enumerate(P): link(PINES[i % 4], "p", (x, y, zz), (0, 0, i * 1.3), (h_ * 1.1, h_ * 1.1, h_))
def peaks(y0, h_, b):
    X, Y = np.meshgrid(np.linspace(-24, 24, 700), np.linspace(y0, y0 + 26, 380)); k = np.clip((Y - y0) / 12, 0, 1); Z = (np.clip(fbm(X * .085 + 7, Y * .085, 12, 8, True) + .45, 0, None) ** 1.2 * h_ * 1.25) * k; nn = np.gradient(Z, axis=1) / np.gradient(X, axis=1); sn = np.clip((1.25 - abs(nn) + .5 * fbm(X, Y, 91)) * 2.5, 0, 1)
    M, n, l, B = mat("peaks"); a = n.new("ShaderNodeAttribute"); a.attribute_name = "snow"; l.new(mix(n, l, a.outputs["Fac"], (.23, .24, .32), (.80, .85, .95)), B.inputs["Base Color"]); o = grid("peaks", X, Y, Z - .2, {"snow": sn}); o.data.materials.append(M)
# everything: y = away from you, z = up. The middle third of the screen is where the game happens.
if name == "boots":
    L = bump(simple("leather", (.19, .062, .02), .5, .28, 2), 9, .35, .03); LD = bump(simple("tongue", (.13, .05, .022), .6, .3, 3), 9, .4, .03); LACE = bump(simple("lace", (.72, .04, .035), .7, .18, 30), 60, .6, .02); STI = simple("stitch", (.85, .68, .4), .8)
    ground_(lambda x, y: -.15 - .05 * x ** 2, -3, 3, -9, 9, LD)
    for sd in (-1, 1):
        X, Y = np.meshgrid(np.linspace(0, 1, 200), np.linspace(-9, 9, 380)); xx = sd * (.62 + .05 * np.sin(Y * .7) + X * 4); o = grid("flap", xx if sd > 0 else xx, Y, .34 * np.minimum(1, X * 14) ** .5 - .16 * X ** 2 + .04 * fbm(X * 5, Y, 9), {}); o.data.materials.append(L)
        for q in np.arange(-8.6, 8.6, .26): link(cyl(.022, .022, .17, STI, 8), "st", (sd * (.80 + .05 * math.sin(q * .7)), q, .36), (pi / 2, 0, 0))
        for q in np.arange(-8.6, 8.6, .26): link(cyl(.022, .022, .17, STI, 8), "st", (sd * (1.72 + .05 * math.sin(q * .7)), q, .33), (pi / 2, 0, 0))
    ey = [-3.0, -1.8, -.6, .6, 1.8, 3.0]
    for yv in ey:
        for sd in (-1, 1): torus((sd * 1.22, yv, .38), .15, .055, GOLD); link(cyl(.13, .13, .02, DARK, 24), "h", (sd * 1.22, yv, .37))
    def lace(a, b, lift=.5): a, b = np.array(a), np.array(b); u = np.linspace(0, 1, 30)[:, None]; tube([tuple(p) for p in a + (b - a) * u + np.array([0, 0, 1]) * np.sin(u * pi) ** .4 * lift * .5], .085, LACE)
    if VAR != 'bare':
     for i in range(3): lace((-1.22, ey[i], .34), (1.22, ey[i + 1], .34)); lace((1.22, ey[i], .34), (-1.22, ey[i + 1], .34), .85)
    MARK += [(sd * 1.22, yv, .38) for yv in ey for sd in (-1, 1)]
    if VAR != 'bare':
     lace((-1.22, ey[0], .34), (1.22, ey[0], .34)); u = np.linspace(0, 1, 60)
     for sd in (-1, 1): tube([(sd * (1.22 - .1 * a + .9 * a * a * (1 if sd > 0 else .5)), ey[3] - 2.3 * a * a * (1 if sd > 0 else .8) + .5 * a, .36 + .5 * sin(min(1, a * 1.1) * pi) + .1) for a in u], .085, LACE)
    look((0, -1.2, 13), (0, 0, 0), 50 * 20 / 36 * 1.15); sun((.6, .5, -.8), 4); sky((.6, .7, 1), .8)
elif name == "fire":
    ground_(lambda x, y: .14 * fbm(x * .8, y * .8, 4), -12, 12, -9, 26, SNOWB); peaks(20, 9, .9)
    for i in range(11): a = i / 11 * 2 * pi; link(ROCKS[i % 4], "r", (1.25 * cos(a), 1.25 * sin(a), .1), tuple(rng.uniform(0, 6, 3)), (.34, .3, .28))
    for i in range(7): a = i / 7 * 2 * pi + .3; cylb((.95 * cos(a), .95 * sin(a), .08), (-.12 * cos(a), -.12 * sin(a), 1.35), .13, .1, BARK)
    EMB = glow("ember", (1, .22, .02), 9); FL = [glow("f1", (1, .28, .02), 7), glow("f2", (1, .55, .06), 11), glow("f3", (1, .85, .35), 16)]
    MARK += [(0, -2.1, .3), (0, -.45, .9)]; COLD = VAR == 'cold'
    for i in range(0 if COLD else 14): ball((rng.normal(0, .35), rng.normal(0, .3) - .2, .12), rng.uniform(.05, .12), EMB)
    for i, (x, y, h_, r_, k) in enumerate([] if COLD else [(-.34, -.35, 1.35, .3, 0), (.36, -.3, 1.2, .28, 0), (0, -.45, 1.9, .36, 1), (.05, -.62, 1.15, .22, 2)]):
        T, A = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 2 * pi, 28)); R_ = r_ * np.sin(np.pi * T ** .55) ** .9; sw = .13 * np.sin(T * 5 + i * 2) * T; o = grid("fl", x + sw + R_ * np.cos(A), y + R_ * np.sin(A) * .6, .15 + h_ * T, {}); o.data.materials.append(FL[k])
    # the two sticks you rub: a drill standing in a hearth board, in front
    link(box(1.9, .5, .18, WOOD, .04), "hearth", (0, -2.1, .16), (0, 0, .06)); cylb((.0, -2.1, .22), (.16, -2.1, 2.0), .1, .1, BARK); COLD or ball((0, -2.12, .3), .12, EMB)
    for i in range(0 if COLD else 9): ball((rng.normal(0, .14), -2.3 + rng.normal(0, .08), .27), .03, EMB)
    pines([(-3.6, 6, 0, 4.4), (3.8, 7, 0, 5), (-1.6, 11, 0, 5.2), (1.9, 12, 0, 5.8), (-5, 13, 0, 6), (5.2, 14, 0, 6.4), (0, 16, 0, 6)])
    look((0, -9.5, 4.0), (0, 0, 1.35), 50 * 20 / 36 * 1.0); spot((0, -.5, 1.0), .1 if COLD else 520, (1, .45, .14)); spot((0, -2.5, .7), 5 if COLD else 26, (1, .4, .1), .1); sun((.4, .5, -.7), .5, (.5, .65, 1)); sky((.06, .11, .32), .8)
elif name == "tent":
    ground_(lambda x, y: .12 * fbm(x * .7, y * .7, 4), -12, 12, -11, 26, SNOWB); peaks(24, 11, 1); CAN = bump(simple("canvas", (.80, .10, .015), .8, .12, 3), 40, .3, .02); CIN = simple("inside", (.10, .03, .02), .9); g = np.linspace(0, 1, 60)
    for sd in (-1, 1): U, V = np.meshgrid(g, g); o = grid("side", sd * 2.5 * U, 1 + 4 * V, 3.1 * (1 - U) - .22 * np.sin(U * pi) * (1 + .3 * np.sin(V * 9)), {}); o.data.materials.append(CAN)
    U, V = np.meshgrid(g, g); o = grid("in", 2.4 * (U * 2 - 1) * V, U * 0 + 1.3, 3.0 * (1 - V), {}); o.data.materials.append(CIN)
    for sd in (-1, 1): o = grid("door", sd * (2.5 * V * (1 - U) + U * V * (1.5 + .3 * np.sin(V * 6))), .98 - U * .5 * V, 3.1 * (1 - V) + 0 * U, {}); o.data.materials.append(CAN)
    cylb((0, .95, 0), (0, .95, 3.35), .06, .06, WOODU); PEG = simple("peg", (.85, .66, .2), .35); PEG.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = .7
    for i, (x, d_) in enumerate([(-1.75, 1.15), (0, 1.15), (1.75, 1.15)] if VAR == 'up' else [(-1.75, .25), (0, .5), (1.75, 1.15)]): MARK.append((x - .07, -2.86, .1 + d_ * .7)); cylb((x, -2.6, -.6 + 0 * d_), (x - .08, -2.9, .2 + d_ * .75), .07, .1, PEG); torus((x - .07, -2.86, .1 + d_ * .7), .17, .05, PEG, (pi / 2, 0, 0)); tube([(x - .07, -2.75, .1 + d_ * .55), (x * .55, .9, 2.2 if x else 3.2)], .03, ROPE)
    if VAR != 'up': cylb((.5, -3.6, 3.0), (2.4, -4.2, 2.1), .11, .13, WOODU); hd = link(box(.62, .62, 1.05, METAL, .09), "head", (.38, -3.55, 3.05), (0, .43, -.3))
    pines([(-4.6, 9, 0, 5), (4.6, 10, 0, 5.6), (-2.4, 14, 0, 6), (2.6, 15, 0, 6.4), (6.5, 15, 0, 6)]); look((0, -11.5, 4.6), (0, 0, 1.3), 50 * 20 / 36 * 1.0); sun((.7, .6, -.6)); sky((.36, .55, 1), .9)
elif name == "log":
    RK, n, l, B = mat("cliff"); rk = ramp(n, [(.3, (.09, .09, .12)), (.7, (.38, .33, .3))]); l.new(tex(n, l, .8, 12, .7, (1, 1, 2)), rk.inputs[0]); ge = n.new("ShaderNodeNewGeometry"); sx2 = n.new("ShaderNodeSeparateXYZ"); l.new(ge.outputs["Normal"], sx2.inputs[0]); mp = n.new("ShaderNodeMapRange"); mp.inputs[1].default_value = .6; mp.inputs[2].default_value = .75; l.new(sx2.outputs[2], mp.inputs[0]); l.new(mix(n, l, mp.outputs[0], rk.outputs[0], (.86, .9, .97)), B.inputs["Base Color"])
    def f(x, y): e = 1.0 * fbm(x * .5, y * 0 + 3, 7, 5, True); gap = np.clip((y + 1.2 + e * .5) / .5, 0, 1) * np.clip((9.5 + e - y) / .6, 0, 1); return -gap * 14 + .25 * fbm(x * .5, y * .5, 5) + np.clip(y - 11, 0, 9) * .25
    ground_(f, -14, 14, -9, 26, RK, 900); peaks(27, 13, 1); X, Z_ = np.meshgrid(np.linspace(-14, 14, 700), np.linspace(-14, 0, 400)); o = grid("wall", X, 9.6 - 1.2 * fbm(X * .5, Z_ * .45, 17, 6, True), Z_, {}); o.data.materials.append(RK)
    T, A = np.meshgrid(np.linspace(0, 1, 260), np.linspace(0, 2 * pi, 60)); R_ = .62 + .05 * fbm(A * 3, T * 30, 8) + .05 * np.cos(A * 7); o = grid("log", R_ * np.cos(A) + .15 * np.sin(T * 3), -2.6 + T * 13.2, .15 + R_ * np.sin(A), {}); o.data.materials.append(BARK); ball((0, -2.62, .15), .63, simple("cut", (.62, .42, .22), .8, .3, 8), (1, .1, 1))
    for i in range(16): y = rng.uniform(-1.8, 9.5); ball((rng.uniform(-.2, .3), y, .72), rng.uniform(.12, .3), SNOW, (1, 1.6, .35))
    MARK += [(0, -1.6, .8), (0, 9.4, .8)]
    pines([(-3.5, 13, .4, 4), (3.2, 12.5, .3, 3.6), (-6, 15, 1, 5), (6, 15, 1, 5), (-1.4, 17, 1.4, 5), (1.8, 18, 1.6, 5.4), (4.2, 19, 2, 6), (-4.2, 20, 2, 6)]); look((0, -9.5, 5.4), (0, 3.2, .2), 50 * 20 / 36 * .95); sun((.6, .5, -.75)); sky((.36, .55, 1), .9)
elif name == "bear":
    FUR = bump(simple("fur", (.20, .095, .04), .95, .35, 14), 34, 1, .07); MUZ = bump(simple("muz", (.52, .34, .19), .95, .25, 14), 34, .9, .05); CW = simple("cream", (.93, .9, .82), .45); GR = simple("green", (.02, .24, .10), .4); ROCKM = bump(simple("cave", (.11, .10, .12), .9, .45, 1.2), 1.6, 1, .35)
    ground_(lambda x, y: .15 * fbm(x * .7, y * .7, 4) - .1, -9, 9, -9, 10, bump(simple("floor", (.20, .15, .12), .95, .4, 2), 3, .8, .1)); X, Z_ = np.meshgrid(np.linspace(-7, 7, 500), np.linspace(-1, 13, 500)); q = np.sqrt((X / 3.6) ** 2 + (np.maximum(0, Z_ - 1) / 4.6) ** 2); edge = np.clip((q - .92 + .14 * fbm(X * .7, Z_ * .7, 3)) * 4, 0, 1); o = grid("cave", X, 6 - edge * 7 - 1.3 * fbm(X * .5, Z_ * .5, 8, 6, True) * edge, Z_, {}); o.data.materials.append(ROCKM)
    for i in range(26): a = i / 26 * pi; x = 3.3 * cos(a); zz = 1 + 4.25 * sin(a); (zz > 3.2) and cylb((x, -1.2, zz + .5), (x, -1.15, zz - rng.uniform(.2, .9)), .13, .0, simple("ice", (.7, .87, .97), .15), 10)
    # a sleeping bear on a poker chip, like every other face in the house
    c = np.array([0, .6, 1.75]); d = link(mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=96, radius1=1.72, radius2=1.72, depth=.5), GR, False, .09), "chip", tuple(c), (pi / 2, 0, 0))
    for i in range(8): a = i / 8 * 2 * pi + .2; o = link(box(.62, .54, .5, CW, .05), "edge", (c[0] + 1.5 * cos(a), c[1], c[2] + 1.5 * sin(a)), (0, -a + pi / 2, 0))
    ball(c + [0, -.2, 0], 1.3, FUR, (1, .62, 1))
    for sd in (-1, 1):
        ball(c + [sd * 1.12, -.15, 1.25], .46, FUR, (1, .5, 1)); ball(c + [sd * 1.12, -.36, 1.22], .27, MUZ, (1, .4, 1)); u = np.linspace(-1, 1, 24); 
        if VAR == 'awake': ball(c + [sd * .50, -.80, .30], .30, CW, (1, .7, 1.1)); ball(c + [sd * .50, -1.02, .27], .13, DARK, (1, .6, 1)); tube([tuple(c + [sd * (.52 + .30 * a), -.97, .70 + .13 * a]) for a in u], .075, FUR)
        else: tube([tuple(c + [sd * .52 + .27 * a, -.98 + .04 * a * a, .30 - .16 * (1 - a * a)]) for a in u], .045, DARK); tube([tuple(c + [sd * .52 + .25 * a, -.93, .62 + .05 * a * -sd]) for a in u], .06, FUR)
    ball(c + [0, -.85, -.32], .56, MUZ, (1.1, .75, .82)); ball(c + [0, -1.26, -.1], .19, DARK, (1.25, .8, .85)); ball(c + [0, -1.24, -.5], .13, DARK, (1.2, .5, 1)); BUB = simple("bub", (.7, .9, 1), .03); BUB.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value = .92; VAR == 'awake' or ball(c + [.42, -1.45, -.02], .3, BUB); VAR == 'awake' and ball(c + [0, -1.19, -.62], .24, DARK, (1.2, .5, 1)); MARK += [tuple(c), (0, -4, .3)]
    # the honey pot you are after
    look((0, -10.5, 3.6), (0, 0, 2.35), 50 * 20 / 36 * 1.05); sun((.45, .75, -.5), 3.2); sky((.30, .42, .8), .55); spot((0, -4, 5), 90, (1, .75, .5), 1)
elif name == "compass":
    ground_(lambda x, y: -.62 + .1 * fbm(x * .5, y * .5, 4), -7, 7, -11, 13, bump(simple("map", (.50, .31, .13), .9, .16, 1.2), 5, .4, .04)); INK = simple("mapink", (.2, .09, .04), .9)
    for r_ in range(9): a = np.linspace(0, 2 * pi, 200); R_ = 1.2 + r_ * .75 + .35 * fbm(np.cos(a) * 1.3 + r_ * .1, np.sin(a) * 1.3, 3); tube([(1.2 + R_[i] * cos(a[i]), 5.2 + R_[i] * sin(a[i]), -.52) for i in range(200)], .015, INK); tube([(-1.5 + R_[i] * cos(a[i]), -5.4 + R_[i] * sin(a[i]), -.52) for i in range(200)], .015, INK)
    BR = bump(simple("brass", (.86, .55, .16), .28, .15, 4), 30, .15, .02); BR.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = .95; link(cyl(2.05, 2.05, .55, BR, 128), "case", (0, 0, -.25)); torus((0, 0, .05), 1.98, .14, BR); torus((0, 0, .03), 1.72, .05, BR); link(cyl(1.75, 1.75, .04, simple("dial", (.92, .87, .74), .6), 128), "dial", (0, 0, .02)); torus((0, 2.42, -.2), .3, .08, BR)
    for i in range(72): a = i / 72 * 2 * pi; L_ = .18 if i % 9 == 0 else .09; link(box(.035 if i % 9 == 0 else .018, L_, .02, DARK, .001), "tick", ((1.62 - L_ / 2) * sin(a), (1.62 - L_ / 2) * cos(a), .045), (0, 0, -a))
    for t_, a in (("N", 0), ("E", pi / 2), ("S", pi), ("W", 3 * pi / 2)): text(t_, (1.17 * sin(a), 1.17 * cos(a), .05), .46, RED if t_ == "N" else DARK)
    for t_, a in (("NE", pi / 4), ("SE", 3 * pi / 4), ("SW", 5 * pi / 4), ("NW", 7 * pi / 4)): text(t_, (1.2 * sin(a), 1.2 * cos(a), .05), .22, DARK)
    a = .62; dv = np.array([sin(a), cos(a), 0]); sv = np.array([cos(a), -sin(a), 0])
    def tri(s_, M_):
        b = bmesh.new(); P = [dv * 1.45 * s_, sv * .16, -sv * .16]; v = [b.verts.new((*(p[:2]), .16)) for p in P] + [b.verts.new((0, 0, .26))]; [b.faces.new([v[i] for i in q]) for q in ((0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1))]; bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new("n"); b.to_mesh(me); me.materials.append(M_); link(me, "needle")
    MARK += [(0, 0, .1), (0, 1.62, .1), (1.62, 0, .1)]
    if VAR != 'bare': tri(1, RED); tri(-1, simple("steel", (.75, .78, .84), .3)); ball((0, 0, .26), .1, BR)
    look((0, -3.2, 12), (0, -.1, 0), 50 * 20 / 36 * 1.25); sun((.6, .4, -.8), 4); sky((.55, .65, 1), .7)
from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update(); print('MARK', name, [(round(q.x * 100, 1), round(100 - q.y * 100, 1)) for q in (wv(S, S.camera, Vector(m)) for m in MARK)])
S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
