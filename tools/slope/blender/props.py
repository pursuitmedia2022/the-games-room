from math import sin, cos, pi, atan2
def simple(name, col, rough=.7, noise_amt=0, sc=6, stretch=None):
    M, n, l, B = mat(name); B.inputs["Roughness"].default_value = rough
    if noise_amt: rr = ramp(n, [(.3, tuple(c * (1 - noise_amt) for c in col)), (.7, tuple(min(1, c * (1 + noise_amt)) for c in col))]); l.new(tex(n, l, sc, 8, .65, stretch), rr.inputs[0]); l.new(rr.outputs[0], B.inputs["Base Color"])
    else: B.inputs["Base Color"].default_value = (*col, 1)
    return M
WOOD = simple("wood", (.30, .165, .08), .75, .5, 5, (1, 8, 8)); WOODU = simple("woodu", (.27, .15, .075), .75, .5, 5, (8, 8, 1)); ROPE = simple("rope", (.55, .40, .22), .9, .3, 30); SNOW = simple("snowcap", (.88, .92, .98), .6); RED = simple("red", (.62, .02, .025), .5); METAL = simple("metal", (.35, .36, .4), .35)
STONE = simple("stone", (.42, .39, .37), .8, .45, 3); PALE = simple("pale", (.72, .66, .58), .8, .25, 4); GOLD = simple("gold", (.95, .62, .16), .3); GOLD.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = .8
def link(me, name, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), M=None):
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = sc if isinstance(sc, tuple) else (sc,) * 3
    if M: (me.materials.append(M) if not me.materials else None)
    return o
def mesh(fn, M, smooth=False, bevel=0):
    b = bmesh.new(); fn(b); me = bpy.data.meshes.new("m")
    if bevel: bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=2, affect="EDGES", profile=.6)
    b.to_mesh(me); b.free(); me.materials.append(M); smooth and me.shade_smooth(); return me
def box(x, y, zz, M, bevel=.02): return mesh(lambda b: bmesh.ops.create_cube(b, size=1, matrix=Matrix.Diagonal((x, y, zz, 1))), M, False, bevel)
def cyl(r1, r2, d, M, seg=14): return mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=d), M, True)
def tube(P, r, M):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new("POLY"); s.points.add(len(P) - 1)
    for a, p in zip(s.points, P): a.co = (*p, 1)
    c.materials.append(M); o = bpy.data.objects.new("t", c); S.collection.objects.link(o); return o
def rock_mesh(seed, M=STONE):
    def f(b):
        bmesh.ops.create_icosphere(b, subdivisions=4, radius=1); g = np.random.default_rng(seed); C = g.normal(size=(9, 3)); C /= np.linalg.norm(C, axis=1)[:, None]; D = g.uniform(.62, .9, 9)
        for v in b.verts:
            p = np.array(v.co); 
            for c, d in zip(C, D): k = p @ c - d; p = p - c * max(0, k) * .95
            v.co = p
    return mesh(f, M, False)
ROCKS = [rock_mesh(i) for i in range(4)]
# --- pines
PINE, n_, l_, B_ = mat("pine"); g_ = n_.new("ShaderNodeNewGeometry"); sx = n_.new("ShaderNodeSeparateXYZ"); l_.new(g_.outputs["Normal"], sx.inputs[0]); ad = n_.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; l_.new(tex(n_, l_, 3.5, 4), ad.inputs[0]); ad.inputs[1].default_value = .9; l_.new(sx.outputs[2], ad.inputs[2])
mr = n_.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 1.14; mr.inputs[2].default_value = 1.3; l_.new(ad.outputs[0], mr.inputs[0]); gr = ramp(n_, [(.3, (.012, .04, .03)), (.7, (.045, .11, .06))]); l_.new(tex(n_, l_, 6, 3), gr.inputs[0]); l_.new(mix(n_, l_, mr.outputs[0], gr.outputs[0], (.84, .9, .97)), B_.inputs["Base Color"]); B_.inputs["Roughness"].default_value = .8
def pine_mesh(seed):
    g = np.random.default_rng(seed)
    def f(b):
        for L in range(9):
            t = L / 9; r = .30 * (1 - t) ** .85 + .03; z0 = .14 + t * .82; N = 13; off = g.uniform(0, 6)
            for k in range(N):
                a = off + k / N * 2 * pi + g.uniform(-.12, .12); rr = r * g.uniform(.72, 1.12); d = np.array([cos(a), sin(a), 0]); s_ = np.array([-sin(a), cos(a), 0]); w_ = rr * .27
                P = [np.array([0, 0, z0 + .07]), d * rr * .55 + s_ * w_ + [0, 0, z0 + .01], d * rr + [0, 0, z0 - .055], d * rr * .55 - s_ * w_ + [0, 0, z0 + .01], d * rr * .55 + [0, 0, z0 + .035], d * rr * .5 + [0, 0, z0 - .06]]
                v = [b.verts.new(p) for p in P]
                for q_ in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 5, 1), (1, 5, 2), (2, 5, 3), (3, 5, 0)): b.faces.new([v[i] for i in q_])
        bmesh.ops.create_cone(b, cap_ends=False, segments=7, radius1=.03, radius2=.01, depth=.9, matrix=Matrix.Translation((0, 0, .45)))
    return mesh(f, PINE)
PINES = [pine_mesh(i) for i in range(5)]
sp = proj(step); cnt = 0
def clear(p, r): return np.min(np.linalg.norm((sp - proj(np.array(p))) / [1, 1], axis=1)) > r
for _ in range(9000):
    if cnt > 300: break
    low = rng.random() < .55; x = rng.uniform(-19, 19); y = rng.uniform(-9, 1.0) if low else rng.uniform(.5, 14); zz, nn, dd = ground(x, y); u, v = proj(np.array([x, y, zz]))
    if low:
        if v < 855 and not (u > 1540 or u < 20): continue
        if dd < 1.6: continue
    elif nn < .62 or dd < 1.05 or v < 215: continue
    h_ = rng.uniform(1.0, 2.0) if not low else rng.uniform(1.0, 1.9)
    top = v - h_ * 50
    if np.any((abs(sp[:, 0] - u) < 62) & (sp[:, 1] > top - 5) & (sp[:, 1] - 95 < v) & (sp[:, 1] < v + 2)): continue
    link(PINES[rng.integers(5)], "pine", (x, y, zz - .08), (0, 0, rng.uniform(0, 6)), (h_ * 1.15, h_ * 1.15, h_)); cnt += 1
print("pines", cnt)
# --- the steps: flat round stones on the trail
SLAB = mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=11, radius1=.62, radius2=.55, depth=.26), PALE, False, .03)
for k in range(1, 20):
    p = step[k]; gz = p[2] if k == 5 else ground(p[0], p[1])[0]
    if k in (5,): continue
    link(SLAB, "slab", (p[0], p[1] - .05, gz + .05), (0, 0, rng.uniform(0, 6)), (1, .92, 1))
def tangent(k): i = np.argmin(abs(seg - seg[-1] * (.012 + .988 * k / 20))); t = W[min(i + 8, len(W) - 1)] - W[max(i - 8, 0)]; return t / np.linalg.norm(t)
# danger signs: a red triangle on a post, at the uphill side
TRI = mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=3, radius1=.5, radius2=.5, depth=.08), RED, False, .03); TRI2 = mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=3, radius1=.36, radius2=.36, depth=.1), simple("cream", (.95, .86, .62), .6), False, .02); BLK = simple("ink", (.02, .015, .015), .5)
def danger(k, dx=-1.25, dy=.3):
    p = step[k]; t = tangent(k); x, y = p[0] + dx, p[1] + dy; g0 = p[2]; link(cyl(.055, .065, 1.7, WOODU), "post", (x, y, g0 + .6)); r_ = (pi / 2, 0, .12)
    for me, d in ((TRI, 0), (TRI2, -.012)): o = link(me, "tri", (x, y - .1 + d, g0 + 1.5), (pi / 2, 0, 0)); o.rotation_euler = (pi / 2, 0, 0); o.data = me
    link(cyl(.035, .06, .26, BLK), "bang", (x, y - .18, g0 + 1.53), (0, 0, 0)); link(mesh(lambda b: bmesh.ops.create_uvsphere(b, u_segments=12, v_segments=8, radius=.045), BLK, True), "dot", (x, y - .18, g0 + 1.32))
# 5: the rope bridge
p = step[5]; t = tangent(5); t[2] = 0; t /= np.linalg.norm(t); s_ = np.array([-t[1], t[0], 0]); L_ = 1.75; PL = box(.23, 1.25, .07, WOOD, .015); za, zb = [ground(*(p + t * q)[:2])[0] for q in (-L_ - .15, L_ + .15)]
def deck(q): f = (q + L_) / (2 * L_); return p * [1, 1, 0] + t * q + [0, 0, za + (zb - za) * f + .08 - .42 * (1 - (q / L_) ** 2)]
for i, q in enumerate(np.linspace(-L_, L_, 14)):
    if i == 9: continue
    c = deck(q); link(PL, "plank", c, (rng.uniform(-.05, .05) + (.35 if i == 4 else 0), 0, atan2(t[1], t[0]) + rng.uniform(-.06, .06)))
for sd in (-1, 1):
    tube([deck(q) + s_ * sd * .6 + [0, 0, .72 + .2 * (q / L_) ** 2] for q in np.linspace(-L_, L_, 24)], .035, ROPE); tube([deck(q) + s_ * sd * .56 - [0, 0, .03] for q in np.linspace(-L_, L_, 24)], .03, ROPE)
    for q in np.linspace(-L_, L_, 9): a_ = deck(q) + s_ * sd * .6; tube([a_ - [0, 0, .02], a_ + [0, 0, .72 + .2 * (q / L_) ** 2]], .018, ROPE)
    for q in (-L_ - .08, L_ + .08): c = deck(np.clip(q, -L_, L_)) + s_ * sd * .6; link(cyl(.09, .1, 1.35, WOODU), "bp", (c[0], c[1], c[2] + .42))
# 9: falling rocks, 13: ice, 17: the knife edge
for i in range(15): p = step[9]; x = p[0] + rng.normal(0, 1.0); y = p[1] + rng.uniform(.7, 1.6) if i < 9 else p[1] - rng.uniform(.62, .85); r_ = rng.uniform(.14, .5) if i < 9 else rng.uniform(.1, .2); link(ROCKS[i % 4], "rk", (x, y, ground(x, y)[0] + r_ * .3), tuple(rng.uniform(0, 6, 3)), r_)
ICEM = simple("ice", (.55, .8, .95), .08); ICEM.node_tree.nodes["Principled BSDF"].inputs["Transmission Weight"].default_value = .55
for q in range(34): i = np.argmin(abs(seg - at(13) - rng.uniform(-150, 150))); p = W[i]; x = p[0] + rng.uniform(-.1, .1); L = rng.uniform(.3, 1.0); link(cyl(.0, .085, L, ICEM, 8), "ic", (x, p[1] - .92 - rng.uniform(0, .1), p[2] - .05 - L / 2))
for k, dx in ((5, -2.45), (9, -1.3), (13, 1.5), (17, -1.5)): danger(k, dx)
for i in range(70): x, y = rng.uniform(-18, 18), rng.uniform(-6, 14); zz, nn, dd = ground(x, y); r_ = rng.uniform(.08, .4); (nn > .6 and dd > 1.0) and link(ROCKS[i % 4], "rk", (x, y, zz), tuple(rng.uniform(0, 6, 3)), r_)
# --- the summit
p = step[20]; link(cyl(.05, .06, 2.1, WOODU), "pole", (p[0] + .5, p[1] + .1, p[2] + .95)); fl = grid("flag", *(lambda a, b: (p[0] + .5 - a * 1.35, p[1] + .1 + .16 * np.sin(a * 6) * a, p[2] + 1.98 - b * .8 - .1 * a + .05 * np.sin(a * 6)))(*np.meshgrid(np.linspace(0, 1, 40), np.linspace(0, 1, 20))), {}); fl.data.materials.append(RED)

# --- the question sign, on the ridge at the left
SY = 4.2
def on(u, v, y=SY): d = ray(u, v); return CAM + d * (y - CAM[1]) / d[1]
SWOOD = [simple(f"sw{i}", c, .8, .75, 1.3, (.7, 11, 11)) for i, c in enumerate(((.15, .068, .028), (.125, .055, .022), (.175, .082, .035)))]
rows = [104, 188, 270, 355, 436, 520, 602]
for i, (a, b) in enumerate(zip(rows, rows[1:])):
    l0, r0 = 52 + rng.uniform(-9, 9), 606 + rng.uniform(-9, 9); p0, p1 = on(l0, (a + b) / 2), on(r0, (a + b) / 2); hh = abs(on(300, a)[2] - on(300, b)[2]) - .05
    me = box(p1[0] - p0[0], .3, hh, SWOOD[i % 3], .05); o = link(me, "plank", tuple((p0 + p1) / 2), (0, rng.uniform(-.006, .006), 0)); link(box(p1[0] - p0[0] - .12, .34, .10, SNOW, .045), "s", (0, 0, 0)) if False else None
    for u in (92, 566): c = on(u, (a + b) / 2, SY - .2); link(mesh(lambda b_: bmesh.ops.create_uvsphere(b_, u_segments=12, v_segments=8, radius=.075), METAL, True), "nail", tuple(c))
for u in (92, 566): t_, b_ = on(u, 82, SY + .35), on(u, 770, SY + .35); link(cyl(.27, .3, t_[2] - b_[2], WOODU, 18), "post", tuple((t_ + b_) / 2)); o = link(mesh(lambda q: bmesh.ops.create_uvsphere(q, u_segments=24, v_segments=14, radius=.4), SNOW, True), "cap", tuple(t_ + [0, 0, .02]), (0, 0, 0), (1, 1, .55))
def heap(u0, u1, v, h): # snow lying along the top of the sign
    a, b = on(u0, v), on(u1, v); g = np.linspace(0, 1, 160); f = np.linspace(0, pi, 14); G, Fq = np.meshgrid(g, f); H = h * (1 + .45 * fbm(G * 9, G * 0 + 2, 33, 3)) * np.minimum(1, np.minimum(G, 1 - G) * 22) ** .5
    o = grid("heap", a[0] + (b[0] - a[0]) * G, a[1] - np.cos(Fq) * .26, a[2] - .03 + np.sin(Fq) ** .7 * H, {}); o.data.materials.append(SNOW)
heap(50, 606, 106, .24)
