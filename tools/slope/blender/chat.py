"""The places where the climbers of Uphill Battle stop for a chat. python chat.py scene outdir width samples   -> scene-bg.png, scene-<part>.png, scene.json; then chatpost.py
Scenes: ledge avalanche bridge wall crevasse cave blizzard camp ridge prints"""
import bpy, bmesh, sys, math, json, os, numpy as np
from mathutils import Vector, Matrix
from scipy.ndimage import map_coordinates, gaussian_filter, gaussian_filter1d
name, out, width, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rng = np.random.default_rng(5); os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.render.film_transparent = True; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .35; S.cycles.max_bounces = 4; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = width, round(width * 9 / 16)
src = open("land.py").read(); pr = open("props.py").read(); ph = open("phone.py").read()
exec(src[src.index("# --- noise"):src.index("K = 1.25")]); exec(src[src.index("def grid("):src.index("land = grid(")]); exec(src[src.index("def mat("):src.index('M, n, l, B = mat("land")')]); exec(pr[:pr.index("sp = proj(step)")])
exec(ph[ph.index("def sun("):ph.index("def sky(")]); exec(ph[ph.index("def ball("):ph.index("def ground_(")]); exec(ph[ph.index("def bump("):ph.index("def text(")]); exec(ph[ph.index("SNOWB = "):ph.index("def pines(")])
exec(pr[pr.index("TRI = mesh("):pr.index("def danger(")])

# ---------- the camera stands at y = -17, level, so what is upright stays upright
F, SPOTS, EYES, PARTS, CUR = 34 / 36 * 1600, [], [], {}, None
def cam(h_, hz): global CZ, HZ; CZ, HZ = h_, hz; c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(c); S.camera = c; c.data.lens = 34; c.data.clip_end = 3000; c.location = (0, -17, h_); c.rotation_euler = (math.pi / 2, 0, 0); c.data.shift_y = (hz - 450) / 1600
def seen(x, y, z): return [round(800 + x * F / (y + 17), 1), round(HZ - (z - CZ) * F / (y + 17), 1)]
def world(c, s): w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*c, 1); w.node_tree.nodes["Background"].inputs[1].default_value = s
def lamp(p, e, c, r=.4): s = bpy.data.lights.new("p", "POINT"); s.energy = e; s.color = c; s.shadow_soft_size = r; o = bpy.data.objects.new("p", s); S.collection.objects.link(o); o.location = p; return o
class part: # what is made inside belongs to a picture of its own, in front of the players (or behind them: "wave")
    def __init__(self, n_): self.n = n_
    def __enter__(self): self.was = set(bpy.data.objects)
    def __exit__(self, *_): PARTS.setdefault(self.n, []).extend(o for o in bpy.data.objects if o not in self.was)
def top(x, y): # straight down onto whatever is there
    bpy.context.view_layer.update(); hit = S.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, y, 14)), Vector((0, 0, -1))); return hit[1].z if hit[0] else 0.
def stand(P, dz=0): [SPOTS.append(seen(x, y, top(x, y) + dz)) for x, y in P]

# ---------- rock, ice and snow: any sheet, roughened along its own normals
LAT3 = np.random.default_rng(77).random((32, 32, 32)).astype("f")
def n3(p, s): return map_coordinates(LAT3, [np.mod(p[..., i] + s * (3.1 + i), 32) for i in range(3)], order=1, mode="grid-wrap") * 2 - 1
def fbm3(p, sc, seed=0, oct=6, ridged=False, gain=.5):
    a, s, w = 1., 0., 0.; q = p * np.asarray(sc)
    for o in range(oct): v = n3(q * 2.03 ** o, seed + o * 1.7); v = 1 - 2 * np.abs(v) if ridged else v; s = s + a * v; w += a; a *= gain
    return s / w
def normals(P, flip=1): N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); return flip * N / np.maximum(1e-9, np.linalg.norm(N, axis=-1, keepdims=True))
def rough(P, amp=.7, sc=(.5, .5, .32), seed=0, flip=1, flat=.2, block=.5, fine=.10):
    N = normals(P, flip); lie = np.clip((N[..., 2] - .55) / .3, 0, 1); lie = gaussian_filter(lie, 3); k = amp * (1 - (1 - flat) * lie)
    big = fbm3(P, sc, seed, 5, True); b = fbm3(P, np.array(sc) * 1.6, seed + 9, 3); b = np.round(b * 4) / 4 # broken into blocks
    return P + N * (k * (big + block * gaussian_filter(b, 1.0)) + fine * (1 - .7 * lie) * fbm3(P, (2.2, 2.2, 1.4), seed + 3, 4, True))[..., None]
def snowy(P, lo=.50, seed=0, flip=1, amt=.26): N = normals(P, flip); return np.clip((gaussian_filter(N[..., 2], 1.6) - lo + amt * fbm3(P, .8, seed + 21, 5)) * 6, 0, 1)
def sheet(P, M, attrs=None): o = grid("sheet", P[..., 0], P[..., 1], P[..., 2], attrs or {}); o.data.materials.append(M); return o
def sweep(xs, ctrl, n_=520, soft=3): # a cross section (y, z), different for every x, drawn from the bottom up
    C = np.stack([np.stack([np.broadcast_to(np.asarray(a, float), xs.shape) for a in c], -1) for c in ctrl]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=-1).mean(1))]; s = np.linspace(0, d[-1], n_); i = np.clip(np.searchsorted(d, s, "right") - 1, 0, len(d) - 2); t = ((s - d[i]) / (d[i + 1] - d[i]))[:, None, None]
    Q = gaussian_filter1d(C[i] * (1 - t) + C[i + 1] * t, soft, axis=0, mode="nearest"); return np.concatenate([np.broadcast_to(xs[None, :, None], (n_, len(xs), 1)), Q], -1)
def rockmat(warm=1.): # as on the big mountain
    M, n, l, B = mat("crag"); rk = ramp(n, [(.25, (.065, .07, .095)), (.45, (.18 * warm, .175, .19)), (.62, (.34 * warm, .30, .27)), (.8, (.54 * warm, .47, .41))]); l.new(tex(n, l, .9, 12, .68, (1, 1, 2.6)), rk.inputs[0]); a = n.new("ShaderNodeAttribute"); a.attribute_name = "snow"
    m = n.new("ShaderNodeMath"); m.operation = "MULTIPLY_ADD"; l.new(tex(n, l, 2.4, 8, .7), m.inputs[0]); m.inputs[1].default_value = .8; l.new(a.outputs["Fac"], m.inputs[2]); r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = .72; r.inputs[2].default_value = .95; l.new(m.outputs[0], r.inputs[0]); l.new(mix(n, l, r.outputs[0], rk.outputs[0], (.86, .9, .97)), B.inputs["Base Color"]); B.inputs["Roughness"].default_value = .7
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .75; b.inputs["Distance"].default_value = .16; l.new(tex(n, l, 2.6, 13, .72, (1, 1, 1.8)), b.inputs["Height"]); l.new(b.outputs[0], B.inputs["Normal"]); return M
def icemat(deep=(.02, .16, .42), pale=(.55, .84, .97), glow_=.12, stretch=(1, 1, .5), z0=None): # old blue ice, with snow where the "snow" attribute says so. z0: darker below here
    M, n, l, B = mat("oldice"); rk = ramp(n, [(.28, deep), (.5, tuple((a + b) / 2 * .8 for a, b in zip(deep, pale))), (.74, pale)]); l.new(tex(n, l, .55, 10, .62, stretch), rk.inputs[0]); a = n.new("ShaderNodeAttribute"); a.attribute_name = "snow"; c = mix(n, l, a.outputs["Fac"], rk.outputs[0], (.88, .93, .98)); col = c; es = None
    if z0:
        g = n.new("ShaderNodeNewGeometry"); sx = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Position"], sx.inputs[0]); mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value, mr.inputs[2].default_value = z0; l.new(sx.outputs[2], mr.inputs[0]); col = mix(n, l, mr.outputs[0], (.004, .035, .12), c)
    l.new(col, B.inputs["Base Color"]); l.new(col, B.inputs["Emission Color"]); B.inputs["Emission Strength"].default_value = glow_; B.inputs["Roughness"].default_value = .16; B.inputs["Specular IOR Level"].default_value = .7
    b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .5; b.inputs["Distance"].default_value = .10; l.new(tex(n, l, 1.8, 7, .6), b.inputs["Height"]); l.new(b.outputs[0], B.inputs["Normal"]); return M
ICE = simple("icicle", (.62, .86, .97), .08); _b = ICE.node_tree.nodes["Principled BSDF"]; _b.inputs["Transmission Weight"].default_value = .45; _b.inputs["Emission Color"].default_value = (.35, .7, 1, 1); _b.inputs["Emission Strength"].default_value = .12
def icicle(x, y, z, L, r=.09): # hangs from z
    T, A = np.meshgrid(np.linspace(0, 1, 26), np.linspace(0, 2 * pi, 12)); s_ = rng.uniform(0, 9); R_ = 1.25 * r * (1 - T) ** 1.05 * (1 + .07 * np.sin(T * 24 + s_)) * np.minimum(1, T * 14 + .05) ** .5 + .004; o = grid("ici", x + R_ * np.cos(A) + .03 * np.sin(T * 4 + s_), y + R_ * np.sin(A), z + .10 - L * T, {}); o.data.materials.append(ICE); return o
def under(P, n_=60, L=(.3, 1.1), x=(-9, 9), y=(-9, 9), z=(-2, .3), r=(.05, .11)): # icicles along the edges that hang over
    N = normals(P); hang = np.argwhere((P[..., 0] > x[0]) & (P[..., 0] < x[1]) & (P[..., 1] > y[0]) & (P[..., 1] < y[1]) & (P[..., 2] > z[0]) & (P[..., 2] < z[1]) & (N[..., 2] < -.12) & (N[..., 1] < .3)); hang = hang[rng.permutation(len(hang))[:n_]]
    for i, j in hang: p = P[i, j]; q = rng.random() ** 1.8; icicle(p[0], p[1] + .03, p[2], L[0] + (L[1] - L[0]) * q, r[0] + (r[1] - r[0]) * q)
def field(f, x=(-14, 14), y=(-12, 30), nx=900, ny=700, M=None, near=True): # snow lying on the ground
    t = np.linspace(0, 1, ny); Y = y[0] + (y[1] - y[0]) * (t ** 1.5 if near else t); X, Y = np.meshgrid(np.linspace(*x, nx), Y); X = X * (1 + np.clip(Y + 4, 0, None) * .055); Z = f(X, Y); o = grid("field", X, Y, Z, {"snow": np.ones_like(Z)}); o.data.materials.append(M or SNOWF); return X, Y, Z
SNOWF = bump(simple("snowf", (.86, .90, .97), .55), 3.0, .32, .05)
def stones(n_, x, y, r=(.1, .4)): [(lambda X_, Y_, q: link(ROCKS[int(q * 97) % 4], "rk", (X_, Y_, top(X_, Y_) + q * .2), tuple(rng.uniform(0, 6, 3)), q))(rng.uniform(*x), rng.uniform(*y), rng.uniform(*r)) for _ in range(n_)]
def pinesat(P, f=None): [link(PINES[i % 5], "pine", (x, y, (f(x, y) if f else top(x, y)) - .12), (0, 0, i * 1.7), (h_ * 1.1, h_ * 1.1, h_)) for i, (x, y, h_) in enumerate(P)]
def warning(x, y, z, k=1., tilt=0): # the red triangle on a post
    g = bpy.data.objects.new("g", None); S.collection.objects.link(g); K_ = [link(cyl(.055, .065, 2.0, WOODU), "post", (0, 0, .8))]
    for me, d in ((TRI, 0), (TRI2, -.012)): K_.append(link(me, "tri", (0, -.1 + d, 1.75), (pi / 2, 0, 0)))
    K_ += [link(cyl(.035, .06, .26, BLK), "bang", (0, -.18, 1.78)), link(mesh(lambda b: bmesh.ops.create_uvsphere(b, u_segments=12, v_segments=8, radius=.045), BLK, True), "dot", (0, -.18, 1.57)), ball((0, 0, 1.83), .1, SNOW, (1, 1, .6))]
    for o in K_: o.parent = g
    g.location = (x, y, z); g.scale = (k,) * 3; g.rotation_euler = (0, tilt, 0)
def rope(P, r=.05, sag=.35): # hangs between the points
    Q = []
    for a, b in zip(P, P[1:]): a, b = np.array(a, float), np.array(b, float); Q += [tuple(a + (b - a) * t - np.array([0, 0, sag * math.sin(pi * t)])) for t in np.linspace(0, 1, 14)[:-1]]
    return tube([*Q, tuple(P[-1])], r, ROPER)
ROPER = bump(simple("roper", (.78, .10, .05), .7, .2, 20), 60, .8, .02); _b = ROPER.node_tree.nodes["Principled BSDF"]; _b.inputs["Emission Color"].default_value = (.78, .10, .05, 1); _b.inputs["Emission Strength"].default_value = .45
st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
HAZE_ = None; ROCK = rockmat()
xs = np.linspace(-13, 13, 1000)
RUN = [(-6.6, 0), (-3.95, 0), (-1.3, 0), (1.35, 0), (4.0, 0), (6.6, 0)]

if name == "ledge": # a shelf on a sheer face, with nothing beyond it
    cam(3.5, 235); sun((.62, .55, -.52), 5.0, (1, .82, .62)); world((.40, .57, 1), .85); HAZE_ = ((.55, .68, .95), 22, 90, .7)
    H = 8.5 * (1 - st(-2.5, 4.5, xs + .7 * np.sin(xs * 1.3))) + .35; end = 16 * st(5.9, 8.0, xs + .35 * np.sin(xs * 5)) ** 1.4; w0 = .12 * np.sin(xs * 1.7) + .1 * np.sin(xs * .8 + 1)
    P = sweep(xs, [(4.5, -13 - end), (2.2, -6 - end), (.7, -2.4 - end), (-.95 + w0, -.7 - end), (-1.15 + w0, 0 - end), (.95, .12 - end), (1.35, 1.4 * (H > 1.5) + .2 - end), (2.4, H - end), (7, H + .8 - end)], 760, 5); P = rough(P, 1.15, (.30, .30, .20), 3, flat=.10, block=.8); o = sheet(P, ROCK, {"snow": snowy(P, .55, 3)})
    under(P, 90, (.25, 1.5), (-9, 5.8), (-3, 0), (-1.3, -.25)); stand([(-7.0, -.25), (-4.7, -.25), (-2.4, -.25), (-.1, -.25), (2.2, -.25), (4.5, -.25)]); warning(5.75, .25, .05, 1.0, .16)
    [link(cyl(.035, .035, .5, METAL), "pin", (x, .55, z), (1.2, 0, 0)) for x, z in ((-8, 1.5), (-5, 1.45), (-2, 1.5), (.6, 1.35))]; rope([(-9.5, .35, 1.6), (-8, .3, 1.5), (-5, .3, 1.45), (-2, .3, 1.5), (.6, .3, 1.35)], .045, .22)
elif name == "avalanche": # everybody is off down the slope, and it is right behind them
    cam(3.0, 330); sun((.58, .52, -.62), 5.0, (1, .87, .70)); world((.36, .55, 1), .85); HAZE_ = ((.62, .74, .97), 24, 80, .8); f = lambda x, y: -.27 * x + .03 * y + .30 * fbm(x * .28, y * .28, 9, 4) - .9 * st(8, 26, y) * 2 + .03 * fbm(x * 1.6, y * 1.6, 4, 4)
    field(f); PF = lambda x, y: float(f(np.array([float(x)]), np.array([float(y)]))[0]); stand([(-4.4, -.4), (-2.3, .1), (-.2, -.5), (1.9, .1), (4.0, -.4), (6.1, .1)]); pinesat([(9.0, 5, 3.6), (11.5, 8, 4.6), (7.0, 11, 4.2), (12.8, 3.5, 3.6), (4.2, 14, 4.4), (14, 12, 5), (9.6, 13.5, 4.6)], PF); stones(10, (-6, 9), (-6, -2.5), (.12, .4))
    PUFF = bump(simple("puff", (.90, .94, 1.), .95), 1.6, .8, .2)
    def puff(x, y, z, r, s_): 
        u, v = np.meshgrid(np.linspace(0, 2 * pi, 110), np.linspace(0, pi, 60)); D = np.stack([np.cos(u) * np.sin(v), np.sin(u) * np.sin(v), np.cos(v)], -1); q = D * r + [x, y, z]; bulge = 1 - np.abs(fbm3(q, .55, s_ * .01, 1)) * 1.6; b2 = 1 - np.abs(fbm3(q, 1.3, 5, 1)) * 1.6; sheet(q + D * r * (.24 * bulge + .13 * b2 + .06 * fbm3(q, 3., 8, 3))[..., None], PUFF)
    LUMP = [rock_mesh(q, PUFF) for q in range(4)]
    with part("wave"):
        front = lambda q: -5.6 + 4.6 * q ** 1.6 + .5 * math.sin(q * 9) # it leans over them, like a breaking wave
        for i in range(230): q = rng.random(); x = front(q) - rng.random() ** 1.7 * (9 + 4 * q); puff(x, 2.8 + rng.uniform(0, 2.6), PF(-6, 2) + 9.4 * q, rng.uniform(.55, 1.5), i)
        for i in range(90): q = rng.random() ** .8; puff(front(q) + rng.uniform(-.7, .5), 2.0 + rng.uniform(0, .8), PF(-6, 2) + 9.2 * q, rng.uniform(.22, .6), i + 230)
        for i in range(70): t = rng.random(); x = -8 + 5.6 * t; puff(x, 1.9 + rng.uniform(-.2, 1.2), PF(x, 2) + .1 + rng.uniform(0, 1.5) * (1 - t), rng.uniform(.25, .6), i + 330)
        for i in range(120): q = rng.random(); x = front(q) + rng.random() ** 2 * 3.2; r_ = rng.uniform(.04, .26); link(LUMP[i % 4], "lump", (x, rng.uniform(.8, 2.2), max(PF(x, 2) + .2, PF(-6, 2) + 8.6 * q)), tuple(rng.uniform(0, 6, 3)), r_)
elif name == "bridge": # old planks between two pillars, over the clouds
    cam(3.1, 330); sun((-.55, .60, -.55), 4.6, (1, .86, .68)); world((.40, .57, 1), .9); HAZE_ = ((.60, .72, .96), 24, 90, .7); E, ZB = 7.0, .85; D = lambda x: ZB - 1.55 * (1 - (x / E) ** 2)
    for q in (-1, 1):
        a = np.linspace(0, 2 * pi, 900); prof = [(5.0, -15), (4.4, -7), (3.7, -3), (4.0, -1.0), (3.75, .15), (3.3, .35), (0, .5)]; pa = np.array(prof); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pa, axis=0), axis=1))]; s_ = np.linspace(0, d[-1], 620); R_ = gaussian_filter1d(np.interp(s_, d, pa[:, 0]), 5, mode="nearest"); Zc = gaussian_filter1d(np.interp(s_, d, pa[:, 1]), 5, mode="nearest")
        P = np.stack([q * (E + 3.65) + R_[:, None] * np.cos(a)[None], .8 + R_[:, None] * np.sin(a)[None] * .75, np.broadcast_to(Zc[:, None], (620, 900)) + ZB - .35], -1); P = rough(P, .75, seed=11 + q); sheet(P, ROCK, {"snow": snowy(P, .5, 5)}); under(P, 34, (.3, 1.3), y=(-4, .5), z=(-1.2, .9))
        for y in (-1.0, 1.0): cylb((q * (E + .25), y, ZB - .6), (q * (E + .35), y, ZB + 1.75), .13, .11, WOODU); ball((q * (E + .35), y, ZB + 1.78), .19, SNOW, (1, 1, .6))
    pinesat([(-10.2, 1.9, 3.4), (-11.8, .6, 2.6), (10.0, 2.0, 3.0), (11.9, 1.0, 3.8)])
    m_ = 34; pl = box(2 * E / m_ * .82, 2.0, .1, WOOD, .02)
    for i in range(m_):
        x = -E + 2 * E * (i + .5) / m_
        if i in (9, 23): continue
        tl = math.atan(2 * 1.55 * x / E ** 2); link(pl, "plank", (x, rng.uniform(-.05, .05), D(x) - .05), (rng.uniform(-.03, .03), -tl, rng.uniform(-.04, .04)))
        if rng.random() < .75: o = link(box(2 * E / m_ * .8, rng.uniform(.5, 1.5), .09, SNOW, .035), "sn", (x, rng.uniform(-.3, .3), D(x) + .03), (0, -tl, 0))
    U = np.linspace(-E - .2, E + .2, 60); hr = lambda x: D(x) + 1.0 + .6 * (x / E) ** 2
    def side(y):
        tube([(x, y, hr(x)) for x in U], .055, ROPE); tube([(x, y, D(x) - .1) for x in U], .06, ROPE); [tube([(x, y, hr(x)), (x, y, D(x) - .1)], .028, ROPE) for x in np.linspace(-E, E, 19)[1:-1]]
        for x in np.linspace(-E, E, 44): rng.random() < .8 and icicle(x + rng.uniform(-.1, .1), y, D(x) - .12, rng.uniform(.12, .6), rng.uniform(.03, .06))
        tube([(x, y, hr(x) + .05) for x in U], .05, SNOW)
    side(1.0); stand([(x, 0) for x in (-5.7, -3.8, -1.9, 0, 1.9, 3.8, 5.7)])
    SPOTS[:] = [seen(x, -.1, D(x)) for x in (-5.9, -3.95, -1.98, 0, 1.98, 3.95, 5.9)]
    with part("rail"): side(-1.0)
elif name == "wall": # up the frozen waterfall, all on one rope
    cam(2.0, 440); sun((.70, .52, -.48), 4.8, (1, .84, .66)); world((.38, .57, 1), .95); HAZE_ = ((.55, .70, .97), 24, 90, .7); SX = [-7.3, -5.0, -2.7, -.4, 1.9, 4.2, 6.5]; SZ = [-2.35 + 1.13 * k for k in range(7)]
    z0 = np.interp(xs, SX, SZ); z0 = sum((SZ[1] - SZ[0]) * st(a + .75, a + 1.55, xs) for a in SX[:-1]) + SZ[0] + 1.1 * st(7.3, 9, xs) - 1.1 * (1 - st(-9.4, -8.6, xs)); up = 1.1 + .5 * np.sin(xs * .9) + 1.6 * st(3, 8, xs)
    P = sweep(xs, [(.3, z0 - 14), (-.7, z0 - 6), (-.75, z0 - 1.6), (-1.0, z0 - .3), (-.9, z0), (.75, z0 + .08), (1.3, z0 + .6), (2.6, z0 + 1.5 + up), (6, z0 + 2.5 + up)], 760, 5); flute = fbm3(P, (1.5, .4, .16), 6, 4, True); P = rough(P, .34, (.7, .7, .22), 7, block=.2, fine=.05); N = normals(P); lie = np.clip((N[..., 2] - .5) / .3, 0, 1); P = P + N * (.36 * flute * (1 - lie))[..., None]
    sheet(P, icemat((.05, .26, .52), (.66, .89, .98), .10, (1.2, 1, .25)), {"snow": snowy(P, .56, 8)}); under(P, 260, (.4, 2.4), y=(-2.4, .2), z=(-9, 7), r=(.05, .15)); stand([(x, -.25) for x in SX[:-1]])
    with part("rail"): rope([(x + .05, -1.35, z + .34) for x, z in zip(SX, SZ)] + [(8.6, -.6, SZ[-1] + 1.9)], .055, .28)
elif name == "crevasse": # one old ladder over a very deep crack
    cam(2.9, 300); sun((.50, .62, -.62), 4.6, (1, .87, .72)); world((.36, .56, 1), .95); HAZE_ = ((.50, .68, .97), 26, 80, .75); W0 = 4.3
    IM = icemat((.01, .17, .46), (.42, .80, .98), .16, (.5, .5, 1.3), (-9, 1)); q_ = np.linspace(0, 1, 900); zz = np.linspace(-13, 0, 420)
    for sd in (-1, 1):
        L1, L2 = 11.0, 24.0; s_ = q_ * (L1 + L2); px = np.where(s_ < L1, 15 - s_ * 1.0, 4.0) ; px = np.where(s_ < L1, 15.3 - s_, W0 - .10 * (s_ - L1) + .5 * np.sin((s_ - L1) * .5 + sd)); py = np.where(s_ < L1, -1.55 + .35 * np.sin(s_ * .8 + sd), -1.55 + (s_ - L1)); px, py = gaussian_filter1d(px, 9, mode="nearest"), gaussian_filter1d(py, 9, mode="nearest")
        X = sd * px[None] * np.ones((420, 1)); Y = py[None] * np.ones((420, 1)); Z = zz[:, None] * np.ones((1, 900)); X = X + sd * (Z / 13) ** 2 * -1.0 * (py > -1)[None]; P = np.stack([X, Y, Z], -1); P = rough(P, .55, (.45, .45, .7), 13 + sd, flip=-sd, block=.7, fine=.06); sheet(P, IM, {"snow": np.clip((Z + .55 + .35 * fbm(X * 1.2, Y * 1.2, 5)) * 5, 0, 1)})
        T = np.linspace(0, 1, 520)[:, None] ** 1.7; bx, by = sd * px[None], py[None]; w_ = .16 * fbm(px * 1.3 + 3 * sd, py * 1.3, 5, 4)[None]; Xt = bx - sd * .16 * (by > -1.2) + (sd * 26 - bx) * T; Yt = by - .30 * (by < -.6) + w_ + (38 - by) * T; edge = np.exp(-T * 90)
        Zt = .16 + .16 * fbm(Xt * .45, Yt * .45, 6, 4) + .035 * np.clip(Yt - 5, 0, None) - .55 * edge ** 2; sheet(np.stack([Xt, Yt, Zt], -1), SNOWF); under(P, 26, (.3, 1.1), x=(-9, 9), y=(-3, 1), z=(-1.0, -.35))
    X, Z = np.meshgrid(np.linspace(-6, 6, 200), np.linspace(-14, .8, 200)); sheet(rough(np.stack([X, 21.5 + 0 * X, Z], -1), .8, seed=4), IM, {"snow": np.clip((Z + .3) * 4, 0, 1)}); field(lambda x, y: .8 + .05 * (y - 22) + .3 * fbm(x * .3, y * .3, 2, 3), (-14, 14), (21.6, 40), 300, 200, near=False)
    AL = simple("alu", (.80, .24, .012), .45)
    for y in (-.62, .62): link(box(11.4, .12, .22, AL, .02), "rail", (0, y, .30))
    for x in np.arange(-5.5, 5.6, .5): link(cyl(.06, .06, 1.24, AL), "rung", (x, 0, .30), (pi / 2, 0, 0))
    stand([(-6.9, 0)]); SPOTS += [seen(x, 0, .40) for x in (-4.6, -2.3, 0, 2.3, 4.6)]; stand([(6.9, 0)]); [ball((x, y, .18), .3, SNOW, (1.6, 1, .5)) for x in (-5.5, 5.5) for y in (-.6, .6)]; warning(8.0, .9, .1, .95, .12); pinesat([(-9.5, 12, 3.8), (-12, 9, 4.6), (10.5, 12, 4.2), (13, 9.5, 4.6)])
elif name == "cave": # inside the glacier
    S.cycles.max_bounces = 2; _b = ICE.node_tree.nodes["Principled BSDF"]; _b.inputs["Transmission Weight"].default_value = 0; _b.inputs["Emission Strength"].default_value = .2 # quicker: light goes round and round in here
    cam(2.7, 400); S.view_settings.exposure = .12; world((.08, .28, .75), .42); HAZE_ = ((.45, .78, 1.), 24, 46, .55); a = np.linspace(-pi / 2, 3 * pi / 2, 1000); y = np.linspace(-15.5, 15, 620); k = st(4, 15, y)
    RX, RZ = 9.6 - 5.4 * k, 6.9 - 3.6 * k; CXc = 1.9 * k; A, Y = np.meshgrid(a, y); X = CXc[:, None] + RX[:, None] * np.cos(A); Z = .8 + RZ[:, None] * np.sin(A); Z = np.where(Z < 0, Z * .12, Z); P = np.stack([X, Y, Z], -1); N = normals(P, 1); up_ = np.clip((P[..., 2] - .3) / 1.2, 0, 1); C_ = np.stack([CXc[:, None] - X, 0 * X, 2 - Z], -1); C_ /= np.linalg.norm(C_, axis=-1, keepdims=True)
    scal = 1 - np.sqrt(np.clip(np.abs(fbm3(P, (.42, .30, .42), 3, 2)) * 2.4, 0, 1)); P = P + C_ * (up_ * (1.5 * scal + .5 * fbm3(P, .35, 8, 4, True)))[..., None] + np.array([0, 0, 1.]) * ((1 - up_) * .16 * fbm3(P, (.5, .5, 0), 5, 4))[..., None]
    sheet(P, icemat((.006, .08, .33), (.38, .82, 1.), .07, (.5, .3, .8)), {"snow": np.clip((1 - up_) * (.55 + fbm3(P, (.5, .5, .1), 31, 4)) * 1.6 - .1, 0, 1) * .9})
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for i in range(210):
        x, y_ = rng.uniform(-7.5, 7.5), rng.uniform(-6, 9); hit = S.ray_cast(dg, Vector((x, y_, 1.8)), Vector((0, 0, 1)))
        if hit[0]: q = rng.random() ** 2; icicle(x, y_, hit[1].z, .4 + 1.9 * q, .07 + .15 * q)
    for i in range(16):
        x, y_ = (rng.choice([-1, 1]) * rng.uniform(5.2, 7.4) + 0, rng.uniform(1.5, 7)); z = top(x, y_) if False else .1; q = rng.uniform(.5, 1.6); o = icicle(x, y_, 0, q, .2 * q ** .5 + .05); o.scale = (1, 1, -1); o.location = (0, 0, .15)
    sun((-.10, -.86, -.42), 7, (1, .90, .75), .05); lamp((0, 1.5, 4.6), 330, (.35, .75, 1), .8); lamp((-6, -5, 3), 160, (.25, .55, 1), 1); lamp((6, -6, 3), 170, (.45, .8, 1), 1); lamp((1.5, 11, 2.6), 420, (.8, .95, 1), 1); SPOTS += [seen(x, 0, .08) for x, _ in RUN]
    with part("front"): [icicle(x, -9.5, z, L, r_) for x, z, L, r_ in ((-3.8, 5.3, 2.0, .2), (-3.4, 5.3, 1.25, .15), (-2.9, 5.3, .8, .12), (3.45, 5.3, 1.3, .17), (3.85, 5.3, 2.2, .22), (3.0, 5.3, .75, .1), (2.55, 5.3, .5, .08), (-2.4, 5.3, .5, .08))]
elif name == "blizzard": # you can hardly see who is next to you
    cam(2.6, 400); S.view_settings.exposure = .1; sun((.5, .6, -.6), 1.2, (.85, .92, 1), .6); world((.55, .68, .90), 1.0); HAZE_ = ((.66, .76, .90), 18.5, 36, .97); f = lambda x, y: .5 * fbm(x * .14, y * .2, 12, 4) + .13 * np.sin(x * .8 + y * 1.4 + 2 * fbm(x * .3, y * .3, 4)) * st(-16, -6, y) + .045 * y; field(f); PF = lambda x, y: float(f(np.array([float(x)]), np.array([float(y)]))[0]); stand([(-6.8, 0), (-4.4, -.3), (-2.0, .1), (.4, -.3), (2.8, 0), (5.2, -.3)])
    pinesat([(-9.5, 4, 4.8), (-6.8, 7.5, 5.4), (9.2, 5.5, 5.6), (-2.8, 10.5, 5.6), (4.6, 9.5, 5.2), (1.0, 13, 6), (12, 9, 6), (-12.5, 9, 6), (7.4, 13, 6)], PF)
    x, y = 7.55, .5; g0 = PF(x, y); CO = simple("coal", (.02, .02, .025), .5); CR = simple("carrot", (.95, .32, .03), .5); [ball((x, y, g0 + z), r_, SNOWB) for z, r_ in ((.45, .72), (1.38, .52), (2.08, .38))]; cylb((x, y - .3, 2.08 + g0), (x - .12, y - .85, 2.02 + g0), .075, .012, CR); [ball((x + d, y - .35, 2.2 + g0), .05, CO) for d in (-.13, .13)]; [ball((x + .17 * math.sin(t), y - .36, 1.98 + g0 - .06 * math.cos(t)), .026, CO) for t in np.linspace(-1.1, 1.1, 5)]; [ball((x, y - .5, z + g0), .055, CO) for z in (1.25, 1.5)]
    tube([(x - .4, y, 1.62 + g0), (x - 1.0, y - .1, 1.95 + g0), (x - 1.2, y - .1, 2.2 + g0)], .035, WOODU); tube([(x + .4, y, 1.62 + g0), (x + 1.0, y - .1, 1.8 + g0), (x + 1.25, y - .1, 1.7 + g0)], .035, WOODU); torus((x, y, 1.75 + g0), .36, .09, ROPER); link(cyl(.40, .40, .05, CO, 40), "brim", (x, y, 2.40 + g0), (.05, .1, 0)); link(cyl(.27, .25, .42, CO, 40), "hat", (x + .02, y, 2.62 + g0), (.05, .1, 0))
elif name == "camp": # night, a tent and a fire
    cam(2.7, 330); S.view_settings.exposure = .5; world((.05, .10, .30), .8); sun((.45, .55, -.6), .55, (.50, .65, 1), .05); HAZE_ = ((.06, .12, .30), 24, 70, .8); f = lambda x, y: .10 * fbm(x * .5, y * .5, 4, 4) + .10 * np.clip(y - 6, 0, None) + .35 * np.exp(-((x + 6) / 4) ** 2 - ((y - 5) / 3) ** 2); field(f); CAN = bump(simple("canvas", (.85, .20, .03), .8, .12, 3), 40, .3, .02); cb = CAN.node_tree.nodes["Principled BSDF"]; cb.inputs["Emission Color"].default_value = (1, .28, .05, 1); cb.inputs["Emission Strength"].default_value = .85
    g = np.linspace(0, 1, 60); tx, ty, k = -5.9, 3.6, 1.22; U, V = np.meshgrid(g, g); LIT = glow("inside", (1, .62, .22), 2.4)
    for sd in (-1, 1): o = grid("side", tx + k * sd * 2.5 * U, ty + 4 * V, .1 + k * (3.1 * (1 - U) - .22 * np.sin(U * pi) * (1 + .3 * np.sin(V * 9))), {}); o.data.materials.append(CAN); o = grid("door", tx + k * sd * (2.5 * V * (1 - U) + U * V * (1.2 + .3 * np.sin(V * 6))), ty - .02 - U * .5 * V, .1 + k * 3.1 * (1 - V) + 0 * U, {}); o.data.materials.append(CAN)
    o = grid("in", tx + k * 2.4 * (U * 2 - 1) * V, U * 0 + ty + .3, .1 + k * 3.0 * (1 - V), {}); o.data.materials.append(LIT); cylb((tx, ty - .05, 0), (tx, ty - .05, k * 3.35), .06, .06, WOODU)
    for sd in (-1, 1): tube([(tx, ty - .05, k * 3.3), (tx + sd * 4.0, ty - 1.3, .1)], .025, ROPE); a_ = np.linspace(0, 1, 40); tube([(tx + sd * k * 2.5 * t, ty - .02, .14 + k * 3.1 * (1 - t)) for t in a_], .07, SNOW)
    fx, fy = 1.35, 1.5
    for i in range(11): a = i / 11 * 2 * pi; link(ROCKS[i % 4], "r", (fx + .82 * cos(a), fy + .82 * sin(a), .12), tuple(rng.uniform(0, 6, 3)), .24)
    for i in range(6): a = i / 6 * 2 * pi + .3; cylb((fx + .62 * cos(a), fy + .62 * sin(a), .1), (fx - .08 * cos(a), fy - .08 * sin(a), 1.0), .09, .07, BARK)
    FL = [glow("f1", (1, .28, .02), 7), glow("f2", (1, .55, .06), 11), glow("f3", (1, .85, .35), 16)]
    for i, (x, y, h_, r_, q) in enumerate([(-.24, -.2, 1.1, .24, 0), (.25, -.2, 1.0, .22, 0), (0, -.3, 1.6, .3, 1), (.04, -.45, .95, .18, 2)]):
        T, A = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 2 * pi, 28)); R_ = r_ * np.sin(np.pi * T ** .55) ** .9; o = grid("fl", fx + x + .13 * np.sin(T * 5 + i * 2) * T + R_ * np.cos(A), fy + y + R_ * np.sin(A) * .6, .15 + h_ * T, {}); o.data.materials.append(FL[q])
    lamp((fx, fy - .3, 1.0), 520, (1, .45, .14)); lamp((fx, fy - 2.2, 1.2), 150, (1, .5, .2), .6); lamp((tx, ty - 1.2, 1.2), 90, (1, .6, .25), .6); stand([(-6.2, -.8), (-3.7, -.3), (-1.3, 0), (3.6, 0), (6.1, -.4)]); SPOTS.sort()
    pinesat([(-10, 7, 5), (-8.2, 10, 5.5), (6.4, 7.5, 5.2), (8.6, 5.6, 4.8), (10.6, 8, 5.8), (3.4, 11, 5.6), (.6, 13, 5.8), (-1.6, 12, 5.0), (12.8, 6, 5), (-12.5, 5.5, 5)], lambda x, y: float(f(np.array([float(x)]), np.array([float(y)]))[0]))
    cylb((7.9, 1.6, .1), (8.4, 2.1, 2.4), .03, .03, simple("ski", (.05, .35, .75), .4)); cylb((8.3, 1.6, .1), (7.8, 2.1, 2.4), .03, .03, simple("ski2", (.05, .35, .75), .4))
elif name == "ridge": # a drop on both sides, at sunrise
    cam(1.7, 440); sun((-.50, -.62, -.30), 3.6, (1, .58, .32), .04); sun((.4, .8, -.5), 1.5, (.75, .72, 1), .4); world((.52, .50, .85), .85); HAZE_ = ((.95, .62, .50), 28, 80, .7); z0 = -.55 + .085 * xs + .20 * np.sin(xs * .75 + 1) + .10 * np.sin(xs * 1.9)
    P = sweep(xs, [(-9, z0 - 13), (-4.2, z0 - 5.2), (-1.5, z0 - 1.7), (-.62, z0 - .08), (-.2, z0 + .05), (.55, z0 + .06), (1.3, z0 - .9), (6, z0 - 8)], 700, 4); P = rough(P, 1.5, (.34, .34, .22), 23, flat=.03, block=.7); s_ = snowy(P, .50, 9, amt=.16); s_[(np.abs(P[..., 1]) < 1.0)] = 1; sheet(P, ROCK, {"snow": s_}); SPOTS += [seen(x, -.05, top(x, 0)) for x in (-6.7, -4.45, -2.2, .05, 2.3, 4.55, 6.8)]
    x = 8.0; g0 = top(x, .3); cylb((x, .3, g0 - .3), (x + .1, .3, g0 + 2.3), .05, .045, WOODU); U, V = np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 20)); fl = grid("flag", x + .1 - U * 1.35, .3 + .16 * np.sin(U * 6) * U, g0 + 2.2 - V * .8 - .1 * U + .05 * np.sin(U * 6), {}); fl.data.materials.append(RED)
elif name == "prints": # something very big went this way
    cam(6.6, 90); sun((.78, .30, -.36), 6.0, (1, .80, .58)); world((.34, .52, 1), .62); HAZE_ = ((.62, .74, .97), 24, 60, .75)
    def foot(x, y, cx, cy, sz, flip, rot):
        c_, s_ = math.cos(rot), math.sin(rot); u = ((x - cx) * c_ + (y - cy) * s_) / sz * flip; v = (-(x - cx) * s_ + (y - cy) * c_) / sz; d = np.minimum(np.hypot(u / .46, (v - .28) / .52) - 1, np.hypot(u / .36, (v + .50) / .42) - 1) * .4; d = np.minimum(d, np.maximum(abs(u) / .33 - 1, abs(v + .1) / .5 - 1) * .33)
        for tx, ty, r_ in ((-.40, 1.04, .20), (-.14, 1.12, .155), (.09, 1.09, .14), (.29, .99, .125), (.46, .84, .11)): d = np.minimum(d, (np.hypot(u - tx, v - ty) - r_))
        return d * sz
    FT = [(1.9, -2.7, 2.6, 1, 1.32), (-5.6, -1.2, 2.5, -1, 1.05), (10.2, -.9, 2.5, -1, 1.5), (-9.0, 5.5, 2.5, 1, .55)]
    def f(x, y):
        z = .16 * fbm(x * .3, y * .3, 9, 4) + .03 * fbm(x * 1.5, y * 1.5, 3, 4) + .02 * y
        for a in FT: d = foot(x, y, *a) + .05 * fbm(x * 2, y * 2, 8, 3); z = z - 1.25 * st(.07, -.13, d) + .30 * np.exp(-((d - .22) / .20) ** 2)
        return z
    field(f, nx=1500, ny=1200, y=(-8, 34)); PF = lambda x, y: float(f(np.array([float(x)]), np.array([float(y)]))[0]); SPOTS += [seen(x, y, PF(x, y)) for x, y in ((-3.6, 1.6), (-1.2, 1.2), (1.2, 1.5), (3.6, 1.1), (6.0, 1.5), (8.3, 1.8))]
    A, Tt = np.meshgrid(np.linspace(0, 2 * pi, 700), np.linspace(0, pi / 2, 300)); mx, my = -4.6, 13.5; P = np.stack([mx + 6.2 * np.cos(A) * np.cos(Tt), my + 4.0 * np.sin(A) * np.cos(Tt), 5.4 * np.sin(Tt) - .2], -1); P = rough(P, 1.0, (.35, .35, .35), 31, block=.7); hx, hz_ = mx + .3, 1.3; q = np.hypot((P[..., 0] - hx) / 1.9, (P[..., 2] - hz_) / 1.55); fr = P[..., 1] < my; P[..., 1] += np.where(fr, 3.4 * st(1.12, .72, q), 0); sheet(P, ROCK, {"snow": snowy(P, .5, 5) * (q > 1.1)}); HOLE = simple("hole", (.002, .002, .004), 1); link(box(4.4, .05, 3.6, HOLE), "hole", (hx, my - 1.4, hz_))
    EYE = glow("hole-eye", (1, .72, .10), 5)
    for d in (-.42, .42): ball((hx + d, my - 1.6, hz_ + .3), .21, EYE, (1, .4, .8)); ball((hx + d + .04, my - 1.72, hz_ + .28), .075, HOLE); EYES.append([*seen(hx + d, my - 1.7, hz_ + .3), 13])
    pinesat([(-12.5, 11, 4.6), (-10.8, 16, 5), (2.6, 16, 5), (4.4, 21, 5.6), (-14, 6.5, 4.4), (15.5, 11, 5), (10, 23, 5.6), (-1.5, 24, 6), (18, 17, 6), (-16, 17, 6), (14.5, 24, 6)], PF)
    with part("front"): pinesat([(-6.4, -10.6, 2.6), (6.5, -10.8, 2.5)], lambda x, y: .2)

# ---------- air: what is far away fades into it
if HAZE_:
    c_, n0, n1, am = HAZE_
    for M in list(bpy.data.materials):
        if "hole" in M.name or not M.use_nodes or "Material Output" not in M.node_tree.nodes: continue
        n, l = M.node_tree.nodes, M.node_tree.links; o_ = n["Material Output"].inputs[0]; frm = o_.links[0].from_socket; cd = n.new("ShaderNodeCameraData"); mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value = n0; mr.inputs[2].default_value = n1; mr.inputs[4].default_value = am; l.new(cd.outputs["View Distance"], mr.inputs[0]); e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (*c_, 1); e.inputs[1].default_value = .85 if name != "camp" else .5; m = n.new("ShaderNodeMixShader"); l.new(mr.outputs[0], m.inputs[0]); l.new(frm, m.inputs[1]); l.new(e.outputs[0], m.inputs[2]); l.new(m.outputs[0], o_)
S.render.image_settings.color_mode = "RGBA"; every = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE")]; own = {o for p in PARTS.values() for o in p}
for p in ["bg", *PARTS]:
    for o in every: o.visible_camera = (o not in own) if p == "bg" else (o in PARTS[p])
    for o in PARTS.get("wave", []): o.hide_render = p == "bg" # it moves, so it mustn't leave its shadow behind
    S.render.filepath = f"{os.path.abspath(out)}/{name}-{p}.png"; bpy.ops.render.render(write_still=True)
json.dump({"at": SPOTS, "eyes": EYES, "parts": list(PARTS), "hz": HZ}, open(f"{out}/{name}.json", "w"))
